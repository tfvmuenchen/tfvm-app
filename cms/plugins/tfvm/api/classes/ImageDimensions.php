<?php namespace Tfvm\Api\Classes;

class ImageDimensions
{
    protected const ATTRIBUTE = '/\s(src|width|height)\s*=\s*(?:"([^"]*)"|\'([^\']*)\'|([^\s"\'>]+))/i';

    /**
     * Pixel size of a local upload, or null when the file is missing or is not
     * a raster image.
     *
     * @return array{0: int, 1: int}|null
     */
    public static function forUrl(string $url): ?array
    {
        $file = static::localFile($url);
        $info = $file !== null ? @getimagesize($file) : false;

        return $info !== false && $info[0] > 0 && $info[1] > 0 ? [$info[0], $info[1]] : null;
    }

    /**
     * Only root-relative `/storage/...` and `/public/...` URLs map to files, and
     * the resolved path must stay inside that top-level folder, which rejects
     * `..`. `public` is a symlink into storage on the live host but a plain
     * directory locally, so its root is resolved rather than assumed.
     */
    protected static function localFile(string $url): ?string
    {
        $parts = parse_url($url);
        $isRelative = is_array($parts) && !isset($parts['scheme']) && !isset($parts['host']);
        $path = $isRelative ? rawurldecode($parts['path'] ?? '') : '';
        $folder = explode('/', $path)[1] ?? '';

        if (!str_starts_with($path, '/') || !in_array($folder, ['storage', 'public'], true)) {
            return null;
        }

        $real = realpath(base_path(ltrim($path, '/')));
        $root = realpath(base_path($folder));
        $isInside = $real !== false && $root !== false && str_starts_with($real, $root . DIRECTORY_SEPARATOR);

        return $isInside ? $real : null;
    }

    /**
     * Adds missing `width` and `height` to `<img>` tags whose file can be read.
     * Tags that already carry both as whole numbers, and tags whose file cannot
     * be read, are returned unchanged.
     */
    public static function annotateHtml(?string $html): string
    {
        if ($html === null || $html === '') {
            return (string) $html;
        }

        $result = preg_replace_callback('/<img\b[^>]*>/i', function (array $match) {
            return static::annotateTag($match[0]);
        }, $html);

        return $result ?? $html;
    }

    protected static function annotateTag(string $tag): string
    {
        $attributes = static::attributes($tag);
        $width = static::wholeNumber($attributes['width']['value'] ?? null);
        $height = static::wholeNumber($attributes['height']['value'] ?? null);

        if ($width !== null && $height !== null) {
            return $tag;
        }

        $src = $attributes['src']['value'] ?? null;
        $size = $src !== null ? static::forUrl(html_entity_decode($src, ENT_QUOTES | ENT_HTML5, 'UTF-8')) : null;

        if ($size === null) {
            return $tag;
        }

        [$fileWidth, $fileHeight] = $size;

        if ($width !== null) {
            $height = max(1, (int) round($width * $fileHeight / $fileWidth));
        } elseif ($height !== null) {
            $width = max(1, (int) round($height * $fileWidth / $fileHeight));
        } else {
            $width = $fileWidth;
            $height = $fileHeight;
        }

        foreach (['width', 'height'] as $name) {
            if (isset($attributes[$name])) {
                $tag = str_replace($attributes[$name]['raw'], '', $tag);
            }
        }

        $added = sprintf(' width="%d" height="%d"', $width, $height);

        return preg_replace('/(\s*\/?>)$/', $added . '$1', $tag, 1);
    }

    /**
     * First occurrence of each attribute, keyed by lowercase name, with the
     * raw matched text so it can be removed again.
     */
    protected static function attributes(string $tag): array
    {
        preg_match_all(static::ATTRIBUTE, $tag, $matches, PREG_SET_ORDER | PREG_UNMATCHED_AS_NULL);

        $attributes = [];

        foreach ($matches as $match) {
            $name = strtolower($match[1]);

            if (!isset($attributes[$name])) {
                $attributes[$name] = [
                    'raw' => $match[0],
                    'value' => $match[2] ?? $match[3] ?? $match[4] ?? '',
                ];
            }
        }

        return $attributes;
    }

    protected static function wholeNumber(?string $value): ?int
    {
        $value = $value !== null ? trim($value) : null;

        return $value !== null && preg_match('/^[1-9]\d*$/', $value) ? (int) $value : null;
    }
}

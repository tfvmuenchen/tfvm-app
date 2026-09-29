<?php namespace Tfvm\Api\Classes;

/**
 * October builds absolute URLs from the incoming request, so a server-side
 * fetch to http://cms yields a host the browser cannot resolve. The API only
 * ever returns root-relative paths; the frontend resolves them against its
 * own origin, where /storage and /api are proxied to October.
 */
class UrlPath
{
    public static function relative(?string $url): ?string
    {
        if (!$url) {
            return null;
        }

        $path = parse_url($url, PHP_URL_PATH);

        if ($path === false || $path === null) {
            return $url;
        }

        $query = parse_url($url, PHP_URL_QUERY);

        return $query ? $path . '?' . $query : $path;
    }
}

<?php namespace Tfvm\Api\Classes;

use Illuminate\Support\Str;
use RainLab\Blog\Models\Post;

class PostTransformer
{
    public function listItem(Post $post): array
    {
        return [
            'id' => $post->id,
            'title' => $post->title,
            'slug' => $post->slug,
            'excerpt' => $this->excerpt($post),
            'published_at' => optional($post->published_at)?->toIso8601String(),
            'updated_at' => optional($post->updated_at)?->toIso8601String(),
            'author' => $this->author($post),
            'categories' => $this->categories($post),
            'featured_image' => $this->featuredImages($post)[0] ?? null,
        ];
    }

    public function detail(Post $post): array
    {
        return array_merge($this->listItem($post), [
            'content' => $post->content,
            'content_html' => ImageDimensions::annotateHtml($post->content_html),
            'featured_images' => $this->featuredImages($post),
        ]);
    }

    /**
     * A manual excerpt is kept as the editor wrote it. Without one, "summary"
     * falls back to a slice of content_html, so the markup has to be removed
     * and the arbitrary cut replaced by a word boundary.
     */
    protected function excerpt(Post $post): ?string
    {
        if ($manual = $this->plainText($post->excerpt)) {
            return $manual;
        }

        $generated = $this->plainText($post->summary);

        return $generated ? Str::words($generated, 40, ' …') : null;
    }

    protected function plainText(?string $value): ?string
    {
        $withoutTags = preg_replace('/<[^>]*>/u', ' ', (string) $value);
        $decoded = html_entity_decode($withoutTags, ENT_QUOTES | ENT_HTML5, 'UTF-8');
        $normalized = trim(preg_replace('/\s+/u', ' ', $decoded));

        return $normalized !== '' ? $normalized : null;
    }

    protected function author(Post $post): ?array
    {
        if (!$post->user) {
            return null;
        }

        return [
            'name' => $post->user->full_name ?: $post->user->login,
        ];
    }

    protected function categories(Post $post): array
    {
        return $post->categories->map(function ($category) {
            return [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
            ];
        })->values()->all();
    }

    protected function featuredImages(Post $post): array
    {
        return $post->featured_images->map(function ($image) {
            $url = $image->getPath();
            [$width, $height] = ImageDimensions::forUrl($url) ?? [null, null];

            return [
                'url' => $url,
                'width' => $width,
                'height' => $height,
                'title' => $image->title,
                'description' => $image->description,
            ];
        })->values()->all();
    }
}

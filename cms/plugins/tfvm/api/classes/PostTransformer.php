<?php namespace Tfvm\Api\Classes;

use RainLab\Blog\Models\Post;

class PostTransformer
{
    public function listItem(Post $post): array
    {
        return [
            'id' => $post->id,
            'title' => $post->title,
            'slug' => $post->slug,
            'excerpt' => $post->excerpt ?: $post->summary,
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
            'content_html' => $post->content_html,
            'featured_images' => $this->featuredImages($post),
        ]);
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
            return [
                'url' => $image->getPath(),
                'title' => $image->title,
                'description' => $image->description,
            ];
        })->values()->all();
    }
}

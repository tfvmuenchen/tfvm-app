<?php namespace Tfvm\Api\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use RainLab\Blog\Models\Post;
use Tfvm\Api\Classes\PostTransformer;
use Tfvm\Api\Classes\UrlPath;

class PostsController extends Controller
{
    public function index(Request $request, PostTransformer $transformer): JsonResponse
    {
        $page = max(1, (int) $request->query('page', 1));
        $perPage = min(50, max(1, (int) $request->query('per_page', 10)));

        $posts = Post::with(['categories', 'user', 'featured_images'])
            ->listFrontEnd([
                'page' => $page,
                'perPage' => $perPage,
                'sort' => 'published_at desc',
                'published' => true,
            ]);

        return response()->json([
            'data' => collect($posts->items())->map(
                fn (Post $post) => $transformer->listItem($post)
            )->values()->all(),
            'links' => [
                'first' => UrlPath::relative($posts->url(1)),
                'last' => UrlPath::relative($posts->url($posts->lastPage())),
                'prev' => UrlPath::relative($posts->previousPageUrl()),
                'next' => UrlPath::relative($posts->nextPageUrl()),
            ],
            'meta' => [
                'path' => UrlPath::relative($posts->path()),
                'per_page' => $posts->perPage(),
                'total' => $posts->total(),
                'current_page' => $posts->currentPage(),
                'last_page' => $posts->lastPage(),
                'from' => $posts->firstItem(),
                'to' => $posts->lastItem(),
            ],
        ]);
    }

    public function show(string $slug, PostTransformer $transformer): JsonResponse
    {
        $post = Post::with(['categories', 'user', 'featured_images'])
            ->isPublished()
            ->where('slug', $slug)
            ->first();

        if (!$post) {
            return response()->json([
                'message' => 'Post not found',
            ], 404);
        }

        return response()->json([
            'data' => $transformer->detail($post),
        ]);
    }
}

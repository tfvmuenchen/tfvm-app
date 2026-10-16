<?php namespace Tfvm\Api\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controller;
use Tfvm\Api\Classes\NavigationMenu;
use Throwable;

class NavigationController extends Controller
{
    public function index(NavigationMenu $menu): JsonResponse
    {
        try {
            $items = $menu->items();
        } catch (Throwable $e) {
            report($e);

            return response()->json([
                'message' => 'Navigation could not be resolved',
            ], 500);
        }

        return response()->json([
            'data' => $items,
        ]);
    }
}

<?php

use Illuminate\Support\Facades\Route;
use Tfvm\Api\Http\Controllers\MembersController;
use Tfvm\Api\Http\Controllers\NavigationController;
use Tfvm\Api\Http\Controllers\PagesController;
use Tfvm\Api\Http\Controllers\PostsController;
use Tfvm\Api\Http\Controllers\SiteController;

Route::prefix('api/v1')
    ->middleware('throttle:tfvm-api')
    ->group(function () {
        Route::get('posts', [PostsController::class, 'index']);
        Route::get('posts/{slug}', [PostsController::class, 'show']);
        Route::get('navigation', [NavigationController::class, 'index']);
        Route::get('site', [SiteController::class, 'index']);
        Route::get('pages/{path}', [PagesController::class, 'show'])->where('path', '.*');
        Route::post('members/verify', [MembersController::class, 'verify']);
    });

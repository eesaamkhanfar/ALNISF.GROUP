<?php

declare(strict_types=1);

use App\Http\Controllers\Auth\Tenant\LoginController;
use App\Http\Controllers\Tenant\DashboardController;
use App\Http\Controllers\Tenant\CategoryController;
use Illuminate\Support\Facades\Route;
use Stancl\Tenancy\Middleware\InitializeTenancyByDomain;
use Stancl\Tenancy\Middleware\PreventAccessFromCentralDomains;

/*
|--------------------------------------------------------------------------
| Tenant Routes
|--------------------------------------------------------------------------
|
| Here you can register the tenant routes for your application.
| These routes are loaded by the TenancyServiceProvider.
|
| Feel free to customize them however you want. Good luck!
|
*/

Route::middleware([
    'web',
    InitializeTenancyByDomain::class,
    PreventAccessFromCentralDomains::class,
])->group(function () {

    // Guest routes (login)
    Route::middleware('guest')->group(function () {
        Route::get('/login', [LoginController::class, 'showLoginForm'])->name('tenant.login');
        Route::post('/login', [LoginController::class, 'login']);
    });

    // Authenticated tenant routes
    Route::middleware(['auth:web'])->group(function () {
        Route::post('/logout', [LoginController::class, 'logout'])->name('tenant.logout');

        Route::get('/dashboard', [DashboardController::class, 'index'])->name('tenant.dashboard');

        // Category management (with permission checks via middleware in controller)
        Route::resource('categories', CategoryController::class)->names('tenant.categories');

        // Additional category routes (AJAX endpoints)
        Route::post('/categories/{category}/move', [CategoryController::class, 'move'])
            ->name('tenant.categories.move');
        Route::post('/categories/{category}/toggle-active', [CategoryController::class, 'toggleActive'])
            ->name('tenant.categories.toggle-active');
        Route::post('/categories/{category}/toggle-featured', [CategoryController::class, 'toggleFeatured'])
            ->name('tenant.categories.toggle-featured');
        Route::get('/categories-tree', [CategoryController::class, 'tree'])
            ->name('tenant.categories.tree');

        // Add more authenticated tenant routes here
    });

    // Public tenant routes
    Route::get('/', function () {
        // Redirect to dashboard if authenticated, otherwise to login
        if (auth()->check()) {
            return redirect()->route('tenant.dashboard');
        }
        return redirect()->route('tenant.login');
    })->name('tenant.home');
});

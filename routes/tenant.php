<?php

declare(strict_types=1);

use App\Http\Controllers\Auth\Tenant\LoginController;
use App\Http\Controllers\Tenant\DashboardController;
use App\Http\Controllers\Tenant\CategoryController;
use App\Http\Controllers\LocaleController;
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

    // Language switching route - available for tenant domains
    Route::post('/language', [LocaleController::class, 'update'])->name('tenant.language.update');

    // Guest routes (login)
    Route::middleware('guest:tenant')->group(function () {
        Route::get('/login', [LoginController::class, 'showLoginForm'])->name('tenant.login');
        Route::post('/login', [LoginController::class, 'login']);
    });

    // Authenticated tenant routes
    Route::middleware(['auth:tenant'])->group(function () {
        Route::post('/logout', [LoginController::class, 'logout'])->name('tenant.logout');

        Route::get('/dashboard', [DashboardController::class, 'index'])->name('tenant.dashboard');

        // Category management (with permission checks)
        // IMPORTANT: Order matters! Static routes MUST come before dynamic {category} routes

        // Index route - accessible with VIEW permission
        Route::get('/categories', [CategoryController::class, 'index'])
            ->middleware('permission:' . \App\Enums\PermissionEnum::VIEW_CATEGORIES->value)
            ->name('tenant.categories.index');

        // Create routes - accessible with CREATE permission
        Route::get('/categories/create', [CategoryController::class, 'create'])
            ->middleware('permission:' . \App\Enums\PermissionEnum::CREATE_CATEGORIES->value)
            ->name('tenant.categories.create');

        Route::post('/categories', [CategoryController::class, 'store'])
            ->middleware('permission:' . \App\Enums\PermissionEnum::CREATE_CATEGORIES->value)
            ->name('tenant.categories.store');

        // Tree endpoint - accessible with VIEW permission
        Route::get('/categories-tree', [CategoryController::class, 'tree'])
            ->middleware('permission:' . \App\Enums\PermissionEnum::VIEW_CATEGORIES->value)
            ->name('tenant.categories.tree');

        // Edit routes - accessible with EDIT permission
        Route::get('/categories/{category}/edit', [CategoryController::class, 'edit'])
            ->middleware('permission:' . \App\Enums\PermissionEnum::EDIT_CATEGORIES->value)
            ->name('tenant.categories.edit');

        Route::put('/categories/{category}', [CategoryController::class, 'update'])
            ->middleware('permission:' . \App\Enums\PermissionEnum::EDIT_CATEGORIES->value)
            ->name('tenant.categories.update');

        Route::patch('/categories/{category}', [CategoryController::class, 'update'])
            ->middleware('permission:' . \App\Enums\PermissionEnum::EDIT_CATEGORIES->value);

        Route::post('/categories/{category}/move', [CategoryController::class, 'move'])
            ->middleware('permission:' . \App\Enums\PermissionEnum::EDIT_CATEGORIES->value)
            ->name('tenant.categories.move');

        Route::post('/categories/{category}/toggle-active', [CategoryController::class, 'toggleActive'])
            ->middleware('permission:' . \App\Enums\PermissionEnum::EDIT_CATEGORIES->value)
            ->name('tenant.categories.toggle-active');

        Route::post('/categories/{category}/toggle-featured', [CategoryController::class, 'toggleFeatured'])
            ->middleware('permission:' . \App\Enums\PermissionEnum::EDIT_CATEGORIES->value)
            ->name('tenant.categories.toggle-featured');

        // Show route - accessible with VIEW permission (MUST come after /create and /{category}/edit)
        Route::get('/categories/{category}', [CategoryController::class, 'show'])
            ->middleware('permission:' . \App\Enums\PermissionEnum::VIEW_CATEGORIES->value)
            ->name('tenant.categories.show');

        // Delete route - accessible with DELETE permission
        Route::delete('/categories/{category}', [CategoryController::class, 'destroy'])
            ->middleware('permission:' . \App\Enums\PermissionEnum::DELETE_CATEGORIES->value)
            ->name('tenant.categories.destroy');

        // Settings - Profile, Security, Preferences
        Route::prefix('settings')->name('tenant.settings.')->group(function () {
            // Profile
            Route::get('/profile', [\App\Http\Controllers\Tenant\ProfileController::class, 'index'])->name('profile');
            Route::put('/profile', [\App\Http\Controllers\Tenant\ProfileController::class, 'update'])->name('profile.update');

            // Security
            Route::get('/security', [\App\Http\Controllers\Tenant\SecurityController::class, 'index'])->name('security');
            Route::put('/security/password', [\App\Http\Controllers\Tenant\SecurityController::class, 'updatePassword'])->name('security.password');
            Route::post('/security/two-factor/enable', [\App\Http\Controllers\Tenant\SecurityController::class, 'enableTwoFactor'])->name('security.two-factor.enable');
            Route::delete('/security/two-factor/disable', [\App\Http\Controllers\Tenant\SecurityController::class, 'disableTwoFactor'])->name('security.two-factor.disable');

            // Preferences
            Route::get('/preferences', [\App\Http\Controllers\Tenant\PreferencesController::class, 'index'])->name('preferences');
            Route::put('/preferences', [\App\Http\Controllers\Tenant\PreferencesController::class, 'update'])->name('preferences.update');
        });

        // User Management
        Route::prefix('users')->name('tenant.users.')->group(function () {
            Route::get('/', [\App\Http\Controllers\Tenant\UserController::class, 'index'])->name('index');
            Route::get('/create', [\App\Http\Controllers\Tenant\UserController::class, 'create'])->name('create');
            Route::post('/', [\App\Http\Controllers\Tenant\UserController::class, 'store'])->name('store');
            Route::get('/{user}', [\App\Http\Controllers\Tenant\UserController::class, 'show'])->name('show');
            Route::get('/{user}/edit', [\App\Http\Controllers\Tenant\UserController::class, 'edit'])->name('edit');
            Route::put('/{user}', [\App\Http\Controllers\Tenant\UserController::class, 'update'])->name('update');
            Route::delete('/{user}', [\App\Http\Controllers\Tenant\UserController::class, 'destroy'])->name('destroy');
            Route::post('/{user}/toggle-status', [\App\Http\Controllers\Tenant\UserController::class, 'toggleStatus'])->name('toggle-status');
        });

        // Role Management
        Route::prefix('roles')->name('tenant.roles.')->group(function () {
            Route::get('/', [\App\Http\Controllers\Tenant\RoleController::class, 'index'])->name('index');
            Route::get('/create', [\App\Http\Controllers\Tenant\RoleController::class, 'create'])->name('create');
            Route::post('/', [\App\Http\Controllers\Tenant\RoleController::class, 'store'])->name('store');
            Route::get('/{role}/edit', [\App\Http\Controllers\Tenant\RoleController::class, 'edit'])->name('edit');
            Route::put('/{role}', [\App\Http\Controllers\Tenant\RoleController::class, 'update'])->name('update');
            Route::delete('/{role}', [\App\Http\Controllers\Tenant\RoleController::class, 'destroy'])->name('destroy');
        });

        // Permission Management (View-only)
        Route::prefix('permissions')->name('tenant.permissions.')->group(function () {
            Route::get('/', [\App\Http\Controllers\Tenant\PermissionController::class, 'index'])->name('index');
        });

        // Activity Logs (View-only)
        Route::prefix('activity-logs')->name('tenant.activity-logs.')->group(function () {
            Route::get('/', [\App\Http\Controllers\Tenant\ActivityLogController::class, 'index'])->name('index');
            Route::get('/{activity}', [\App\Http\Controllers\Tenant\ActivityLogController::class, 'show'])->name('show');
        });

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

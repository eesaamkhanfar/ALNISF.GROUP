<?php

use App\Http\Controllers\Auth\SuperAdmin\LoginController;
use App\Http\Controllers\SuperAdmin\DashboardController;
use App\Http\Controllers\SuperAdmin\CompanyController;
use App\Http\Controllers\SuperAdmin\ActivityLogController;
use App\Http\Controllers\SuperAdmin\ExportLogController;
use App\Http\Controllers\SuperAdmin\SuperAdminController;
use App\Http\Controllers\SuperAdmin\LanguageController;
use App\Http\Controllers\SuperAdmin\RoleController;
use App\Http\Controllers\SuperAdmin\PermissionController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Super Admin Routes
|--------------------------------------------------------------------------
|
| These routes are for the Super Admin panel accessible at admin.alnisf.group
|
*/

// Redirect root to login
Route::get('/', function () {
    return redirect()->route('super-admin.login');
});

// Guest routes (not authenticated)
Route::middleware('super_admin.guest')->group(function () {
    Route::get('/login', [LoginController::class, 'showLoginForm'])->name('super-admin.login');
    Route::post('/login', [LoginController::class, 'login']);
});

// Authenticated Super Admin routes
Route::middleware(['super_admin.auth'])->group(function () {
    Route::post('/logout', [LoginController::class, 'logout'])->name('super-admin.logout');

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('super-admin.dashboard');

    // Company Management
    Route::prefix('companies')->name('super-admin.companies.')->group(function () {
        Route::get('/', [CompanyController::class, 'index'])->name('index');
        Route::get('/create', [CompanyController::class, 'create'])->name('create');
        Route::post('/', [CompanyController::class, 'store'])->name('store');
        Route::get('/{tenant}', [CompanyController::class, 'show'])->name('show');
        Route::get('/{tenant}/edit', [CompanyController::class, 'edit'])->name('edit');
        Route::put('/{tenant}', [CompanyController::class, 'update'])->name('update');
        Route::delete('/{tenant}', [CompanyController::class, 'destroy'])->name('destroy');

        // Company-specific actions
        Route::post('/{tenant}/toggle-status', [CompanyController::class, 'toggleStatus'])->name('toggle-status');
        Route::get('/{tenant}/impersonate', [CompanyController::class, 'impersonate'])->name('impersonate');
        Route::post('/{tenant}/reset-admin-password', [CompanyController::class, 'resetAdminPassword'])->name('reset-admin-password');
    });

    // Activity Logs
    Route::prefix('activity-logs')->name('super-admin.activity-logs.')->group(function () {
        Route::get('/', [ActivityLogController::class, 'index'])->name('index');
        Route::get('/{activity}', [ActivityLogController::class, 'show'])->name('show');
    });

    // System Health Check
    Route::get('/health', \Spatie\Health\Http\Controllers\HealthCheckResultsController::class)->name('super-admin.health');

    // Global Export Logging (works for all modules)
    Route::post('/log-export', [ExportLogController::class, 'log'])->name('super-admin.log-export');

    // Super Admin Users Management
    Route::prefix('super-admins')->name('super-admin.super-admins.')->group(function () {
        Route::get('/', [SuperAdminController::class, 'index'])->name('index');
        Route::get('/create', [SuperAdminController::class, 'create'])->name('create');
        Route::post('/', [SuperAdminController::class, 'store'])->name('store');
        Route::get('/{superAdmin}', [SuperAdminController::class, 'show'])->name('show');
        Route::get('/{superAdmin}/edit', [SuperAdminController::class, 'edit'])->name('edit');
        Route::put('/{superAdmin}', [SuperAdminController::class, 'update'])->name('update');
        Route::delete('/{superAdmin}', [SuperAdminController::class, 'destroy'])->name('destroy');
        Route::post('/{superAdmin}/toggle-status', [SuperAdminController::class, 'toggleStatus'])->name('toggle-status');
    });

    // Languages Management
    Route::prefix('languages')->name('super-admin.languages.')->group(function () {
        Route::get('/', [LanguageController::class, 'index'])->name('index');
        Route::get('/create', [LanguageController::class, 'create'])->name('create');
        Route::post('/', [LanguageController::class, 'store'])->name('store');
        Route::get('/{language}/edit', [LanguageController::class, 'edit'])->name('edit');
        Route::put('/{language}', [LanguageController::class, 'update'])->name('update');
        Route::delete('/{language}', [LanguageController::class, 'destroy'])->name('destroy');
        Route::post('/{language}/toggle-status', [LanguageController::class, 'toggleStatus'])->name('toggle-status');
        Route::post('/{language}/set-default', [LanguageController::class, 'setDefault'])->name('set-default');
    });

    // Central Roles Management
    Route::prefix('roles')->name('super-admin.roles.')->group(function () {
        Route::get('/', [RoleController::class, 'index'])->name('index');
        Route::get('/create', [RoleController::class, 'create'])->name('create');
        Route::post('/', [RoleController::class, 'store'])->name('store');
        Route::get('/{role}/edit', [RoleController::class, 'edit'])->name('edit');
        Route::put('/{role}', [RoleController::class, 'update'])->name('update');
        Route::delete('/{role}', [RoleController::class, 'destroy'])->name('destroy');
    });

    // Central Permissions (View-only)
    Route::prefix('permissions')->name('super-admin.permissions.')->group(function () {
        Route::get('/', [PermissionController::class, 'index'])->name('index');
    });

    // Settings - Profile, Security, Preferences
    Route::prefix('settings')->name('super-admin.settings.')->group(function () {
        // Profile
        Route::get('/profile', [\App\Http\Controllers\SuperAdmin\ProfileController::class, 'index'])->name('profile');
        Route::put('/profile', [\App\Http\Controllers\SuperAdmin\ProfileController::class, 'update'])->name('profile.update');

        // Security
        Route::get('/security', [\App\Http\Controllers\SuperAdmin\SecurityController::class, 'index'])->name('security');
        Route::put('/security/password', [\App\Http\Controllers\SuperAdmin\SecurityController::class, 'updatePassword'])->name('security.password');
        Route::post('/security/two-factor/enable', [\App\Http\Controllers\SuperAdmin\SecurityController::class, 'enableTwoFactor'])->name('security.two-factor.enable');
        Route::delete('/security/two-factor/disable', [\App\Http\Controllers\SuperAdmin\SecurityController::class, 'disableTwoFactor'])->name('security.two-factor.disable');

        // Preferences
        Route::get('/preferences', [\App\Http\Controllers\SuperAdmin\PreferencesController::class, 'index'])->name('preferences');
        Route::put('/preferences', [\App\Http\Controllers\SuperAdmin\PreferencesController::class, 'update'])->name('preferences.update');
    });

    // TODO: Add more super admin routes as needed
    // - Global Reports
    // - System Settings
});

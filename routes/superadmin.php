<?php

use App\Http\Controllers\Auth\SuperAdmin\LoginController;
use App\Http\Controllers\SuperAdmin\DashboardController;
use App\Http\Controllers\SuperAdmin\CompanyController;
use App\Http\Controllers\SuperAdmin\ActivityLogController;
use App\Http\Controllers\SuperAdmin\ExportLogController;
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

    // TODO: Add more super admin routes as needed
    // - Super Admin Management
    // - Global Reports
    // - System Settings
});

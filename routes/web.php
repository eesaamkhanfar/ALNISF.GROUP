<?php

use App\Http\Controllers\LocaleController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// Language switching route - available on all domains
Route::post('/language', [LocaleController::class, 'update'])->name('language.update');

// Super Admin routes - only on admin.alnisf.group
Route::domain('admin.alnisf.group')->group(function () {
    require __DIR__.'/superadmin.php';
});

// Central app routes - only accessible on central domains (excluding admin subdomain)
foreach (config('tenancy.central_domains') as $domain) {
    // Skip admin subdomain as it has its own routes
    if ($domain === 'admin.alnisf.group') {
        continue;
    }

    Route::domain($domain)->group(function () {
        Route::get('/', function () {
            return Inertia::render('welcome');
        })->name('home');

        Route::middleware(['auth', 'verified'])->group(function () {
            Route::get('dashboard', function () {
                return Inertia::render('dashboard');
            })->name('dashboard');
        });

        require __DIR__.'/settings.php';
        require __DIR__.'/auth.php';
    });
}

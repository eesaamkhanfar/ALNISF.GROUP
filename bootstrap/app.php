<?php

use App\Http\Middleware\HandleAppearance;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\LogPageView;
use App\Http\Middleware\SetLocale;
use Illuminate\Auth\Middleware\Authenticate;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware) {
        $middleware->encryptCookies(except: ['appearance', 'sidebar_state']);

        $middleware->web(append: [
            SetLocale::class,
            HandleAppearance::class,
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
            LogPageView::class,
        ]);

        // Register middleware aliases
        $middleware->alias([
            'super_admin.auth' => \App\Http\Middleware\SuperAdminAuth::class,
            'super_admin.guest' => \App\Http\Middleware\RedirectIfSuperAdminAuthenticated::class,
            'permission' => \Spatie\Permission\Middleware\PermissionMiddleware::class,
            'role' => \Spatie\Permission\Middleware\RoleMiddleware::class,
            'role_or_permission' => \Spatie\Permission\Middleware\RoleOrPermissionMiddleware::class,
            'universal' => [],
        ]);

        // Configure authentication redirect based on domain context
        Authenticate::redirectUsing(function ($request) {
            // Check if we're on a central domain (super admin or main site)
            $centralDomains = config('tenancy.central_domains', []);
            $currentHost = $request->getHost();

            if (in_array($currentHost, $centralDomains)) {
                // Super Admin context - redirect to super admin login
                return route('super-admin.login');
            }

            // Tenant context - redirect to tenant login
            return route('tenant.login');
        });
    })
    ->withExceptions(function (Exceptions $exceptions) {
        // Handle tenant not found gracefully
        $exceptions->render(function (\Stancl\Tenancy\Exceptions\TenantCouldNotBeIdentifiedOnDomainException $e, $request) {
            return response()->view('errors.tenant-not-found', [
                'domain' => $request->getHost(),
            ], 404);
        });
    })->create();

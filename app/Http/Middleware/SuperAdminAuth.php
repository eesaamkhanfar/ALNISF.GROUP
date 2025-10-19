<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class SuperAdminAuth
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (!auth('super_admin')->check()) {
            return redirect()->route('super-admin.login');
        }

        // Check if super admin is active
        if (!auth('super_admin')->user()->is_active) {
            auth('super_admin')->logout();
            return redirect()->route('super-admin.login')
                ->with('error', 'Your account has been deactivated.');
        }

        return $next($request);
    }
}

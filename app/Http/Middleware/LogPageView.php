<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Jenssegers\Agent\Agent;

class LogPageView
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $response = $next($request);

        // Only log successful GET requests (page views) for authenticated users
        if ($request->isMethod('GET') && $response->isSuccessful()) {
            // Check if user is authenticated (works for both guard types)
            $user = auth()->guard('super_admin')->user() ?? auth()->user();

            if ($user) {
                $this->logPageView($request, $user);
            }
        }

        return $response;
    }

    /**
     * Log the page view with comprehensive information
     */
    protected function logPageView(Request $request, $user): void
    {
        try {
            $agent = new Agent();
            $agent->setUserAgent($request->userAgent() ?? '');

            // Gather comprehensive information
            $properties = [
                // Request information
                'url' => $request->fullUrl(),
                'method' => $request->method(),
                'route_name' => $request->route()?->getName(),
                'query_params' => $request->query->all(),

                // IP and network information
                'ip_address' => $request->ip(),
                'forwarded_for' => $request->header('X-Forwarded-For'),

                // Browser information
                'browser' => $agent->browser(),
                'browser_version' => $agent->version($agent->browser()),

                // Platform/OS information
                'platform' => $agent->platform(),
                'platform_version' => $agent->version($agent->platform()),

                // Device information
                'device_type' => $this->getDeviceType($agent),
                'device' => $agent->device(),
                'is_mobile' => $agent->isMobile(),
                'is_tablet' => $agent->isTablet(),
                'is_desktop' => $agent->isDesktop(),
                'is_robot' => $agent->isRobot(),

                // Mobile OS details (if applicable)
                'is_phone' => $agent->isPhone(),
                'is_android' => $agent->is('Android'),
                'is_ios' => $agent->is('iOS'),

                // Additional details
                'languages' => $agent->languages(),
                'user_agent' => $request->userAgent(),

                // Referrer
                'referrer' => $request->header('referer'),
            ];

            // Log the page view
            activity('page_view')
                ->causedBy($user)
                ->withProperties($properties)
                ->log('Viewed page: ' . ($request->route()?->getName() ?? $request->path()));

        } catch (\Exception $e) {
            // Log error for debugging
            \Log::error('Failed to log page view', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString()
            ]);
        }
    }

    /**
     * Determine device type with more details
     */
    protected function getDeviceType(Agent $agent): string
    {
        if ($agent->isDesktop()) {
            return 'desktop';
        }

        if ($agent->isTablet()) {
            return 'tablet';
        }

        if ($agent->isPhone()) {
            return 'phone';
        }

        if ($agent->isRobot()) {
            return 'robot';
        }

        return 'unknown';
    }
}

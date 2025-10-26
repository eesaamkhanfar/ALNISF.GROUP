<?php

namespace App\Http\Middleware;

use App\Models\Language;
use Illuminate\Foundation\Inspiring;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        [$message, $author] = str(Inspiring::quotes()->random())->explode('-');

        // Extract base domain from APP_URL (e.g., https://admin.alnisf.group -> alnisf.group)
        $appUrl = config('app.url');
        $baseDomain = parse_url($appUrl, PHP_URL_HOST);
        $baseDomain = preg_replace('/^(admin\.|www\.)/', '', $baseDomain);

        return [
            ...parent::share($request),
            'name' => config('app.name'),
            'baseDomain' => $baseDomain, // Share base domain globally (e.g., alnisf.group)
            'quote' => ['message' => trim($message), 'author' => trim($author)],
            'auth' => [
                'user' => $request->user(),
                'permissions' => auth('super_admin')->check()
                    ? auth('super_admin')->user()->getAllPermissions()->pluck('name')
                    : ($request->user() ? $request->user()->getAllPermissions()->pluck('name') : []),
            ],
            'sidebarOpen' => ! $request->hasCookie('sidebar_state') || $request->cookie('sidebar_state') === 'true',
            'locale' => app()->getLocale(),
            'languages' => Language::active()->get(),
            'flash' => [
                'success' => $request->session()->get('success'),
                'error' => $request->session()->get('error'),
                'warning' => $request->session()->get('warning'),
                'info' => $request->session()->get('info'),
            ],
        ];
    }
}

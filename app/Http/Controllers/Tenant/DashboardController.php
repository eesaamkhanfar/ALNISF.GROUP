<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    /**
     * Display the tenant dashboard.
     */
    public function index()
    {
        $user = auth()->user();
        $tenant = tenant();

        return Inertia::render('Tenant/Dashboard', [
            'user' => $user->load('roles', 'permissions'),
            'tenant' => $tenant,
            'stats' => [
                'total_users' => User::count(),
                // Add more stats as needed
            ],
        ]);
    }
}

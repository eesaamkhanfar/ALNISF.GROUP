<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use App\Models\SuperAdmin;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /**
     * Display the Super Admin dashboard.
     */
    public function index()
    {
        $superAdmin = auth('super_admin')->user();

        // Get tenants based on super admin role
        if ($superAdmin->hasAccessToAllCompanies()) {
            $tenants = Tenant::with('domains')->latest()->take(10)->get();
            $totalTenants = Tenant::count();
            $activeTenants = Tenant::where('is_active', true)->count();
        } else {
            $tenants = $superAdmin->tenants()->with('domains')->latest()->take(10)->get();
            $totalTenants = $superAdmin->tenants()->count();
            $activeTenants = $superAdmin->tenants()->where('is_active', true)->count();
        }

        return inertia('SuperAdmin/Dashboard', [
            'superAdmin' => $superAdmin,
            'stats' => [
                'total_tenants' => $totalTenants,
                'active_tenants' => $activeTenants,
                'total_super_admins' => SuperAdmin::count(),
            ],
            'recent_tenants' => $tenants,
        ]);
    }
}

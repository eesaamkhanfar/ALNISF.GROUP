<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Spatie\Permission\Models\Permission;

class PermissionController extends Controller
{
    /**
     * Display a listing of central permissions (view-only).
     */
    public function index(Request $request)
    {
        abort_unless(auth('super_admin')->user()?->can('permissions.view'), 403);
        $query = Permission::where('guard_name', 'super_admin')
            ->withCount('roles')
            ->orderBy('name');

        // Search functionality
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where('name', 'like', "%{$search}%");
        }

        $permissions = $query->get();

        // Group permissions by resource
        $groupedPermissions = $permissions->groupBy(function ($permission) {
            // Group by resource (e.g., 'companies' from 'companies.view')
            $parts = explode('.', $permission->name);
            return $parts[0] ?? 'other';
        })->map(function ($group, $resource) {
            return [
                'resource' => $resource,
                'permissions' => $group->map(function ($permission) {
                    return [
                        'id' => $permission->id,
                        'name' => $permission->name,
                        'roles_count' => $permission->roles_count,
                        'created_at' => $permission->created_at->format('Y-m-d H:i'),
                    ];
                })->values(),
            ];
        })->values();

        return inertia('SuperAdmin/Permissions/Index', [
            'permissions' => $groupedPermissions,
            'filters' => $request->only(['search']),
            'totalCount' => $permissions->count(),
        ]);
    }
}

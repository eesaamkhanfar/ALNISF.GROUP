<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Spatie\Permission\Models\Permission;

class PermissionController extends Controller
{
    /**
     * Display a listing of permissions.
     */
    public function index()
    {
        abort_unless(auth()->user()?->can('permissions.view'), 403);

        $permissions = Permission::where('guard_name', 'tenant')
            ->orderBy('name')
            ->get()
            ->map(fn($permission) => [
                'id' => $permission->id,
                'name' => $permission->name,
                'guard_name' => $permission->guard_name,
                'roles_count' => $permission->roles()->count(),
                'users_count' => $permission->users()->count(),
                'created_at' => $permission->created_at->format('Y-m-d H:i'),
            ]);

        // Group permissions by module
        $groupedPermissions = $permissions->groupBy(function ($permission) {
            // Extract module name from permission (e.g., "users.view" -> "users")
            $parts = explode('.', $permission['name']);
            return $parts[0] ?? 'other';
        });

        return inertia('Tenant/Permissions/Index', [
            'permissions' => $permissions,
            'groupedPermissions' => $groupedPermissions,
        ]);
    }

    /**
     * Display the specified permission details.
     */
    public function show(Permission $permission)
    {
        abort_unless(auth()->user()?->can('permissions.view'), 403);

        $permissionData = [
            'id' => $permission->id,
            'name' => $permission->name,
            'guard_name' => $permission->guard_name,
            'created_at' => $permission->created_at->format('Y-m-d H:i'),
            'roles' => $permission->roles()->get()->map(fn($role) => [
                'id' => $role->id,
                'name' => $role->name,
            ]),
            'users' => $permission->users()->get()->map(fn($user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
            ]),
        ];

        return inertia('Tenant/Permissions/Show', [
            'permission' => $permissionData,
        ]);
    }
}

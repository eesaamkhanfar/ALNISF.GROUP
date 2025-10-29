<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RoleController extends Controller
{
    /**
     * Display a listing of roles.
     */
    public function index()
    {
        abort_unless(auth()->user()?->can('roles.view'), 403);

        $roles = Role::with('permissions')
            ->orderBy('name')
            ->get()
            ->map(fn($role) => [
                'id' => $role->id,
                'name' => $role->name,
                'guard_name' => $role->guard_name,
                'permissions_count' => $role->permissions->count(),
                'permissions' => $role->permissions->pluck('name'),
                'users_count' => $role->users()->count(),
                'created_at' => $role->created_at->format('Y-m-d H:i'),
            ]);

        $permissions = Permission::where('guard_name', 'tenant')
            ->orderBy('name')
            ->get()
            ->map(fn($permission) => [
                'id' => $permission->id,
                'name' => $permission->name,
            ]);

        return inertia('Tenant/Roles/Index', [
            'roles' => $roles,
            'permissions' => $permissions,
        ]);
    }

    /**
     * Show the form for creating a new role.
     */
    public function create()
    {
        abort_unless(auth()->user()?->can('roles.create'), 403);

        $permissions = Permission::where('guard_name', 'tenant')
            ->orderBy('name')
            ->get()
            ->map(fn($permission) => [
                'id' => $permission->id,
                'name' => $permission->name,
            ]);

        // Group permissions by module
        $groupedPermissions = $permissions->groupBy(function ($permission) {
            $parts = explode('.', $permission['name']);
            return $parts[0] ?? 'other';
        });

        return inertia('Tenant/Roles/Create', [
            'permissions' => $permissions,
            'groupedPermissions' => $groupedPermissions,
        ]);
    }

    /**
     * Store a newly created role.
     */
    public function store(Request $request)
    {
        abort_unless(auth()->user()?->can('roles.create'), 403);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:roles,name'],
            'permissions' => ['nullable', 'array'],
            'permissions.*' => ['exists:permissions,name'],
        ]);

        try {
            $role = DB::transaction(function () use ($validated) {
                // Create role with 'tenant' guard (tenant context)
                $role = Role::create([
                    'name' => $validated['name'],
                    'guard_name' => 'tenant',
                ]);

                // Assign permissions if provided and user has permission to assign
                if (!empty($validated['permissions']) && auth()->user()?->can('roles.assign-permissions')) {
                    $role->givePermissionTo($validated['permissions']);
                }

                // Log activity
                activity()
                    ->performedOn($role)
                    ->causedBy(auth()->user())
                    ->log('created role');

                return $role;
            });

            return redirect()
                ->route('tenant.roles.index')
                ->with('success', __('Role created successfully'));

        } catch (\Exception $e) {
            \Log::error('Role creation failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to create role: ' . $e->getMessage());
        }
    }

    /**
     * Show the form for editing the specified role.
     */
    public function edit(Role $role)
    {
        abort_unless(auth()->user()?->can('roles.edit'), 403);

        $permissions = Permission::where('guard_name', 'tenant')
            ->orderBy('name')
            ->get()
            ->map(fn($permission) => [
                'id' => $permission->id,
                'name' => $permission->name,
            ]);

        // Group permissions by module
        $groupedPermissions = $permissions->groupBy(function ($permission) {
            $parts = explode('.', $permission['name']);
            return $parts[0] ?? 'other';
        });

        return inertia('Tenant/Roles/Edit', [
            'role' => [
                'id' => $role->id,
                'name' => $role->name,
                'permissions' => $role->permissions->pluck('name'),
            ],
            'permissions' => $permissions,
            'groupedPermissions' => $groupedPermissions,
        ]);
    }

    /**
     * Update the specified role.
     */
    public function update(Request $request, Role $role)
    {
        abort_unless(auth()->user()?->can('roles.edit'), 403);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', 'unique:roles,name,' . $role->id],
            'permissions' => ['nullable', 'array'],
            'permissions.*' => ['exists:permissions,name'],
        ]);

        try {
            DB::transaction(function () use ($role, $validated) {
                // Update role name
                $role->update([
                    'name' => $validated['name'],
                ]);

                // Sync permissions if user has permission to assign
                if (auth()->user()?->can('roles.assign-permissions')) {
                    if (isset($validated['permissions'])) {
                        $role->syncPermissions($validated['permissions']);
                    } else {
                        $role->syncPermissions([]);
                    }
                }

                // Log activity
                activity()
                    ->performedOn($role)
                    ->causedBy(auth()->user())
                    ->log('updated role');
            });

            return redirect()
                ->route('tenant.roles.index')
                ->with('success', __('Role updated successfully'));

        } catch (\Exception $e) {
            \Log::error('Role update failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to update role: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified role.
     */
    public function destroy(Role $role)
    {
        abort_unless(auth()->user()?->can('roles.delete'), 403);

        // Check if role has users
        $usersCount = $role->users()->count();
        if ($usersCount > 0) {
            return redirect()
                ->back()
                ->with('error', __('Cannot delete role that is assigned to :count user(s)', ['count' => $usersCount]));
        }

        try {
            DB::transaction(function () use ($role) {
                // Log activity before deletion
                activity()
                    ->performedOn($role)
                    ->causedBy(auth()->user())
                    ->log('deleted role');

                $role->delete();
            });

            return redirect()
                ->route('tenant.roles.index')
                ->with('success', __('Role deleted successfully'));

        } catch (\Exception $e) {
            \Log::error('Role deletion failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return redirect()
                ->back()
                ->with('error', 'Failed to delete role: ' . $e->getMessage());
        }
    }

    /**
     * Assign permissions to a role.
     */
    public function assignPermissions(Request $request, Role $role)
    {
        abort_unless(auth()->user()?->can('roles.assign-permissions'), 403);

        $validated = $request->validate([
            'permissions' => ['required', 'array'],
            'permissions.*' => ['exists:permissions,name'],
        ]);

        try {
            DB::transaction(function () use ($role, $validated) {
                $role->syncPermissions($validated['permissions']);

                // Log activity
                activity()
                    ->performedOn($role)
                    ->causedBy(auth()->user())
                    ->log('updated role permissions');
            });

            return redirect()
                ->back()
                ->with('success', __('Permissions assigned successfully'));

        } catch (\Exception $e) {
            \Log::error('Permission assignment failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return redirect()
                ->back()
                ->with('error', 'Failed to assign permissions: ' . $e->getMessage());
        }
    }
}

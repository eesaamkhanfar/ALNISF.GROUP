<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RoleController extends Controller
{
    /**
     * Display a listing of central roles.
     */
    public function index(Request $request)
    {
        abort_unless(auth('super_admin')->user()?->can('roles.view'), 403);
        $query = Role::where('guard_name', 'super_admin')
            ->withCount('permissions')
            ->latest();

        // Search functionality
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where('name', 'like', "%{$search}%");
        }

        $roles = $query->paginate(15)->withQueryString();

        // Transform for frontend
        $roles->getCollection()->transform(function ($role) {
            // Count super_admins with this role (not users, since users table is for tenants)
            $superAdminsCount = \DB::table('model_has_roles')
                ->where('role_id', $role->id)
                ->where('model_type', 'App\Models\SuperAdmin')
                ->count();

            return [
                'id' => $role->id,
                'name' => $role->name,
                'guard_name' => $role->guard_name,
                'permissions_count' => $role->permissions_count,
                'users_count' => $superAdminsCount,
                'created_at' => $role->created_at->format('Y-m-d H:i'),
            ];
        });

        return inertia('SuperAdmin/Roles/Index', [
            'roles' => $roles,
            'filters' => $request->only(['search']),
        ]);
    }

    /**
     * Show the form for creating a new role.
     */
    public function create()
    {
        abort_unless(auth('super_admin')->user()?->can('roles.create'), 403);
        $permissions = Permission::where('guard_name', 'super_admin')
            ->orderBy('name')
            ->get()
            ->groupBy(function ($permission) {
                // Group by resource (e.g., 'companies' from 'companies.view')
                return explode('.', $permission->name)[0];
            });

        return inertia('SuperAdmin/Roles/Create', [
            'permissions' => $permissions,
        ]);
    }

    /**
     * Store a newly created role.
     */
    public function store(Request $request)
    {
        abort_unless(auth('super_admin')->user()?->can('roles.create'), 403);
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', Rule::unique('roles')->where('guard_name', 'super_admin')],
            'permissions' => ['nullable', 'array'],
            'permissions.*' => ['exists:permissions,id'],
        ]);

        try {
            $role = DB::transaction(function () use ($validated) {
                $role = Role::create([
                    'name' => $validated['name'],
                    'guard_name' => 'super_admin',
                ]);

                // Assign permissions
                if (!empty($validated['permissions'])) {
                    $role->syncPermissions($validated['permissions']);
                }

                // Log activity
                activity('super_admin')
                    ->performedOn($role)
                    ->causedBy(auth('super_admin')->user())
                    ->log('created');

                return $role;
            });

            return redirect()
                ->route('super-admin.roles.index')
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
        abort_unless(auth('super_admin')->user()?->can('roles.edit'), 403);
        // Ensure we're editing a super_admin guard role
        if ($role->guard_name !== 'super_admin') {
            abort(404);
        }

        $role->load('permissions');

        $permissions = Permission::where('guard_name', 'super_admin')
            ->orderBy('name')
            ->get()
            ->groupBy(function ($permission) {
                return explode('.', $permission->name)[0];
            });

        return inertia('SuperAdmin/Roles/Edit', [
            'role' => [
                'id' => $role->id,
                'name' => $role->name,
                'permissions' => $role->permissions->pluck('id'),
            ],
            'permissions' => $permissions,
        ]);
    }

    /**
     * Update the specified role.
     */
    public function update(Request $request, Role $role)
    {
        abort_unless(auth('super_admin')->user()?->can('roles.edit'), 403);
        // Ensure we're updating a super_admin guard role
        if ($role->guard_name !== 'super_admin') {
            abort(404);
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255', Rule::unique('roles')->where('guard_name', 'super_admin')->ignore($role->id)],
            'permissions' => ['nullable', 'array'],
            'permissions.*' => ['exists:permissions,id'],
        ]);

        try {
            DB::transaction(function () use ($role, $validated) {
                $role->update([
                    'name' => $validated['name'],
                ]);

                // Sync permissions
                $role->syncPermissions($validated['permissions'] ?? []);

                // Log activity
                activity('super_admin')
                    ->performedOn($role)
                    ->causedBy(auth('super_admin')->user())
                    ->log('updated');
            });

            return redirect()
                ->route('super-admin.roles.index')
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
        abort_unless(auth('super_admin')->user()?->can('roles.delete'), 403);
        // Ensure we're deleting a super_admin guard role
        if ($role->guard_name !== 'super_admin') {
            abort(404);
        }

        // Prevent deleting if role is assigned to super admins
        $superAdminsCount = \DB::table('model_has_roles')
            ->where('role_id', $role->id)
            ->where('model_type', 'App\Models\SuperAdmin')
            ->count();

        if ($superAdminsCount > 0) {
            return redirect()
                ->route('super-admin.roles.index')
                ->with('error', __('Cannot delete role that is assigned to super admins'));
        }

        // Log activity before deletion
        activity('super_admin')
            ->performedOn($role)
            ->causedBy(auth('super_admin')->user())
            ->log('deleted');

        $role->delete();

        return redirect()
            ->route('super-admin.roles.index')
            ->with('success', __('Role deleted successfully'));
    }
}

<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\SuperAdmin;
use App\Models\Tenant;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role;

class SuperAdminController extends Controller
{
    /**
     * Display a listing of super admins.
     */
    public function index(Request $request)
    {
        abort_unless(auth('super_admin')->user()?->can('super-admins.view'), 403);
        $query = SuperAdmin::with('roles')->latest();

        // Search functionality
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        // Status filter
        if ($request->filled('status')) {
            $query->where('is_active', $request->status === 'active');
        }

        // Role type filter
        if ($request->filled('role_type')) {
            $query->where('role_type', $request->role_type);
        }

        $superAdmins = $query->paginate(15)->withQueryString();

        // Transform for frontend
        $superAdmins->getCollection()->transform(function ($admin) {
            return [
                'id' => $admin->id,
                'name' => $admin->name,
                'email' => $admin->email,
                'is_active' => $admin->is_active,
                'role_type' => $admin->role_type,
                'roles' => $admin->roles->map(fn($role) => [
                    'id' => $role->id,
                    'name' => $role->name,
                ]),
                'tenants_count' => $admin->role_type === 'specific_companies' ? $admin->tenants()->count() : null,
                'created_at' => $admin->created_at->format('Y-m-d H:i'),
            ];
        });

        return inertia('SuperAdmin/SuperAdmins/Index', [
            'superAdmins' => $superAdmins,
            'filters' => $request->only(['search', 'status', 'role_type']),
        ]);
    }

    /**
     * Show the form for creating a new super admin.
     */
    public function create()
    {
        abort_unless(auth('super_admin')->user()?->can('super-admins.create'), 403);
        $roles = Role::where('guard_name', 'super_admin')->get();
        $tenants = Tenant::with('domains')->get()->map(fn($tenant) => [
            'id' => $tenant->id,
            'name' => $tenant->getTranslation('name', app()->getLocale()),
            'domains' => $tenant->domains->pluck('domain'),
        ]);

        return inertia('SuperAdmin/SuperAdmins/Create', [
            'roles' => $roles,
            'tenants' => $tenants,
        ]);
    }

    /**
     * Store a newly created super admin.
     */
    public function store(Request $request)
    {
        abort_unless(auth('super_admin')->user()?->can('super-admins.create'), 403);
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', 'unique:super_admins,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
            'is_active' => ['required', 'boolean'],
            'role_type' => ['required', Rule::in(['all_companies', 'specific_companies'])],
            'roles' => ['nullable', 'array'],
            'roles.*' => ['exists:roles,id'],
            'tenants' => ['nullable', 'array'],
            'tenants.*' => ['exists:tenants,id'],
        ]);

        try {
            // Use transaction for data integrity
            $superAdmin = DB::transaction(function () use ($validated) {
                $superAdmin = SuperAdmin::create([
                    'name' => $validated['name'],
                    'email' => $validated['email'],
                    'password' => Hash::make($validated['password']),
                    'is_active' => $validated['is_active'],
                    'role_type' => $validated['role_type'],
                ]);

                // Assign roles
                if (!empty($validated['roles'])) {
                    $superAdmin->syncRoles($validated['roles']);
                }

                // Assign tenants (only if role_type is specific_companies)
                if ($validated['role_type'] === 'specific_companies' && !empty($validated['tenants'])) {
                    $superAdmin->tenants()->sync($validated['tenants']);
                }

                // Log activity
                activity('super_admin')
                    ->performedOn($superAdmin)
                    ->causedBy(auth('super_admin')->user())
                    ->log('created');

                return $superAdmin;
            });

            return redirect()
                ->route('super-admin.super-admins.index')
                ->with('success', __('Super admin created successfully'));

        } catch (\Exception $e) {
            \Log::error('Super admin creation failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to create super admin: ' . $e->getMessage());
        }
    }

    /**
     * Display the specified super admin.
     */
    public function show(SuperAdmin $superAdmin)
    {
        abort_unless(auth('super_admin')->user()?->can('super-admins.view'), 403);
        $superAdmin->load(['roles.permissions', 'tenants.domains']);

        $admin = [
            'id' => $superAdmin->id,
            'name' => $superAdmin->name,
            'email' => $superAdmin->email,
            'is_active' => $superAdmin->is_active,
            'role_type' => $superAdmin->role_type,
            'email_verified_at' => $superAdmin->email_verified_at?->format('Y-m-d H:i'),
            'created_at' => $superAdmin->created_at->format('Y-m-d H:i'),
            'updated_at' => $superAdmin->updated_at->format('Y-m-d H:i'),
            'roles' => $superAdmin->roles->map(fn($role) => [
                'id' => $role->id,
                'name' => $role->name,
                'permissions_count' => $role->permissions->count(),
            ]),
            'tenants' => $superAdmin->tenants->map(fn($tenant) => [
                'id' => $tenant->id,
                'name' => $tenant->getTranslation('name', app()->getLocale()),
                'domains' => $tenant->domains->map(fn($domain) => [
                    'id' => $domain->id,
                    'domain' => $domain->domain,
                ]),
            ]),
        ];

        return inertia('SuperAdmin/SuperAdmins/Show', [
            'superAdmin' => $admin,
        ]);
    }

    /**
     * Show the form for editing the specified super admin.
     */
    public function edit(SuperAdmin $superAdmin)
    {
        abort_unless(auth('super_admin')->user()?->can('super-admins.edit'), 403);
        $superAdmin->load(['roles', 'tenants']);

        $roles = Role::where('guard_name', 'super_admin')->get();
        $tenants = Tenant::with('domains')->get()->map(fn($tenant) => [
            'id' => $tenant->id,
            'name' => $tenant->getTranslation('name', app()->getLocale()),
            'domains' => $tenant->domains->pluck('domain'),
        ]);

        $admin = [
            'id' => $superAdmin->id,
            'name' => $superAdmin->name,
            'email' => $superAdmin->email,
            'is_active' => $superAdmin->is_active,
            'role_type' => $superAdmin->role_type,
            'roles' => $superAdmin->roles->pluck('id'),
            'tenants' => $superAdmin->tenants->pluck('id'),
        ];

        return inertia('SuperAdmin/SuperAdmins/Edit', [
            'superAdmin' => $admin,
            'roles' => $roles,
            'tenants' => $tenants,
        ]);
    }

    /**
     * Update the specified super admin.
     */
    public function update(Request $request, SuperAdmin $superAdmin)
    {
        abort_unless(auth('super_admin')->user()?->can('super-admins.edit'), 403);
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('super_admins')->ignore($superAdmin->id)],
            'password' => ['nullable', 'string', 'min:8', 'confirmed'],
            'is_active' => ['required', 'boolean'],
            'role_type' => ['required', Rule::in(['all_companies', 'specific_companies'])],
            'roles' => ['nullable', 'array'],
            'roles.*' => ['exists:roles,id'],
            'tenants' => ['nullable', 'array'],
            'tenants.*' => ['exists:tenants,id'],
        ]);

        try {
            DB::transaction(function () use ($superAdmin, $validated) {
                $updateData = [
                    'name' => $validated['name'],
                    'email' => $validated['email'],
                    'is_active' => $validated['is_active'],
                    'role_type' => $validated['role_type'],
                ];

                // Only update password if provided
                if (!empty($validated['password'])) {
                    $updateData['password'] = Hash::make($validated['password']);
                }

                $superAdmin->update($updateData);

                // Sync roles
                if (isset($validated['roles'])) {
                    $superAdmin->syncRoles($validated['roles']);
                }

                // Sync tenants
                if ($validated['role_type'] === 'specific_companies') {
                    $superAdmin->tenants()->sync($validated['tenants'] ?? []);
                } else {
                    // If all_companies, clear tenant assignments
                    $superAdmin->tenants()->sync([]);
                }

                // Log activity
                activity('super_admin')
                    ->performedOn($superAdmin)
                    ->causedBy(auth('super_admin')->user())
                    ->log('updated');
            });

            return redirect()
                ->route('super-admin.super-admins.index')
                ->with('success', __('Super admin updated successfully'));

        } catch (\Exception $e) {
            \Log::error('Super admin update failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to update super admin: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified super admin.
     */
    public function destroy(SuperAdmin $superAdmin)
    {
        abort_unless(auth('super_admin')->user()?->can('super-admins.delete'), 403);
        // Prevent deleting yourself
        if ($superAdmin->id === auth('super_admin')->id()) {
            return redirect()
                ->back()
                ->with('error', __('You cannot delete yourself'));
        }

        // Log activity before deletion
        activity('super_admin')
            ->performedOn($superAdmin)
            ->causedBy(auth('super_admin')->user())
            ->log('deleted');

        $superAdmin->delete();

        return redirect()
            ->route('super-admin.super-admins.index')
            ->with('success', __('Super admin deleted successfully'));
    }

    /**
     * Toggle super admin active status.
     */
    public function toggleStatus(SuperAdmin $superAdmin)
    {
        abort_unless(auth('super_admin')->user()?->can('super-admins.toggle-status'), 403);
        // Prevent deactivating yourself
        if ($superAdmin->id === auth('super_admin')->id()) {
            return redirect()
                ->back()
                ->with('error', __('You cannot deactivate yourself'));
        }

        $superAdmin->update([
            'is_active' => !$superAdmin->is_active,
        ]);

        return back()->with('success', __('Super admin status updated successfully'));
    }
}

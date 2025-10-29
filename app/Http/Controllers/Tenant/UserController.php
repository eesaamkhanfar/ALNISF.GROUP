<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Role;

class UserController extends Controller
{
    /**
     * Display a listing of users.
     */
    public function index()
    {
        abort_unless(auth()->user()?->can('users.view'), 403);

        $users = User::with('roles')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(fn($user) => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $user->roles->pluck('name'),
                'created_at' => $user->created_at->format('Y-m-d H:i'),
            ]);

        $roles = Role::all()->map(fn($role) => [
            'id' => $role->id,
            'name' => $role->name,
        ]);

        return inertia('Tenant/Users/Index', [
            'users' => $users,
            'roles' => $roles,
        ]);
    }

    /**
     * Show the form for creating a new user.
     */
    public function create()
    {
        abort_unless(auth()->user()?->can('users.create'), 403);

        $roles = Role::all()->map(fn($role) => [
            'id' => $role->id,
            'name' => $role->name,
        ]);

        return inertia('Tenant/Users/Create', [
            'roles' => $roles,
        ]);
    }

    /**
     * Store a newly created user.
     */
    public function store(Request $request)
    {
        abort_unless(auth()->user()?->can('users.create'), 403);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users')],
            'password' => ['required', 'string', Password::defaults(), 'confirmed'],
            'roles' => ['nullable', 'array'],
            'roles.*' => ['exists:roles,name'],
        ]);

        try {
            $user = DB::transaction(function () use ($validated) {
                // Create user
                $user = User::create([
                    'name' => $validated['name'],
                    'email' => $validated['email'],
                    'password' => Hash::make($validated['password']),
                ]);

                // Assign roles if provided
                if (!empty($validated['roles'])) {
                    $user->assignRole($validated['roles']);
                }

                // Log activity
                activity()
                    ->performedOn($user)
                    ->causedBy(auth()->user())
                    ->log('created user');

                return $user;
            });

            return redirect()
                ->route('tenant.users.index')
                ->with('success', __('User created successfully'));

        } catch (\Exception $e) {
            \Log::error('User creation failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to create user: ' . $e->getMessage());
        }
    }

    /**
     * Display the specified user.
     */
    public function show(User $user)
    {
        abort_unless(auth()->user()?->can('users.view'), 403);

        $user->load('roles.permissions');

        return inertia('Tenant/Users/Show', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'created_at' => $user->created_at->format('Y-m-d H:i'),
                'updated_at' => $user->updated_at->format('Y-m-d H:i'),
                'roles' => $user->roles->map(fn($role) => [
                    'id' => $role->id,
                    'name' => $role->name,
                    'permissions' => $role->permissions->pluck('name'),
                ]),
                'permissions' => $user->getAllPermissions()->pluck('name'),
                'statuses' => $user->statuses()->latest()->limit(10)->get()->map(fn($status) => [
                    'name' => $status->name,
                    'reason' => $status->reason,
                    'created_at' => $status->created_at->format('Y-m-d H:i'),
                ]),
            ],
        ]);
    }

    /**
     * Show the form for editing the specified user.
     */
    public function edit(User $user)
    {
        abort_unless(auth()->user()?->can('users.edit'), 403);

        $roles = Role::all()->map(fn($role) => [
            'id' => $role->id,
            'name' => $role->name,
        ]);

        return inertia('Tenant/Users/Edit', [
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $user->roles->pluck('name'),
            ],
            'roles' => $roles,
        ]);
    }

    /**
     * Update the specified user.
     */
    public function update(Request $request, User $user)
    {
        abort_unless(auth()->user()?->can('users.edit'), 403);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'password' => ['nullable', 'string', Password::defaults(), 'confirmed'],
            'roles' => ['nullable', 'array'],
            'roles.*' => ['exists:roles,name'],
        ]);

        try {
            DB::transaction(function () use ($user, $validated) {
                // Update user
                $updateData = [
                    'name' => $validated['name'],
                    'email' => $validated['email'],
                ];

                // Update password if provided
                if (!empty($validated['password'])) {
                    $updateData['password'] = Hash::make($validated['password']);
                }

                $user->update($updateData);

                // Sync roles if permission exists
                if (auth()->user()?->can('users.assign-roles')) {
                    if (isset($validated['roles'])) {
                        $user->syncRoles($validated['roles']);
                    }
                }

                // Log activity
                activity()
                    ->performedOn($user)
                    ->causedBy(auth()->user())
                    ->log('updated user');
            });

            return redirect()
                ->route('tenant.users.index')
                ->with('success', __('User updated successfully'));

        } catch (\Exception $e) {
            \Log::error('User update failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to update user: ' . $e->getMessage());
        }
    }

    /**
     * Remove the specified user.
     */
    public function destroy(User $user)
    {
        abort_unless(auth()->user()?->can('users.delete'), 403);

        // Prevent self-deletion
        if ($user->id === auth()->id()) {
            return redirect()
                ->back()
                ->with('error', __('You cannot delete your own account'));
        }

        try {
            DB::transaction(function () use ($user) {
                // Log activity before deletion
                activity()
                    ->performedOn($user)
                    ->causedBy(auth()->user())
                    ->log('deleted user');

                $user->delete();
            });

            return redirect()
                ->route('tenant.users.index')
                ->with('success', __('User deleted successfully'));

        } catch (\Exception $e) {
            \Log::error('User deletion failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return redirect()
                ->back()
                ->with('error', 'Failed to delete user: ' . $e->getMessage());
        }
    }

    /**
     * Toggle user active status.
     */
    public function toggleStatus(User $user)
    {
        abort_unless(auth()->user()?->can('users.edit'), 403);

        // Prevent self-deactivation
        if ($user->id === auth()->id()) {
            return redirect()
                ->back()
                ->with('error', __('You cannot deactivate your own account'));
        }

        try {
            DB::transaction(function () use ($user) {
                $newStatus = $user->is_active ? 'inactive' : 'active';

                $user->setStatus($newStatus);

                // Log activity
                activity()
                    ->performedOn($user)
                    ->causedBy(auth()->user())
                    ->log("set user status to {$newStatus}");
            });

            return redirect()
                ->back()
                ->with('success', __('User status updated successfully'));

        } catch (\Exception $e) {
            \Log::error('User status update failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return redirect()
                ->back()
                ->with('error', 'Failed to update user status: ' . $e->getMessage());
        }
    }

    /**
     * Export users to various formats.
     */
    public function export(Request $request)
    {
        abort_unless(auth()->user()?->can('users.export'), 403);

        // TODO: Implement export functionality using Spatie packages
        // This can export to Excel, CSV, PDF formats

        return redirect()
            ->back()
            ->with('info', __('Export functionality will be implemented soon'));
    }

    /**
     * Import users from file.
     */
    public function import(Request $request)
    {
        abort_unless(auth()->user()?->can('users.import'), 403);

        // TODO: Implement import functionality using Spatie packages
        // This can import from Excel, CSV formats

        return redirect()
            ->back()
            ->with('info', __('Import functionality will be implemented soon'));
    }
}

<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
    /**
     * Display the super admin profile page.
     */
    public function index()
    {
        $superAdmin = auth('super_admin')->user();

        return inertia('SuperAdmin/Settings/Profile', [
            'profile' => [
                'id' => $superAdmin->id,
                'name' => $superAdmin->name,
                'email' => $superAdmin->email,
                'role_type' => $superAdmin->role_type,
                'is_active' => $superAdmin->is_active,
                'created_at' => $superAdmin->created_at->format('Y-m-d H:i'),
                'roles' => $superAdmin->roles->pluck('name'),
                'permissions' => $superAdmin->getAllPermissions()->pluck('name'),
            ],
        ]);
    }

    /**
     * Update the super admin profile.
     */
    public function update(Request $request)
    {
        $superAdmin = auth('super_admin')->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'email', 'max:255', Rule::unique('super_admins')->ignore($superAdmin->id)],
            'avatar' => ['nullable', 'image', 'max:2048'], // 2MB max
        ]);

        try {
            // Handle avatar upload if present
            if ($request->hasFile('avatar')) {
                // Delete old avatar if exists
                if ($superAdmin->avatar) {
                    Storage::disk('public')->delete($superAdmin->avatar);
                }

                $path = $request->file('avatar')->store('avatars', 'public');
                $validated['avatar'] = $path;
            }

            $superAdmin->update([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'avatar' => $validated['avatar'] ?? $superAdmin->avatar,
            ]);

            // Log activity
            activity('super_admin')
                ->performedOn($superAdmin)
                ->causedBy($superAdmin)
                ->log('updated profile');

            return redirect()
                ->route('super-admin.settings.profile')
                ->with('success', __('Profile updated successfully'));

        } catch (\Exception $e) {
            \Log::error('Profile update failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to update profile: ' . $e->getMessage());
        }
    }
}

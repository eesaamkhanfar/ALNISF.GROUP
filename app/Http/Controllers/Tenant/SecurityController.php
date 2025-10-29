<?php

namespace App\Http\Controllers\Tenant;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules\Password;

class SecurityController extends Controller
{
    /**
     * Display the security settings page.
     */
    public function index()
    {
        $user = auth()->user();

        return inertia('Tenant/Settings/Security', [
            'has_two_factor' => !is_null($user->two_factor_secret),
            'sessions' => [], // TODO: Implement session tracking
        ]);
    }

    /**
     * Update the user password.
     */
    public function updatePassword(Request $request)
    {
        $user = auth()->user();

        $validated = $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'string', Password::defaults(), 'confirmed'],
        ]);

        // Check if current password is correct
        if (!Hash::check($validated['current_password'], $user->password)) {
            return redirect()
                ->back()
                ->withErrors(['current_password' => __('The current password is incorrect')]);
        }

        try {
            $user->update([
                'password' => Hash::make($validated['password']),
            ]);

            // Log activity
            activity()
                ->performedOn($user)
                ->causedBy($user)
                ->log('changed password');

            return redirect()
                ->route('tenant.settings.security')
                ->with('success', __('Password updated successfully'));

        } catch (\Exception $e) {
            \Log::error('Password update failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return redirect()
                ->back()
                ->with('error', 'Failed to update password: ' . $e->getMessage());
        }
    }

    /**
     * Enable two-factor authentication.
     */
    public function enableTwoFactor(Request $request)
    {
        // TODO: Implement Two-Factor Authentication using Laravel Fortify
        // This feature requires additional setup and QR code generation

        return redirect()
            ->back()
            ->with('error', __('Two-factor authentication is not yet available. This feature is coming soon.'));
    }

    /**
     * Disable two-factor authentication.
     */
    public function disableTwoFactor(Request $request)
    {
        // TODO: Implement Two-Factor Authentication using Laravel Fortify
        // This feature requires additional setup and QR code generation

        return redirect()
            ->back()
            ->with('error', __('Two-factor authentication is not yet available. This feature is coming soon.'));
    }
}

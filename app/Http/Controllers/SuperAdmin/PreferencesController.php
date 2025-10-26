<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Language;
use Illuminate\Http\Request;

class PreferencesController extends Controller
{
    /**
     * Display the preferences page.
     */
    public function index()
    {
        $superAdmin = auth('super_admin')->user();

        return inertia('SuperAdmin/Settings/Preferences', [
            'preferences' => [
                'locale' => $superAdmin->preferences['locale'] ?? app()->getLocale(),
                'timezone' => $superAdmin->preferences['timezone'] ?? config('app.timezone'),
                'per_page' => $superAdmin->preferences['per_page'] ?? 15,
                'email_notifications' => $superAdmin->preferences['email_notifications'] ?? true,
                'browser_notifications' => $superAdmin->preferences['browser_notifications'] ?? false,
            ],
            'available_languages' => Language::active()->get()->map(fn($lang) => [
                'value' => $lang->code,
                'label' => $lang->name . ' (' . $lang->native_name . ')',
            ]),
            'available_timezones' => $this->getTimezones(),
        ]);
    }

    /**
     * Update user preferences.
     */
    public function update(Request $request)
    {
        $superAdmin = auth('super_admin')->user();

        $validated = $request->validate([
            'locale' => ['required', 'string', 'in:' . Language::active()->pluck('code')->implode(',')],
            'timezone' => ['required', 'string', 'timezone'],
            'per_page' => ['required', 'integer', 'min:10', 'max:100'],
            'email_notifications' => ['required', 'boolean'],
            'browser_notifications' => ['required', 'boolean'],
        ]);

        try {
            $superAdmin->update([
                'preferences' => $validated,
            ]);

            // Update session locale
            app()->setLocale($validated['locale']);
            session(['locale' => $validated['locale']]);

            // Log activity
            activity('super_admin')
                ->performedOn($superAdmin)
                ->causedBy($superAdmin)
                ->log('updated preferences');

            return redirect()
                ->route('super-admin.settings.preferences')
                ->with('success', __('Preferences updated successfully'));

        } catch (\Exception $e) {
            \Log::error('Preferences update failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to update preferences: ' . $e->getMessage());
        }
    }

    /**
     * Get list of available timezones.
     */
    private function getTimezones(): array
    {
        $timezones = [];
        foreach (timezone_identifiers_list() as $timezone) {
            $timezones[] = [
                'value' => $timezone,
                'label' => $timezone,
            ];
        }
        return $timezones;
    }
}

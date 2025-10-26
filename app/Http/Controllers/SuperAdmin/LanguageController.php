<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Language;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class LanguageController extends Controller
{
    /**
     * Display a listing of languages.
     */
    public function index(Request $request)
    {
        abort_unless(auth('super_admin')->user()?->can('languages.view'), 403);
        $query = Language::query()->orderBy('sort_order')->orderBy('name');

        // Search functionality
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('native_name', 'like', "%{$search}%")
                  ->orWhere('code', 'like', "%{$search}%");
            });
        }

        // Status filter
        if ($request->filled('status')) {
            $query->where('is_active', $request->status === 'active');
        }

        $languages = $query->paginate(15)->withQueryString();

        return inertia('SuperAdmin/Languages/Index', [
            'languages' => $languages,
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    /**
     * Show the form for creating a new language.
     */
    public function create()
    {
        abort_unless(auth('super_admin')->user()?->can('languages.create'), 403);
        return inertia('SuperAdmin/Languages/Create');
    }

    /**
     * Store a newly created language.
     */
    public function store(Request $request)
    {
        abort_unless(auth('super_admin')->user()?->can('languages.create'), 403);
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:10', 'unique:languages,code', 'regex:/^[a-z]{2,3}(-[A-Z]{2})?$/'],
            'name' => ['required', 'string', 'max:255'],
            'native_name' => ['required', 'string', 'max:255'],
            'flag_code' => ['nullable', 'string', 'max:10', 'regex:/^[a-z]{2}$/'],
            'direction' => ['required', Rule::in(['ltr', 'rtl'])],
            'is_active' => ['required', 'boolean'],
            'is_default' => ['required', 'boolean'],
            'sort_order' => ['required', 'integer', 'min:0'],
        ]);

        // If setting as default, remove default from other languages
        if ($validated['is_default']) {
            Language::where('is_default', true)->update(['is_default' => false]);
        }

        $language = Language::create($validated);

        // Log activity
        activity('super_admin')
            ->performedOn($language)
            ->causedBy(auth('super_admin')->user())
            ->log('created');

        return redirect()
            ->route('super-admin.languages.index')
            ->with('success', __('Language created successfully'));
    }

    /**
     * Show the form for editing the specified language.
     */
    public function edit(Language $language)
    {
        abort_unless(auth('super_admin')->user()?->can('languages.edit'), 403);
        return inertia('SuperAdmin/Languages/Edit', [
            'language' => $language,
        ]);
    }

    /**
     * Update the specified language.
     */
    public function update(Request $request, Language $language)
    {
        abort_unless(auth('super_admin')->user()?->can('languages.edit'), 403);
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:10', Rule::unique('languages')->ignore($language->id), 'regex:/^[a-z]{2,3}(-[A-Z]{2})?$/'],
            'name' => ['required', 'string', 'max:255'],
            'native_name' => ['required', 'string', 'max:255'],
            'flag_code' => ['nullable', 'string', 'max:10', 'regex:/^[a-z]{2}$/'],
            'direction' => ['required', Rule::in(['ltr', 'rtl'])],
            'is_active' => ['required', 'boolean'],
            'is_default' => ['required', 'boolean'],
            'sort_order' => ['required', 'integer', 'min:0'],
        ]);

        // If setting as default, remove default from other languages
        if ($validated['is_default'] && !$language->is_default) {
            Language::where('is_default', true)->update(['is_default' => false]);
        }

        // Prevent removing default status if this is the only language
        if (!$validated['is_default'] && $language->is_default && Language::count() === 1) {
            return redirect()
                ->back()
                ->with('error', __('Cannot unset default language when it is the only language'));
        }

        $language->update($validated);

        // Log activity
        activity('super_admin')
            ->performedOn($language)
            ->causedBy(auth('super_admin')->user())
            ->log('updated');

        return redirect()
            ->route('super-admin.languages.index')
            ->with('success', __('Language updated successfully'));
    }

    /**
     * Remove the specified language.
     */
    public function destroy(Language $language)
    {
        abort_unless(auth('super_admin')->user()?->can('languages.delete'), 403);
        // Prevent deleting the default language
        if ($language->is_default) {
            return redirect()
                ->back()
                ->with('error', __('Cannot delete the default language'));
        }

        // Prevent deleting if it's the only language
        if (Language::count() === 1) {
            return redirect()
                ->back()
                ->with('error', __('Cannot delete the only language'));
        }

        // Log activity before deletion
        activity('super_admin')
            ->performedOn($language)
            ->causedBy(auth('super_admin')->user())
            ->log('deleted');

        $language->delete();

        return redirect()
            ->route('super-admin.languages.index')
            ->with('success', __('Language deleted successfully'));
    }

    /**
     * Toggle language active status.
     */
    public function toggleStatus(Language $language)
    {
        abort_unless(auth('super_admin')->user()?->can('languages.toggle-status'), 403);
        // Prevent deactivating the default language
        if ($language->is_default && $language->is_active) {
            return redirect()
                ->back()
                ->with('error', __('Cannot deactivate the default language'));
        }

        $language->update([
            'is_active' => !$language->is_active,
        ]);

        return back()->with('success', __('Language status updated successfully'));
    }

    /**
     * Set language as default.
     */
    public function setDefault(Language $language)
    {
        abort_unless(auth('super_admin')->user()?->can('languages.set-default'), 403);
        // Remove default from all languages
        Language::where('is_default', true)->update(['is_default' => false]);

        // Set this language as default and active
        $language->update([
            'is_default' => true,
            'is_active' => true,
        ]);

        return back()->with('success', __('Default language updated successfully'));
    }
}

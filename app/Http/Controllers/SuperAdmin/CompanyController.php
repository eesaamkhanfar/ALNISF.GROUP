<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Models\Tenant;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Support\Facades\DB;

class CompanyController extends Controller
{
    /**
     * Display a listing of companies.
     */
    public function index(Request $request)
    {
        $superAdmin = auth('super_admin')->user();

        $query = Tenant::with('domains')->latest();

        // Filter based on super admin role
        if (!$superAdmin->hasAccessToAllCompanies()) {
            $query->whereIn('id', $superAdmin->tenants()->pluck('id'));
        }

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

        $companies = $query->paginate(15)->withQueryString();

        // Transform translatable fields to current locale values for frontend
        $companies->getCollection()->transform(function ($company) {
            return [
                'id' => $company->id,
                'name' => $company->getTranslation('name', app()->getLocale()),
                'email' => $company->email,
                'phone' => $company->phone,
                'address' => $company->getTranslation('address', app()->getLocale()),
                'is_active' => $company->is_active,
                'trial_ends_at' => $company->trial_ends_at?->format('Y-m-d'),
                'subscription_ends_at' => $company->subscription_ends_at?->format('Y-m-d'),
                'created_at' => $company->created_at->format('Y-m-d H:i'),
                'domains' => $company->domains->map(fn($domain) => [
                    'id' => $domain->id,
                    'domain' => $domain->domain,
                ]),
            ];
        });

        return inertia('SuperAdmin/Companies/Index', [
            'companies' => $companies,
            'filters' => $request->only(['search', 'status']),
        ]);
    }

    /**
     * Show the form for creating a new company.
     */
    public function create()
    {
        return inertia('SuperAdmin/Companies/Create');
    }

    /**
     * Store a newly created company with automatic subdomain.
     * With your Cloudflare wildcard DNS (*.alnisf.group), the subdomain will work automatically!
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'array'], // Translatable field - array of locale => value
            'name.*' => ['required', 'string', 'max:255'], // Each translation must be a string
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:20'],
            'address' => ['nullable', 'array'], // Translatable field
            'address.*' => ['nullable', 'string', 'max:500'],
            'subdomain' => ['required', 'string', 'max:63', 'regex:/^[a-z0-9-]+$/', Rule::unique('domains', 'domain')],
        ]);

        try {
            // Wrap everything in a database transaction for automatic rollback on error
            $tenant = DB::transaction(function () use ($validated) {
                // Create tenant (database will be created automatically via event)
                $tenant = Tenant::create([
                    'name' => $validated['name'],
                    'email' => $validated['email'],
                    'phone' => $validated['phone'] ?? null,
                    'address' => $validated['address'] ?? null,
                    'is_active' => true,
                ]);

                // Create subdomain - will work automatically with Cloudflare wildcard DNS!
                $tenant->domains()->create([
                    'domain' => $validated['subdomain'],
                ]);

                return $tenant;
            });

            return redirect()
                ->route('super-admin.companies.index')
                ->with('success', __('superadmin.company_created'));

        } catch (\Exception $e) {
            // Log the error for debugging
            \Log::error('Company creation failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return redirect()
                ->back()
                ->withInput()
                ->with('error', 'Failed to create company: ' . $e->getMessage());
        }
    }

    /**
     * Display the specified company.
     */
    public function show(Tenant $tenant)
    {
        $tenant->load(['domains', 'superAdmins']);

        // Transform translatable fields for frontend
        $company = [
            'id' => $tenant->id,
            'name' => $tenant->getTranslation('name', app()->getLocale()),
            'email' => $tenant->email,
            'phone' => $tenant->phone,
            'address' => $tenant->getTranslation('address', app()->getLocale()),
            'is_active' => $tenant->is_active,
            'trial_ends_at' => $tenant->trial_ends_at?->format('Y-m-d'),
            'subscription_ends_at' => $tenant->subscription_ends_at?->format('Y-m-d'),
            'created_at' => $tenant->created_at->format('Y-m-d H:i'),
            'updated_at' => $tenant->updated_at->format('Y-m-d H:i'),
            'domains' => $tenant->domains->map(fn($domain) => [
                'id' => $domain->id,
                'domain' => $domain->domain,
            ]),
            'super_admins' => $tenant->superAdmins->map(fn($admin) => [
                'id' => $admin->id,
                'name' => $admin->name,
                'email' => $admin->email,
            ]),
        ];

        return inertia('SuperAdmin/Companies/Show', [
            'company' => $company,
        ]);
    }

    /**
     * Show the form for editing the specified company.
     */
    public function edit(Tenant $tenant)
    {
        $tenant->load('domains');

        // Keep translatable fields as objects for LanguageTabsInput component
        $company = [
            'id' => $tenant->id,
            'name' => $tenant->name, // Keep as object {en: "...", ar: "..."}
            'email' => $tenant->email,
            'phone' => $tenant->phone,
            'address' => $tenant->address, // Keep as object {en: "...", ar: "..."}
            'trial_ends_at' => $tenant->trial_ends_at?->format('Y-m-d'),
            'subscription_ends_at' => $tenant->subscription_ends_at?->format('Y-m-d'),
            'domains' => $tenant->domains->map(fn($domain) => [
                'id' => $domain->id,
                'domain' => $domain->domain,
            ]),
        ];

        return inertia('SuperAdmin/Companies/Edit', [
            'company' => $company,
        ]);
    }

    /**
     * Update the specified company.
     */
    public function update(Request $request, Tenant $tenant)
    {
        $validated = $request->validate([
            'name' => ['required', 'array'], // Translatable field - array of locale => value
            'name.*' => ['required', 'string', 'max:255'], // Each translation must be a string
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:20'],
            'address' => ['nullable', 'array'], // Translatable field
            'address.*' => ['nullable', 'string', 'max:500'],
            'trial_ends_at' => ['nullable', 'date'],
            'subscription_ends_at' => ['nullable', 'date', 'after:trial_ends_at'],
        ]);

        $tenant->update($validated);

        return redirect()
            ->route('super-admin.companies.index')
            ->with('success', __('superadmin.company_updated'));
    }

    /**
     * Remove the specified company (database will be deleted automatically via event).
     */
    public function destroy(Tenant $tenant)
    {
        $tenant->delete();

        return redirect()
            ->route('super-admin.companies.index')
            ->with('success', __('superadmin.company_deleted'));
    }

    /**
     * Toggle company status (active/inactive).
     */
    public function toggleStatus(Tenant $tenant)
    {
        $tenant->update([
            'is_active' => !$tenant->is_active,
        ]);

        return back()->with('success', __('superadmin.company_status_updated'));
    }

    /**
     * Impersonate a tenant admin (redirect to tenant domain).
     */
    public function impersonate(Tenant $tenant)
    {
        $primaryDomain = $tenant->domains()->first()?->domain;

        if (!$primaryDomain) {
            return back()->with('error', __('superadmin.no_domain_configured'));
        }

        // TODO: Implement tenant user selection for impersonation
        $redirectUrl = '/dashboard';
        $token = tenancy()->impersonate($tenant, 1, $redirectUrl); // User ID 1 for demo

        return redirect("https://{$primaryDomain}.alnisf.group/impersonate/{$token->token}");
    }
}

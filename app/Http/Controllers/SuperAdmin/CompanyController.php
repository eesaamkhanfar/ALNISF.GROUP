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
        abort_unless(auth('super_admin')->user()?->can('companies.view'), 403);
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
        abort_unless(auth('super_admin')->user()?->can('companies.create'), 403);
        return inertia('SuperAdmin/Companies/Create');
    }

    /**
     * Store a newly created company with automatic subdomain.
     * With your Cloudflare wildcard DNS (*.alnisf.group), the subdomain will work automatically!
     */
    public function store(Request $request)
    {
        // Extract base domain from APP_URL for validation
        $appUrl = config('app.url');
        $baseDomain = parse_url($appUrl, PHP_URL_HOST);
        $baseDomain = preg_replace('/^(admin\.|www\.)/', '', $baseDomain);

        $validated = $request->validate([
            'name' => ['required', 'array'], // Translatable field - array of locale => value
            'name.*' => ['required', 'string', 'max:255'], // Each translation must be a string
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:20'],
            'address' => ['nullable', 'array'], // Translatable field
            'address.*' => ['nullable', 'string', 'max:500'],
            'subdomain' => [
                'required',
                'string',
                'max:63',
                'regex:/^[a-z0-9-]+$/',
                // Check if full domain (subdomain + base domain) already exists
                function ($attribute, $value, $fail) use ($baseDomain) {
                    $fullDomain = $value . '.' . $baseDomain;
                    if (\Stancl\Tenancy\Database\Models\Domain::where('domain', $fullDomain)->exists()) {
                        $fail('This subdomain is already taken.');
                    }
                },
            ],
        ]);

        try {
            // Create tenant first
            // NOTE: Do NOT use DB::transaction() here! The TenantCreated event triggers
            // a JobPipeline that creates/migrates/seeds the database synchronously.
            // This pipeline switches database contexts, which conflicts with manual transactions.
            // See: tenancy_doc/v3/event-system.blade.md and quickstart.blade.md

            // Generate custom database name with company name
            // Format: sql_alnisf_group_companyname_uuid
            $companyName = $validated['name']['en'] ?? reset($validated['name']);
            $sanitizedName = strtolower($companyName);
            $sanitizedName = preg_replace('/[^a-z0-9_]/', '_', $sanitizedName);
            $sanitizedName = preg_replace('/_+/', '_', $sanitizedName); // Remove multiple underscores
            $sanitizedName = trim($sanitizedName, '_'); // Remove leading/trailing underscores

            $tenant = Tenant::create([
                'name' => $validated['name'],
                'email' => $validated['email'],
                'phone' => $validated['phone'] ?? null,
                'address' => $validated['address'] ?? null,
                'is_active' => true,
                // Set custom database name: prefix + companyname + _ + uuid + suffix
                // See: tenancy_doc/v3/customizing-databases.blade.md
                'tenancy_db_name' => config('tenancy.database.prefix') . $sanitizedName . '_' . \Illuminate\Support\Str::uuid(),
            ]);

            // Create full domain from subdomain + base domain (extracted from APP_URL)
            // If this fails, we clean up the tenant manually
            try {
                // Extract base domain from APP_URL (e.g., https://alnisf.group -> alnisf.group)
                $appUrl = config('app.url');
                $baseDomain = parse_url($appUrl, PHP_URL_HOST);

                // Remove 'admin.' or 'www.' prefix if present to get root domain
                $baseDomain = preg_replace('/^(admin\.|www\.)/', '', $baseDomain);

                $tenant->domains()->create([
                    'domain' => $validated['subdomain'] . '.' . $baseDomain,
                ]);
            } catch (\Exception $e) {
                // Domain creation failed - clean up the tenant
                $tenant->delete();
                throw $e;
            }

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
        abort_unless(auth('super_admin')->user()?->can('companies.view'), 403);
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
        abort_unless(auth('super_admin')->user()?->can('companies.edit'), 403);
        $tenant->load('domains');

        // Keep translatable fields as objects for LanguageTabsInput component
        $company = [
            'id' => $tenant->id,
            'name' => $tenant->getTranslations('name'), // Get all translations as object {en: "...", ar: "..."}
            'email' => $tenant->email,
            'phone' => $tenant->phone,
            'address' => $tenant->getTranslations('address'), // Get all translations as object {en: "...", ar: "..."}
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
        abort_unless(auth('super_admin')->user()?->can('companies.edit'), 403);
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
        abort_unless(auth('super_admin')->user()?->can('companies.delete'), 403);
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
        abort_unless(auth('super_admin')->user()?->can('companies.toggle-status'), 403);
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
        abort_unless(auth('super_admin')->user()?->can('companies.impersonate'), 403);
        $primaryDomain = $tenant->domains()->first()?->domain;

        if (!$primaryDomain) {
            return back()->with('error', __('superadmin.no_domain_configured'));
        }

        // TODO: Implement tenant user selection for impersonation
        $redirectUrl = '/dashboard';
        $token = tenancy()->impersonate($tenant, 1, $redirectUrl); // User ID 1 for demo

        return redirect("https://{$primaryDomain}.alnisf.group/impersonate/{$token->token}");
    }

    /**
     * Reset admin password for a company.
     */
    public function resetAdminPassword(Request $request, Tenant $tenant)
    {
        abort_unless(auth('super_admin')->user()?->can('companies.reset-admin-password'), 403);

        $validated = $request->validate([
            'new_password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        try {
            // Initialize tenancy for this company
            tenancy()->initialize($tenant);

            // Find the admin user (the one with the tenant's email)
            $adminUser = \App\Models\User::where('email', $tenant->email)->first();

            if (!$adminUser) {
                tenancy()->end();
                return redirect()
                    ->back()
                    ->with('error', __('Admin user not found for this company.'));
            }

            // Update password
            $adminUser->update([
                'password' => \Illuminate\Support\Facades\Hash::make($validated['new_password']),
            ]);

            // Log activity in tenant database
            activity()
                ->causedBy(auth('super_admin')->user())
                ->performedOn($adminUser)
                ->log('password reset by super admin');

            // End tenancy
            tenancy()->end();

            // Log activity in central database
            activity('super_admin')
                ->performedOn($tenant)
                ->causedBy(auth('super_admin')->user())
                ->log('reset admin password');

            return redirect()
                ->back()
                ->with('success', __('Admin password has been reset successfully.'));

        } catch (\Exception $e) {
            tenancy()->end(); // Ensure tenancy is ended

            \Log::error('Admin password reset failed', [
                'tenant_id' => $tenant->id,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return redirect()
                ->back()
                ->with('error', 'Failed to reset password: ' . $e->getMessage());
        }
    }
}

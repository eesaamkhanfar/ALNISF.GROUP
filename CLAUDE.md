# Multi-Tenant Laravel Application Documentation

## ⛔ CRITICAL: NEVER USE RefreshDatabase IN TESTS ⛔

**ABSOLUTELY FORBIDDEN: RefreshDatabase trait will WIPE THE ENTIRE DATABASE!**

- ❌ **NEVER EVER** use `RefreshDatabase` trait in tests
- ✅ **ALWAYS** use `DatabaseTransactions` trait instead
- ✅ Transactions automatically rollback after each test - no data loss
- ⚠️ **WARNING**: RefreshDatabase will delete ALL production data including super admins, companies, and tenants!

**Required Pattern for ALL Tests:**
```php
use Illuminate\Foundation\Testing\DatabaseTransactions;

class MyTest extends TestCase
{
    use DatabaseTransactions;  // ✅ CORRECT - rolls back after test, preserves data
    // use RefreshDatabase;    // ❌ FORBIDDEN - wipes entire database!
}
```

**Why DatabaseTransactions is Safe:**
- Wraps each test in a transaction
- Automatically rolls back after test completes
- Your production data remains untouched
- Can still test database operations

**To Re-seed After Accidental Wipe:**
```bash
php artisan db:seed --class=DatabaseSeeder
php artisan db:seed --class=SuperAdminSeeder
```

---

## CRITICAL: TENANCY PACKAGE

**NEVER ASSUME ANYTHING CONCERNING THE TENANCY PACKAGE!**

Full documentation is available in `tenancy_doc/v3/` directory. **ALWAYS READ THE DOCS** if you are not sure about anything related to tenancy.

---

## CRITICAL: DATABASE TRANSACTIONS FOR DATA INTEGRITY

**ALWAYS USE DATABASE TRANSACTIONS FOR MULTI-STEP OPERATIONS!**

Any operation that involves multiple database writes MUST be wrapped in a `DB::transaction()` to ensure data integrity. If ANY step fails, ALL changes should be rolled back automatically.

### Why This Is Critical

Without transactions:
- ❌ Tenant created but domain not created = **orphaned tenant**
- ❌ User created but role assignment fails = **incomplete data**
- ❌ Order created but inventory not updated = **data inconsistency**

### Required Pattern

```php
use Illuminate\Support\Facades\DB;

public function store(Request $request)
{
    $validated = $request->validate([...]);

    try {
        // ALWAYS wrap multi-step operations in transaction
        $result = DB::transaction(function () use ($validated) {
            // Step 1: Create main record
            $tenant = Tenant::create([...]);

            // Step 2: Create related record
            $tenant->domains()->create([...]);

            // Step 3: Any other operations
            $tenant->users()->create([...]);

            return $tenant;
        });

        return redirect()->route(...)->with('success', '...');

    } catch (\Exception $e) {
        // Log for debugging
        \Log::error('Operation failed', [
            'error' => $e->getMessage(),
            'trace' => $e->getTraceAsString(),
        ]);

        // Return error to user
        return redirect()
            ->back()
            ->withInput()
            ->with('error', 'Operation failed: ' . $e->getMessage());
    }
}
```

### When To Use Transactions

✅ **ALWAYS** for:
- Creating users + assigning roles (in seeders/regular controllers)
- Creating orders + updating inventory
- Any operation with 2+ related database writes **in the same database context**
- Importing data
- Bulk operations

❌ **NEVER** for:
- **Tenant creation** - Stancl/Tenancy uses event-driven JobPipeline that switches database contexts
- Operations that trigger events with database-switching side effects

❌ **NOT NEEDED** for:
- Single record updates
- Read-only operations
- Simple queries

### ⚠️ CRITICAL EXCEPTION: Tenant Creation

**DO NOT use DB::transaction() for tenant creation!** The Stancl/Tenancy package uses an event-driven system that conflicts with manual transactions.

**Why?**
- `Tenant::create()` fires a `TenantCreated` event
- This event triggers a `JobPipeline` that runs **synchronously** (CreateDatabase, MigrateDatabase, SeedDatabase)
- These jobs **switch database contexts**, which breaks manual transaction wrappers
- Result: "There is no active transaction" error

**Correct Pattern:**
```php
try {
    // Step 1: Create tenant (database will be created automatically via events)
    $tenant = Tenant::create([...]);

    // Step 2: Create domain - if this fails, manually clean up
    try {
        $tenant->domains()->create(['domain' => $subdomain]);
    } catch (\Exception $e) {
        $tenant->delete(); // Clean up tenant if domain creation fails
        throw $e;
    }

    return redirect()->with('success', '...');
} catch (\Exception $e) {
    \Log::error('Company creation failed', ['error' => $e->getMessage()]);
    return redirect()->back()->withInput()->with('error', '...');
}
```

**Reference:** See `tenancy_doc/v3/event-system.blade.md` and `tenancy_doc/v3/quickstart.blade.md`

### Examples

**✅ CORRECT - User + Role Assignment:**
```php
DB::transaction(function () {
    $user = User::create([...]);
    $user->assignRole('Admin');
    $user->givePermissionTo('edit posts');
});
```

**❌ WRONG - Tenant Creation (DO NOT USE TRANSACTION):**
```php
// ❌ This will cause "There is no active transaction" error
DB::transaction(function () {
    $tenant = Tenant::create([...]);
    $tenant->domains()->create([...]);
});
```

**✅ CORRECT - Tenant Creation (No Transaction):**
```php
try {
    $tenant = Tenant::create([...]);
    try {
        $tenant->domains()->create([...]);
    } catch (\Exception $e) {
        $tenant->delete();
        throw $e;
    }
} catch (\Exception $e) {
    // Handle error
}
```

### File Permissions

**CRITICAL**: Ensure PHP-FPM user (`www`) can read/write files:

```bash
# Fix ownership for app files
chown -R www:www /www/wwwroot/alnisf.group/app
chown -R www:www /www/wwwroot/alnisf.group/storage
chown -R www:www /www/wwwroot/alnisf.group/bootstrap/cache
```

---

## CRITICAL: AUTHENTICATION GUARDS & PERMISSION SYSTEM

### Authentication Guards Architecture

**Three-Tier Guard System** for clear separation of concerns:

```php
// config/auth.php
'defaults' => [
    'guard' => env('AUTH_GUARD', 'tenant'),  // Default guard is 'tenant'
    'passwords' => env('AUTH_PASSWORD_BROKER', 'users'),
],

'guards' => [
    'tenant' => [          // Company employees (tenant databases)
        'driver' => 'session',
        'provider' => 'users',
    ],
    'super_admin' => [     // Platform administrators (central database)
        'driver' => 'session',
        'provider' => 'super_admins',
    ],
    // 'web' => [          // Marketplace customers - COMMENTED OUT (reserved for future)
    //     'driver' => 'session',
    //     'provider' => 'customers',
    // ],
],
```

**IMPORTANT**: The default guard is set to `'tenant'` because most application users are tenant company employees. Super Admin routes explicitly use `auth:super_admin` middleware, and the marketplace `'web'` guard is commented out until the Customer model is implemented.

**Guard Usage by Application:**

| Application | Domain | Guard | Model | Database | Purpose |
|------------|--------|-------|-------|----------|---------|
| **Super Admin Panel** | `admin.alnisf.group` | `super_admin` | `SuperAdmin` | Central | Platform management |
| **Company Dashboards** | `{company}.alnisf.group` | `tenant` | `User` | Tenant-specific | Company operations |
| **Marketplace** | `www.alnisf.group` | `web` | `Customer` | Central | Public customers (future) |

### Permission Naming Convention

**ALL PERMISSIONS MUST USE DOT NOTATION: `resource.action`**

**Standard Format:**
```
resource.action
```

**Examples:**
- ✅ `users.view` - View users
- ✅ `companies.create` - Create companies
- ✅ `activity-log.view` - View activity logs
- ❌ `view users` - WRONG (space notation)
- ❌ `create companies` - WRONG (space notation)

### Guard-Specific Permissions

1. **Super Admin Permissions** (Central Database, `super_admin` guard):
   - `companies.view`, `companies.create`, `companies.edit`, `companies.delete`
   - `super-admins.view`, `super-admins.create`, `super-admins.edit`
   - `global-activity-log.view`, `global-activity-log.export`
   - `languages.view`, `languages.create`, `languages.edit`

2. **Tenant Permissions** (Tenant Databases, `tenant` guard):
   - `users.view`, `users.create`, `users.edit`, `users.delete`
   - `roles.view`, `roles.create`, `roles.edit`, `roles.delete`
   - `permissions.view`, `permissions.assign`
   - `activity-log.view`, `activity-log.export`
   - `products.view`, `products.create`, `products.edit`, `products.delete`
   - `categories.view`, `categories.create`, `categories.edit`, `categories.delete`

### Implementation

- **Central**: Defined in `config/permissions.php` → Guard: `super_admin`
- **Tenant**: Defined in `app/Enums/PermissionEnum.php` (type-safe enum) → Guard: `tenant`
- **Sync Commands**:
  ```bash
  # Sync Super Admin permissions
  php artisan permissions:sync --context=central

  # Sync Tenant permissions (run for each tenant)
  php artisan tenants:run permissions:sync --tenants={tenant_id} --option=context=tenant
  ```
- **Frontend**: Use exact permission strings in `MenuInner.tsx` and all authorization checks
- **Routes**:
  - Tenant routes use `auth:tenant` and `guest:tenant` middleware
  - Super Admin routes use `auth:super_admin` and `guest:super_admin` middleware
- **Controllers**:
  - Tenant auth controllers (`App\Http\Controllers\Auth\Tenant\LoginController`) use `Auth::guard('tenant')`
  - Super Admin auth controllers use `Auth::guard('super_admin')`
- **Models** (CRITICAL - Required for Spatie Permission to work):
  ```php
  // app/Models/User.php (Tenant users)
  protected $guard_name = 'tenant';

  // app/Models/SuperAdmin.php (Super admins)
  protected $guard_name = 'super_admin';
  ```
  **Without this, permission checks will fail even if user has correct roles!**

### Why This Matters

- ✅ **Clear Separation**: Each user type has its own guard
- ✅ **Future-Proof**: `web` guard reserved for marketplace customers
- ✅ **Consistency**: Same format everywhere (central + tenant)
- ✅ **Maintainability**: Easy to search and refactor
- ✅ **Type Safety**: PermissionEnum provides IDE autocomplete and prevents typos
- ✅ **Frontend Compatibility**: Menu authorization works correctly

**NEVER:**
- ❌ Use space notation (e.g., "view users") - it will break menu authorization!
- ❌ Use `web` guard for tenant users - reserved for marketplace customers!
- ❌ Mix guards - always use the correct guard for the context!

---

## Project Overview

This is a **multi-tenant SaaS application** built with:
- **Backend**: Laravel 11
- **Frontend**: React 19 + TypeScript + Inertia.js
- **UI Framework**: Metronic v8.3.2 Demo2
- **Multi-Tenancy**: Stancl/Tenancy v3
- **Routing**: Laravel Wayfinder (NOT Ziggy)
- **Internationalization**: react-intl (English + Arabic with RTL support)

---

## Multi-Tenant Architecture

This is a **multi-vendor marketplace platform** with three distinct applications:

### 1. Super Admin Panel (`admin.alnisf.group`) - CENTRAL
- **Database**: `sql_alnisf_group` (central database)
- **Purpose**:
  - Create and manage all companies
  - View ALL companies' data across all tenant databases
  - System-wide administration
  - Access to everything
- **Users**: Super administrators only

### 2. Company Dashboards (`{company}.alnisf.group`) - TENANT
- **Database**: `sql_alnisf_group_companyname_uuid` (isolated per company)
- **Purpose**:
  - Each company manages their own business
  - Create products, categories, services
  - Accept and manage orders (orders stored in company's database)
  - Company-specific users and permissions
- **Users**: Company employees and admins
- **Examples**: `waleed.alnisf.group`, `acme.alnisf.group`

### 3. Main Marketplace (`www.alnisf.group`, `alnisf.group`) - CENTRAL + AGGREGATED
- **Database**: `sql_alnisf_group` (central) + **reads from all tenant databases**
- **Purpose**:
  - Multi-vendor eCommerce platform
  - Shows products/services from **ALL companies**
  - Customers browse and purchase from any vendor
  - Aggregates data from all tenant databases
- **Users**: Public customers and buyers

### Database Schema Distribution

**Central Database** (`sql_alnisf_group`):
- ✅ `tenants` - All companies/tenants
- ✅ `domains` - All subdomains
- ✅ `super_admins` - Super admin users
- ✅ `languages` - **SHARED** across all applications (Super Admin, Marketplace, Tenants)
- ✅ `model_has_roles`, `model_has_permissions`, `roles`, `permissions` - Super Admin permissions
- ✅ Future marketplace tables: `marketplace_orders`, `customers`, `reviews`, etc.

**Tenant Databases** (`sql_alnisf_group_companyname_uuid`):
- ✅ `users` - Company employees
- ✅ `categories` - Company's product categories
- ✅ `products` - Company's products/services
- ✅ `orders` - **Company's orders** (each company owns their order data)
- ✅ `model_has_roles`, `model_has_permissions`, `roles`, `permissions` - Company-specific permissions
- ✅ All Spatie package tables (activity_log, media, tags, statuses, etc.)

**Data Flow:**
- 📥 **Main Marketplace** → Queries **all tenant databases** to aggregate products
- 📤 **Super Admin** → Can query **any tenant database** to view company data
- 🔒 **Company Dashboard** → Only accesses **its own tenant database**

### Database Strategy
- **Multi-database tenancy** - each tenant has its own MySQL database
- **Automatic database creation** when new company/tenant is created
- **Database naming format**: `sql_alnisf_group_companyname_uuid`
  - Example: `sql_alnisf_group_acme_corp_cc3a7efb-1c13-4dd9-9876-57ba4562ab75`
  - Company name is sanitized (lowercase, spaces to underscores, special chars removed)
- **Cloudflare wildcard DNS** configured for `*.alnisf.group`

### Database Credentials
**IMPORTANT**: Never assume database credentials - always use these documented values:

- **MySQL Root User**: `root`
- **MySQL Root Password**: `15ef0c2222da8989`
- **Central Database**: `sql_alnisf_group`
- **Tenant Database Pattern**: `sql_alnisf_group_{tenant_uuid}`

**MySQL Command Examples**:
```bash
# Connect to MySQL
mysql -u root -p15ef0c2222da8989

# List all databases
mysql -u root -p15ef0c2222da8989 -e "SHOW DATABASES;"

# Query central database
mysql -u root -p15ef0c2222da8989 sql_alnisf_group -e "SELECT * FROM languages;"

# List tenant databases
mysql -u root -p15ef0c2222da8989 -e "SHOW DATABASES LIKE 'sql_alnisf_group_%';"
```

### Key Files
- `config/tenancy.php` - Tenancy configuration
- `app/Providers/TenancyServiceProvider.php` - Tenancy setup
- `app/Models/Tenant.php` - Tenant model
- `routes/tenant.php` - Tenant routes
- `routes/superadmin.php` - Super admin routes

---

## CRITICAL: Running Migrations - Central vs Tenant

**NEVER ASSUME migration commands!** Always use the correct command for the correct database context.

### Central Database Migrations (SuperAdmin, Languages, etc.)

**Location**: `database/migrations/` (root migrations directory)

**Run migrations**:
```bash
# Run all pending central migrations
php artisan migrate

# Rollback central migrations
php artisan migrate:rollback

# Create new central migration
php artisan make:migration create_something_table
```

**Applies to**: Central database (`sql_alnisf_group`)
- SuperAdmin tables
- Languages table (shared across all apps)
- Tenants table
- Domains table
- Any tables needed by Super Admin panel or marketplace

---

### Tenant Database Migrations (Categories, Products, Users, etc.)

**Location**: `database/migrations/tenant/`

**Run migrations for ALL tenants** (default):
```bash
# Run all pending tenant migrations for ALL tenants
php artisan tenants:migrate

# Rollback tenant migrations for ALL tenants
php artisan tenants:rollback

# Seed all tenant databases
php artisan tenants:seed
```

**Run migrations for SPECIFIC tenant(s)**:
```bash
# Single tenant
php artisan tenants:migrate --tenants=341bcfc1-f650-400c-b732-54dfaab6bb9b

# Multiple tenants
php artisan tenants:migrate --tenants=341bcfc1-f650-400c-b732-54dfaab6bb9b --tenants=16d5c91f-42e3-4129-b167-fc11f8a5a36b
```

**Create new tenant migration**:
```bash
# MUST specify --path to put it in tenant directory
php artisan make:migration create_something_table --path=database/migrations/tenant
```

**Applies to**: Each tenant's isolated database
- Categories
- Products
- Orders
- Users (tenant employees)
- Roles & Permissions (tenant-specific)
- Activity logs
- Media, Tags, Statuses (Spatie packages)
- Any tenant-specific data

---

### Migration Best Practices

✅ **DO**:
- Always check which database context you need (central vs tenant)
- Put tenant migrations in `database/migrations/tenant/`
- Put central migrations in `database/migrations/`
- Use `php artisan tenants:migrate` for ALL tenants by default
- Test migrations on one tenant first if risky: `--tenants=xxx`
- Use descriptive migration names

❌ **DON'T**:
- Don't manually specify `--tenants` unless targeting specific tenant
- Don't put tenant migrations in root migrations directory
- Don't run `php artisan migrate` expecting it to affect tenants
- Don't forget the `--path` flag when creating tenant migrations

---

### Quick Reference

| What | Command | Database |
|------|---------|----------|
| Create central migration | `php artisan make:migration xxx` | Central |
| Run central migrations | `php artisan migrate` | Central |
| Create tenant migration | `php artisan make:migration xxx --path=database/migrations/tenant` | Tenant |
| Run tenant migrations (all) | `php artisan tenants:migrate` | All tenants |
| Run tenant migrations (one) | `php artisan tenants:migrate --tenants=xxx` | Specific tenant |
| List all tenants | `php artisan tenants:list` | - |

---

---

## Frontend Architecture

### Routing & Navigation
- **Wayfinder Route Generation**: Routes are generated as individual functions
  ```typescript
  import * as companyRoutes from '@/routes/super-admin/companies';

  // Usage
  companyRoutes.index().url        // /super-admin/companies
  companyRoutes.show(1).url        // /super-admin/companies/1
  companyRoutes.edit(2).url        // /super-admin/companies/2/edit
  ```

### Internationalization (i18n)
- **Translation Files**:
  - `resources/js/_metronic/i18n/messages/en.json` - English
  - `resources/js/_metronic/i18n/messages/ar.json` - Arabic

- **Usage**:
  ```typescript
  import { useIntl } from 'react-intl';

  const intl = useIntl();
  const text = intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.TITLE' });
  ```

- **Translation Key Pattern**: `SECTION.MODULE.KEY`
  - Example: `SUPERADMIN.COMPANIES.CREATE`
  - Example: `SUPERADMIN.COMPANIES.DELETE_CONFIRM`

### UI Components (Metronic)
- **Layout**: Metronic Demo2 with **Horizontal Menu** (NOT sidebar)
- **Menu File**: `/resources/js/_metronic/layout/components/header/MenuInner.tsx`
  - Permission-based rendering using `auth.permissions`
  - Supports both Super Admin permissions (e.g., `companies.view`, `super-admins.view`)
  - Supports Tenant permissions (e.g., `users.view`, `roles.view`, `activity-log.view`)
  - Menu items automatically show/hide based on user's permissions
- **Components**:
  - `MetronicLayout` - Main layout wrapper
  - `KTCard`, `KTCardBody` - Card components
  - `KTIcon` - Icon component
  - `Toolbar` - Page toolbar
  - `Content` - Page content wrapper

### Data Tables
- **Library**: TanStack Table v8 (@tanstack/react-table)
- **Pattern**: Create reusable table components (e.g., `CompaniesTable.tsx`)
- **Features**: Sorting, filtering, pagination, export

### Export Functionality
- **Location**: `resources/js/utils/export.ts`
- **Formats**: PDF (with Arabic support), Excel, CSV
- **Arabic Support**: Uses `arabic-reshaper` + Amiri font for proper RTL PDF generation

---

## Key Implementation Patterns

### Page Components
All pages must:
1. Use `MetronicLayout` wrapper
2. Be fully translatable (NO hardcoded text)
3. Use Wayfinder route functions (NOT Ziggy's `route()` helper)

Example:
```typescript
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { useIntl } from 'react-intl';
import * as companyRoutes from '@/routes/super-admin/companies';

const MyPage: FC = () => {
    const intl = useIntl();

    return (
        <>
            <Head title={intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.TITLE' })} />
            <Toolbar />
            <Content>
                {/* Page content */}
            </Content>
        </>
    );
};

MyPage.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>;

export default MyPage;
```

### Arabic Font Support
- **Font**: Amiri Regular (Google Fonts)
- **Location**: `resources/js/fonts/Amiri-Regular.js` (base64 encoded)
- **Package**: `arabic-reshaper` for proper character connection and RTL

---

## Available Tenancy Documentation Files

All files located in `tenancy_doc/v3/`:

### Core Concepts
- `introduction.blade.md` - Package introduction
- `how-it-works.blade.md` - Internal mechanics
- `the-two-applications.blade.md` - Central vs tenant apps
- `package-comparison.md` - Comparison with other packages

### Setup & Configuration
- `installation.blade.md` - Installation guide
- `quickstart.blade.md` - Quick start guide
- `configuration.blade.md` - Configuration options

### Tenancy Modes
- `automatic-mode.blade.md` - Automatic tenancy bootstrapping (RECOMMENDED)
- `manual-mode.blade.md` - Manual tenancy control
- `manual-initialization.md` - Manual initialization

### Database Management
- `multi-database-tenancy.blade.md` - Multi-database strategy (CURRENT)
- `single-database-tenancy.blade.md` - Single database with scoping
- `customizing-databases.blade.md` - Database customization
- `migrations.blade.md` - Running tenant migrations

### Tenant Identification
- `tenant-identification.blade.md` - How tenants are identified
- `domains.blade.md` - Domain-based identification
- `early-identification.blade.md` - Early tenant detection
- `cached-lookup.blade.md` - Caching tenant lookups

### Features
- `tenancy-bootstrappers.blade.md` - Bootstrapping system
- `event-system.blade.md` - Tenancy events
- `routes.blade.md` - Routing strategies
- `universal-routes.blade.md` - Routes for all tenants
- `queues.blade.md` - Queue handling
- `console-commands.blade.md` - Artisan commands
- `tenant-aware-commands.blade.md` - Tenant-scoped commands
- `testing.blade.md` - Testing multi-tenant apps

### Advanced Features
- `tenant-config.blade.md` - Per-tenant configuration
- `tenant-maintenance-mode.blade.md` - Maintenance mode per tenant
- `tenant-attribute-encryption.blade.md` - Encrypting tenant data
- `session-scoping.blade.md` - Session isolation
- `synced-resources-between-tenants.blade.md` - Sharing resources
- `realtime-facades.blade.md` - Realtime facades
- `cross-domain-redirect.blade.md` - Cross-domain redirects
- `user-impersonation.blade.md` - Impersonating tenant users

### Integrations
- `integrating.blade.md` - Integration guide
- `sanctum.blade.md` - Laravel Sanctum integration
- `telescope.blade.md` - Laravel Telescope integration
- `livewire.blade.md` - Livewire integration
- `spatie.blade.md` - Spatie packages integration
- `vite-bundler.blade.md` - Vite bundler setup

### Optional Features
- `optional-features.blade.md` - Additional optional features

---

## Dynamic Language System (Database-Driven)

### Overview
The application uses a **fully dynamic, database-driven language system**. Languages are NOT hardcoded - they are managed through the database and can be added/edited/removed via admin interface.

### Key Features
- **Database-driven**: All languages stored in `languages` table
- **Dynamic Forms**: All translatable fields automatically show tabs for active languages
- **RTL/LTR Support**: Each language has direction attribute (e.g., Arabic = RTL)
- **Flag Icons**: Uses flag-icons library for visual language identification
- **Future-proof**: Add new languages without touching code

### Database Structure

**Languages Table** (`database/migrations/2025_10_21_084043_create_languages_table.php`):
```php
Schema::create('languages', function (Blueprint $table) {
    $table->id();
    $table->string('code', 10)->unique();      // e.g., 'en', 'ar', 'fr'
    $table->string('name');                     // e.g., 'English', 'Arabic'
    $table->string('native_name');              // e.g., 'English', 'العربية'
    $table->string('flag_code', 10)->nullable(); // e.g., 'us', 'sa', 'fr'
    $table->enum('direction', ['ltr', 'rtl'])->default('ltr');
    $table->boolean('is_active')->default(true);
    $table->boolean('is_default')->default(false);
    $table->integer('sort_order')->default(0);
    $table->timestamps();
});
```

**Language Model** (`app/Models/Language.php`):
```php
// Scopes
Language::active()                  // Get all active languages
Language::getDefault()              // Get default language
Language::getActiveLocales()        // Get array of active locale codes
```

### Translatable Fields

**Making Fields Translatable**:

1. **Database**: Change column type to JSON
   ```php
   Schema::table('tenants', function (Blueprint $table) {
       $table->json('name')->change();
       $table->json('address')->nullable()->change();
   });
   ```

2. **Model**: Add `HasTranslations` trait
   ```php
   use Spatie\Translatable\HasTranslations;

   class Tenant extends BaseTenant
   {
       use HasTranslations;

       public $translatable = ['name', 'address'];
   }
   ```

3. **Controller Validation**: Accept arrays
   ```php
   $validated = $request->validate([
       'name' => ['required', 'array'],
       'name.*' => ['required', 'string', 'max:255'],
       'address' => ['nullable', 'array'],
       'address.*' => ['nullable', 'string', 'max:500'],
   ]);
   ```

### LanguageTabsInput Component

**Location**: `resources/js/components/LanguageTabsInput.tsx`

**Features**:
- Automatically generates tabs for all active languages
- Shows flag icons and native language names
- Handles RTL/LTR text direction per language
- Supports text inputs and textareas
- Displays validation errors
- Highlights required vs optional fields

**Usage Example**:
```typescript
import { LanguageTabsInput } from '@/components/LanguageTabsInput';

const MyForm: FC = () => {
    const { data, setData, errors } = useForm({
        name: initializeTranslatableField(),  // Returns {en: '', ar: '', ...}
        description: initializeTranslatableField(),
    });

    const initializeTranslatableField = () => {
        const field: Record<string, string> = {};
        languages.forEach((lang) => {
            field[lang.code] = '';
        });
        return field;
    };

    return (
        <form>
            {/* Text Input */}
            <LanguageTabsInput
                label="Product Name"
                required={true}
                value={data.name}
                onChange={(value) => setData('name', value)}
                error={errors.name}
                placeholder="Enter product name"
            />

            {/* Textarea */}
            <LanguageTabsInput
                label="Description"
                required={false}
                value={data.description}
                onChange={(value) => setData('description', value)}
                error={errors.description}
                type="textarea"
                rows={5}
                placeholder="Enter description"
            />
        </form>
    );
};
```

### Global Language Data

Languages are shared globally via `HandleInertiaRequests` middleware:

```php
// app/Http/Middleware/HandleInertiaRequests.php
public function share(Request $request): array
{
    return [
        ...parent::share($request),
        'languages' => Language::active()->get(),
    ];
}
```

Access in any page:
```typescript
import { usePage } from '@inertiajs/react';
import { Language } from '@/components/LanguageTabsInput';

const { languages } = usePage<{ languages: Language[] }>().props;
```

### Configuration

**Translatable Config** (`config/translatable.php`):
```php
use App\Models\Language;

return [
    // Dynamic locales from database
    'locales' => function () {
        try {
            return Language::active()
                ->pluck('native_name', 'code')
                ->toArray();
        } catch (\Exception $e) {
            // Fallback during migrations
            return ['en' => 'English', 'ar' => 'العربية'];
        }
    },

    // Dynamic fallback locale
    'fallback_locale' => function () {
        try {
            $defaultLang = Language::where('is_default', true)->first();
            return $defaultLang ? $defaultLang->code : 'en';
        } catch (\Exception $e) {
            return 'en';
        }
    },

    'fallback_any_locale' => true,
];
```

### Backward Compatibility

When editing existing records that may have legacy string data:

```typescript
const ensureTranslatable = (value: any): Record<string, string> => {
    if (typeof value === 'object' && value !== null) {
        return value;
    }
    // Convert legacy string to object
    const obj: Record<string, string> = {};
    languages.forEach((lang) => {
        obj[lang.code] = lang.is_default ? (value || '') : '';
    });
    return obj;
};

// Usage
const { data, setData } = useForm({
    name: ensureTranslatable(existingRecord.name),
    address: ensureTranslatable(existingRecord.address),
});
```

### Adding New Languages

**Via Seeder** (Initial Setup):
```php
// database/seeders/LanguageSeeder.php
Language::create([
    'code' => 'fr',
    'name' => 'French',
    'native_name' => 'Français',
    'flag_code' => 'fr',
    'direction' => 'ltr',
    'is_active' => true,
    'is_default' => false,
    'sort_order' => 20,
]);
```

**Via Admin Interface** (Future):
- Navigate to Settings > Languages
- Click "Add Language"
- Fill form with language details
- All forms automatically show new language tab

---

## Spatie Packages - Multi-Tenancy Setup

The application uses multiple Spatie packages, all configured for **multi-tenant isolation**. Each tenant has their own isolated data in their tenant database.

### Installed Packages

#### 1. spatie/laravel-activitylog
**Status**: ✅ Configured for multi-tenancy

**Configuration** (`config/activitylog.php`):
```php
'database_connection' => null,  // Uses tenant database automatically
```

**Migration Location**: `database/migrations/tenant/2024_01_01_000001_create_activity_log_table.php`

**Usage**: Each tenant has isolated activity logs in their database
```php
activity()
    ->causedBy($user)
    ->performedOn($model)
    ->log('User updated company settings');
```

#### 2. spatie/laravel-permission
**Status**: ✅ Configured for multi-tenancy

**Configuration** (`app/Providers/TenancyServiceProvider.php`):
```php
// Cache is scoped per tenant
PermissionRegistrar::$cacheKey = 'spatie.permission.cache.tenant.' . $tenant->id;
```

**Migration Location**: `database/migrations/tenant/`

**Usage**: Roles and permissions are isolated per tenant
```php
$user->assignRole('admin');
$user->givePermissionTo('edit posts');
```

#### 3. spatie/laravel-translatable
**Status**: ✅ Configured for multi-tenancy

**Configuration**: Dynamic locales from `Language` model (see Dynamic Language System above)

**Usage**: See "Dynamic Language System" section

#### 4. spatie/laravel-medialibrary
**Status**: ✅ Configured for multi-tenancy

**Migration Location**: `database/migrations/tenant/`

**Storage**: Tenant-specific storage paths

**Usage**: Media files are stored separately per tenant
```php
$model->addMedia($request->file('image'))
      ->toMediaCollection('products');
```

#### 5. spatie/laravel-tags
**Status**: ✅ Configured for multi-tenancy

**Configuration**: `config/tags.php` (published)

**Migration Location**: `database/migrations/tenant/2025_10_21_085028_create_tag_tables.php`

**Usage**: Tags are isolated per tenant
```php
$product->attachTag('featured');
$product->attachTags(['sale', 'new-arrival']);
```

#### 6. spatie/laravel-model-status
**Status**: ✅ Configured for multi-tenancy

**Configuration**: `config/model-status.php` (published)

**Migration Location**: `database/migrations/tenant/2025_10_21_085040_create_statuses_table.php`

**Usage**: Model statuses are isolated per tenant
```php
$order->setStatus('pending');
$order->setStatus('processing', 'Started packaging items');
```

#### 7. spatie/laravel-health
**Status**: ✅ Configured and operational

**Configuration**: `config/health.php` (published)

**Migration Location**: `database/migrations/2025_10_21_123340_create_health_tables.php` (central database)

**Health Checks Configured** (`app/Providers/AppServiceProvider.php`):
- DatabaseCheck - Ensures database connectivity
- CacheCheck - Ensures cache is working
- QueueCheck - Ensures queue is operational
- UsedDiskSpaceCheck - Warns at 70%, fails at 90% disk usage
- DebugModeCheck - Ensures debug mode is off in production

**Access**: `https://admin.alnisf.group/health` (Super Admin only)

**Usage**: Health status automatically checked and stored in database every minute
```php
// Health checks run automatically via scheduler
// View results at /health endpoint or in database
```

#### 8. spatie/laravel-honeypot
**Status**: ✅ Configured, ready to use

**Configuration**: `config/honeypot.php` (published)

**Usage**: Add to forms to prevent spam submissions
```blade
<x-honeypot />

<!-- Or in React/Inertia forms -->
<input type="text" name="my_name" style={{ display: 'none' }} />
<input type="text" name="my_time" value={Date.now()} style={{ display: 'none' }} />
```

**Validation**: Add `Honeypot` validation rule to form requests

#### 9. spatie/laravel-sitemap
**Status**: ✅ Configured, ready to use

**Configuration**: `config/sitemap.php` (published)

**Usage**: Generate sitemap for SEO
```php
use Spatie\Sitemap\Sitemap;
use Spatie\Sitemap\Tags\Url;

Sitemap::create()
    ->add(Url::create('/companies'))
    ->add(Url::create('/dashboard'))
    ->writeToFile(public_path('sitemap.xml'));
```

#### 10. spatie/laravel-analytics
**Status**: ⚠️ Requires Google Analytics credentials

**Configuration**: `config/analytics.php` (published)

**Setup Required**:
1. Create Google Analytics property
2. Download service account JSON
3. Set `ANALYTICS_VIEW_ID` in `.env`
4. Place service account JSON in `storage/app/analytics/`

**Usage**:
```php
use Spatie\Analytics\Facades\Analytics;
use Spatie\Analytics\Period;

$analyticsData = Analytics::fetchVisitorsAndPageViews(Period::days(7));
```

#### 11. spatie/laravel-newsletter
**Status**: ⚠️ Requires Mailchimp API credentials

**Configuration**: `config/newsletter.php` (published)

**Setup Required**:
1. Get Mailchimp API key
2. Set `MAILCHIMP_APIKEY` and `MAILCHIMP_LIST_ID` in `.env`

**Usage**:
```php
use Spatie\Newsletter\Facades\Newsletter;

Newsletter::subscribe('user@example.com');
Newsletter::unsubscribe('user@example.com');
```

#### 12. spatie/laravel-uptime-monitor
**Status**: ⚠️ Requires URL configuration

**Configuration**: `config/uptime-monitor.php` (published)

**Migration Location**: `database/migrations/2025_10_21_123320_create_monitors_table.php` (central database)

**Setup Required**:
1. Run migration: `php artisan migrate`
2. Add monitors via database or command:
```php
use Spatie\UptimeMonitor\Models\Monitor;

Monitor::create([
    'url' => 'https://alnisf.group',
    'uptime_check_enabled' => true,
]);
```

3. Run checker: `php artisan monitor:check-uptime`

#### 13. spatie/laravel-failed-job-monitor
**Status**: ✅ Ready to use (no config needed)

**Usage**: Automatically sends notifications when jobs fail

**Setup**: Configure notification channels in `config/mail.php` or add Slack webhook

#### 14. spatie/image-optimizer
**Status**: ✅ Ready to use (no config needed)

**Usage**: Automatically optimizes images when using Media Library
```php
// Images are automatically optimized when added
$model->addMedia($file)->toMediaCollection('images');
```

#### 15. spatie/laravel-query-builder
**Status**: ✅ Ready to use (no config needed)

**Usage**: Build API query filters easily
```php
use Spatie\QueryBuilder\QueryBuilder;

$users = QueryBuilder::for(User::class)
    ->allowedFilters(['name', 'email'])
    ->allowedSorts('name', 'created_at')
    ->get();

// API call: /api/users?filter[name]=john&sort=-created_at
```

#### 16. spatie/laravel-searchable
**Status**: ✅ Ready to use (trait-based)

**Usage**: Add searchable trait to models
```php
use Spatie\Searchable\Searchable;
use Spatie\Searchable\SearchResult;

class Product extends Model implements Searchable
{
    public function getSearchResult(): SearchResult
    {
        return new SearchResult($this, $this->name);
    }
}

// Search across multiple models
$results = Search::add(Product::class)
    ->add(Category::class)
    ->search('laptop');
```

#### 17. spatie/laravel-sluggable
**Status**: ✅ Ready to use (trait-based)

**Usage**: Add sluggable trait to models
```php
use Spatie\Sluggable\HasSlug;
use Spatie\Sluggable\SlugOptions;

class Article extends Model
{
    use HasSlug;

    public function getSlugOptions(): SlugOptions
    {
        return SlugOptions::create()
            ->generateSlugsFrom('title')
            ->saveSlugsTo('slug');
    }
}
```

#### 18. spatie/eloquent-sortable
**Status**: ✅ Ready to use (trait-based)

**Usage**: Add sortable trait to models
```php
use Spatie\EloquentSortable\Sortable;
use Spatie\EloquentSortable\SortableTrait;

class MenuItem extends Model implements Sortable
{
    use SortableTrait;

    public $sortable = [
        'order_column_name' => 'sort_order',
        'sort_when_creating' => true,
    ];
}

// Change order
$menuItem->moveToPosition(3);
```

#### 19. spatie/laravel-menu
**Status**: ✅ Ready to use (no config needed)

**Usage**: Build menus programmatically
```php
use Spatie\Menu\Laravel\Menu;

Menu::new()
    ->link('/dashboard', 'Dashboard')
    ->link('/companies', 'Companies')
    ->render();
```

### Multi-Tenancy Best Practices for Spatie Packages

1. **Migrations**: Always place tenant-specific package migrations in `database/migrations/tenant/`
2. **Configuration**: Set `database_connection` to `null` to use tenant database automatically
3. **Cache**: Scope cache keys per tenant (e.g., `cache_key.tenant.{id}`)
4. **Storage**: Use tenant-aware storage paths for media/files
5. **Events**: Listen to tenancy events if package needs special bootstrapping

### Testing Multi-Tenant Isolation

```php
// Test that tenant data is isolated
tenancy()->initialize($tenant1);
$product = Product::create(['name' => ['en' => 'Product A']]);
$product->attachTag('featured');

tenancy()->initialize($tenant2);
// Should not see $product or 'featured' tag from tenant1
$this->assertEmpty(Product::all());
$this->assertEmpty(Tag::all());
```

---

## Important Notes

### DO NOT
- ❌ Use Ziggy's `route()` helper - project uses **Wayfinder**
- ❌ Hardcode any text - everything MUST be translatable
- ❌ Assume tenancy behavior - **ALWAYS** read the docs first
- ❌ **CRITICAL: NEVER use direct database commands** (ALTER, INSERT, UPDATE via mysql CLI or tinker)
- ❌ **CRITICAL: NEVER modify database schema directly** - ALWAYS use Laravel migrations
- ❌ **CRITICAL: NEVER create data directly** - ALWAYS use Laravel seeders

### DO
- ✅ Import route functions from Wayfinder-generated files
- ✅ Use `intl.formatMessage()` for all user-facing text
- ✅ Follow Metronic's component patterns
- ✅ Read tenancy documentation before making changes
- ✅ Test both English and Arabic interfaces
- ✅ Verify multi-tenant isolation
- ✅ **ALWAYS use migrations for schema changes** (`php artisan make:migration`)
- ✅ **ALWAYS use seeders for data creation** (`php artisan make:seeder`)
- ✅ **ALWAYS make changes reproducible** - if you drop and recreate the database, everything should work

### Database Change Guidelines

**For Schema Changes**:
```bash
# Create migration
php artisan make:migration add_column_to_table

# Edit migration file
# Run migration
php artisan migrate

# For tenant databases, place migration in database/migrations/tenant/
```

**For Data Creation**:
```bash
# Create seeder
php artisan make:seeder MyDataSeeder

# Edit seeder file with your data
# Run seeder
php artisan db:seed --class=MyDataSeeder

# Add to DatabaseSeeder.php for automatic seeding
$this->call([
    MyDataSeeder::class,
]);
```

**Why This Matters**:
- ✅ Reproducible - can drop database and recreate from scratch
- ✅ Version controlled - all changes tracked in git
- ✅ Documented - clear history of what changed and when
- ✅ Testable - can run in test environment
- ✅ Deployable - works on production without manual steps

---

## Current Implementation Status

### Completed Features
- ✅ Multi-tenant infrastructure (Stancl/Tenancy v3)
- ✅ Super Admin dashboard with Metronic theme
- ✅ Companies CRUD (fully translated with multi-language support)
- ✅ **Dynamic Language System** (database-driven, fully extensible)
- ✅ **LanguageTabsInput Component** (reusable for all translatable fields)
- ✅ Language switcher (English/Arabic with RTL)
- ✅ TanStack Table integration
- ✅ Export functionality (PDF/Excel/CSV with Arabic support)
- ✅ Automatic database creation for new tenants
- ✅ Cloudflare wildcard DNS configuration
- ✅ Wayfinder route generation
- ✅ **All 19 Spatie Packages Configured**:
  - ✅ Activity Logs (per-tenant isolation, comprehensive tests)
  - ✅ Permissions & Roles (per-tenant isolation with cache scoping)
  - ✅ Media Library (per-tenant storage)
  - ✅ Tags (per-tenant isolation)
  - ✅ Model Status (per-tenant isolation)
  - ✅ Translatable (dynamic locales from database)
  - ✅ Health Monitoring (system checks at /health endpoint)
  - ✅ Honeypot (spam prevention for forms)
  - ✅ Sitemap (SEO sitemap generation)
  - ✅ Analytics (Google Analytics integration, needs credentials)
  - ✅ Newsletter (Mailchimp integration, needs credentials)
  - ✅ Uptime Monitor (URL monitoring, needs setup)
  - ✅ Failed Job Monitor (automatic notifications)
  - ✅ Image Optimizer (automatic image optimization)
  - ✅ Query Builder (API filtering)
  - ✅ Searchable (multi-model search)
  - ✅ Sluggable (automatic slug generation)
  - ✅ Eloquent Sortable (drag-and-drop ordering)
  - ✅ Menu Builder (programmatic menu creation)

### Tested & Verified ✅
- ✅ **Complete Multi-Tenant System**: **21 comprehensive tests, 69 assertions**

**Company Management Tests** (7 tests, 22 assertions):
  - ✅ Tenant CRUD operations
  - ✅ Automatic database creation
  - ✅ Domain management
  - ✅ Database cleanup on deletion

**Multi-Tenant Isolation Tests** (7 tests, 29 assertions):
  - ✅ Super Admin can create companies
  - ✅ Roles isolated per tenant
  - ✅ Permissions isolated per tenant
  - ✅ Activity logs isolated per tenant
  - ✅ Super Admin can aggregate all tenant data
  - ✅ All Spatie tables exist in tenant databases
  - ✅ Complete workflow verification

**Advanced Isolation Tests** (7 tests, 18 assertions):
  - ✅ **User management isolation** (Company A users ≠ Company B users)
  - ✅ **User role scoping** (Roles are tenant-specific)
  - ✅ **Tags isolation** (Tags completely separated)
  - ✅ **Model statuses isolation** (Statuses per tenant)
  - ✅ **Super Admin separate system** (Central vs tenant databases)
  - ✅ **Permission cache scoping** (Cache per tenant)
  - ✅ **Complete Spatie packages isolation** (All packages verified)

**Activity Log Tests** (6 tests, 23 assertions):
  - ✅ SuperAdmin CRUD logging in central database
  - ✅ Tenant CRUD logging (handles Stancl logging as "updated")
  - ✅ User CRUD logging in tenant databases
  - ✅ Category CRUD logging in tenant databases
  - ✅ Activity log isolation per tenant (no cross-tenant leakage)
  - ✅ Central vs tenant log separation

### Recent Updates ✅

**Activity Logging System** (October 21, 2025):
- ✅ Comprehensive activity logging for ALL models (SuperAdmin, Tenant, User, Category)
- ✅ UUID-compatible migrations (nullableUuidMorphs for Tenant model)
- ✅ Multi-tenant isolation verified (6 tests, 23 assertions)
- ✅ Activity Log UI with advanced filtering (log type, event, model, search)
- ✅ Pagination, color-coded badges, and detailed view
- ✅ English and Arabic translations
- ✅ Access at `/activity-logs` in Super Admin panel

**System Health Monitoring** (October 21, 2025):
- ✅ Configured Spatie Health package with 5 core checks
- ✅ Database, Cache, Queue, Disk Space, Debug Mode monitoring
- ✅ Health dashboard at `/health` endpoint
- ✅ Automatic health checks stored in central database
- ✅ Menu item in MenuInner Horizontal navigation

**Complete Spatie Ecosystem** (October 21, 2025):
- ✅ All 19 Spatie packages documented
- ✅ Usage examples for each package
- ✅ Published all necessary configs
- ✅ Packages requiring external credentials identified
- ✅ Ready-to-use trait-based packages (Sluggable, Sortable, Searchable)

### In Progress
- 🔄 Language Management Interface (Settings page to add/edit languages)
- 🔄 Tenant-specific features and pages
- 🔄 User management per tenant
- 🔄 Additional super admin modules

---

## Build & Development

### Build Command
```bash
npm run build
```

### Key Dependencies
- `jspdf` + `jspdf-autotable` - PDF generation
- `xlsx` - Excel export
- `arabic-reshaper` - Arabic text processing for PDFs
- `@tanstack/react-table` - Table management
- `react-intl` - Internationalization

### File Locations
- **Routes**: `routes/` directory
- **Controllers**: `app/Http/Controllers/`
- **React Pages**: `resources/js/pages/`
- **Components**: `resources/js/components/`
- **Metronic**: `resources/js/_metronic/`
- **Translations**: `resources/js/_metronic/i18n/messages/`
- **Utils**: `resources/js/utils/`
- **Fonts**: `resources/js/fonts/`

---

## Testing Multi-Tenant Isolation

### Test Files

**Company Management Tests** (`tests/Feature/SuperAdmin/CompanyManagementTest.php`):
- Basic company CRUD operations
- Tenant database creation
- Domain management
- Database cleanup

**Multi-Tenant Isolation Tests** (`tests/Feature/SuperAdmin/MultiTenantIsolationTest.php`):
- **CRITICAL** - Comprehensive isolation verification
- Super Admin capabilities
- Tenant-to-tenant isolation
- Cross-tenant data access prevention

### Running Tests

```bash
# Run all company management tests
php artisan test tests/Feature/SuperAdmin/CompanyManagementTest.php

# Run all multi-tenant isolation tests
php artisan test tests/Feature/SuperAdmin/MultiTenantIsolationTest.php

# Run specific test
php artisan test --filter=test_tenant_b_cannot_see_tenant_a_roles
```

### What Tests Verify

#### 1. Super Admin Capabilities ✅
**Test**: `test_super_admin_can_create_company_with_activity_log`

**Verifies**:
- Super Admin can create companies
- Tenant database is created automatically (format: `sql_alnisf_group_{uuid}`)
- Central database records company information

**Expected Result**: Company created, database exists

---

#### 2. Tenant Role Creation ✅
**Test**: `test_tenant_a_can_create_role_with_activity_log`

**Verifies**:
- Tenant can create roles in their own database
- Tenant can create permissions
- Activity logs are created per action
- Roles and permissions are stored in tenant database

**Expected Result**: Role and permission exist in tenant's database

---

#### 3. **CRITICAL** - Tenant Isolation ✅
**Test**: `test_tenant_b_cannot_see_tenant_a_roles`

**Verifies**:
- Company A's roles do NOT appear in Company B
- Company A's permissions do NOT appear in Company B
- Company A's activity logs do NOT appear in Company B
- Each tenant has completely separate data
- No data leakage between tenants

**Expected Result**:
- Company B CANNOT see Company A's "Super Manager A" role
- Company B CANNOT see Company A's "delete users" permission
- Complete database isolation

---

#### 4. Activity Log Isolation ✅
**Test**: `test_activity_logs_are_isolated_per_tenant`

**Verifies**:
- Activity logs in Tenant A are NOT visible in Tenant B
- Each tenant maintains independent activity history
- Activity log tables are isolated per tenant database

**Expected Result**:
- Tenant A creates 5 activities
- Tenant B has 0 of Tenant A's activities
- Tenant B can create its own 3 activities

---

#### 5. Super Admin Data Aggregation ✅
**Test**: `test_super_admin_can_aggregate_data_from_all_tenants`

**Verifies**:
- Super Admin can query multiple tenant databases
- Super Admin can aggregate activity logs from all tenants
- Super Admin has visibility into all company data

**Expected Result**: Super Admin can collect activity logs from Company A and Company B

---

#### 6. Spatie Tables Verification ✅
**Test**: `test_tenant_databases_have_all_spatie_tables`

**Verifies**:
- Each tenant database has all required Spatie package tables:
  - `users`, `roles`, `permissions`
  - `model_has_roles`, `model_has_permissions`, `role_has_permissions`
  - `activity_log`
  - `media`
  - `tags`, `taggables`
  - `statuses`

**Expected Result**: All 11 Spatie tables exist in every tenant database

---

#### 7. Complete Multi-Tenant Workflow ✅
**Test**: `test_complete_multi_tenant_workflow`

**Verifies**:
- End-to-end workflow from company creation to role isolation
- Super Admin creates Company A
- Company A creates custom roles and permissions
- Super Admin creates Company B
- Company B creates different roles and permissions
- **Isolation Verification**:
  - Company A has "Company Admin" and "Department Manager"
  - Company A does NOT have "Company B Supervisor"
  - Company B has "Company B Supervisor"
  - Company B does NOT have "Company Admin" or "Department Manager"

**Expected Result**: Complete workflow succeeds with perfect isolation

---

### Advanced Isolation Tests

**File**: `tests/Feature/SuperAdmin/AdvancedIsolationTest.php`

These tests verify advanced multi-tenant scenarios that go beyond basic isolation:

#### 8. User Management Isolation ✅
**Test**: `test_users_are_isolated_between_tenants`

**Verifies**:
- Users created in Tenant A do NOT appear in Tenant B
- Each tenant maintains its own user table
- No user overlap or data leakage
- Email addresses can be reused across tenants

**Example**:
- Tenant A: `alice@companya.com`, `bob@companya.com`
- Tenant B: `charlie@companyb.com`
- Tenant B CANNOT see Alice or Bob

**Expected Result**: Complete user isolation ✅

---

#### 9. User Role Scoping ✅
**Test**: `test_user_roles_are_tenant_scoped`

**Verifies**:
- User with "Admin" role in Tenant A does NOT have "Admin" in Tenant B
- Role assignments are completely tenant-scoped
- User IDs can be reused across tenants with different permissions

**Expected Result**: Roles are tenant-specific ✅

---

#### 10. Tags Isolation ✅
**Test**: `test_tags_are_isolated_between_tenants`

**Verifies**:
- Tags in Tenant A: "Featured A", "Urgent A", "Premium A"
- Tags in Tenant B: "Important B"
- Tenant B CANNOT see Tenant A's tags
- Each tenant has independent tag system

**Expected Result**: Complete tag isolation ✅

---

#### 11. Model Statuses Isolation ✅
**Test**: `test_model_statuses_are_isolated_between_tenants`

**Verifies**:
- Model statuses in Tenant A do NOT appear in Tenant B
- Each tenant can define their own status workflows
- Status history is completely isolated

**Expected Result**: Complete status isolation ✅

---

#### 12. Super Admin Separate System ✅
**Test**: `test_super_admin_has_separate_role_system`

**Verifies**:
- Super Admin operates in central database
- Tenants operate in their own databases
- No conflict between central and tenant permission systems

**Expected Result**: Separate contexts verified ✅

---

#### 13. Permission Cache Scoping ✅
**Test**: `test_permission_cache_is_scoped_per_tenant`

**Verifies**:
- Permission cache is scoped per tenant
- Tenant A's cached permissions do NOT appear in Tenant B
- No cache pollution between tenants
- Each tenant has isolated cache namespace

**Expected Result**: Cache is tenant-scoped ✅

---

#### 14. Complete Spatie Packages Isolation ✅
**Test**: `test_complete_spatie_packages_isolation`

**Verifies ALL Spatie packages in one comprehensive test**:
- ✅ Users isolation
- ✅ Roles & Permissions isolation
- ✅ Activity Logs isolation
- ✅ Tags isolation
- ✅ Model Statuses isolation
- ✅ Media Library structure

**Expected Result**: All packages completely isolated ✅

---

### Complete Test Results Summary

```
🎉 ALL TESTS PASSING!

✅ 21 tests PASSED
✅ 69 assertions PASSED
⏱️ Duration: ~71 seconds

Test Suites:
1. CompanyManagementTest        - 7 tests,  22 assertions ✅
2. MultiTenantIsolationTest     - 7 tests,  29 assertions ✅
3. AdvancedIsolationTest        - 7 tests,  18 assertions ✅

Tests:
  ✓ tenant can be created in central database
  ✓ domain can be created for tenant
  ✓ tenant database is created automatically
  ✓ tenant database has migrations run
  ✓ complete company creation flow
  ✓ duplicate subdomain is prevented
  ✓ tenant deletion cleans up database

  ✓ super admin can create company with activity log
  ✓ tenant a can create role with activity log
  ✓ tenant b cannot see tenant a roles (CRITICAL)
  ✓ activity logs are isolated per tenant
  ✓ super admin can aggregate data from all tenants
  ✓ tenant databases have all spatie tables
  ✓ complete multi tenant workflow

  ✓ users are isolated between tenants (CRITICAL)
  ✓ user roles are tenant scoped (CRITICAL)
  ✓ tags are isolated between tenants
  ✓ model statuses are isolated between tenants
  ✓ super admin has separate role system
  ✓ permission cache is scoped per tenant
  ✓ complete spatie packages isolation
```

### Key Findings

1. **Perfect Multi-Tenant Isolation**: No data leakage between tenants ✅
   - Users, roles, permissions, tags, statuses - all completely isolated
   - Each tenant has independent database
   - Zero cross-tenant contamination

2. **Automatic Database Creation**: Works flawlessly ✅
   - Format: `sql_alnisf_group_{uuid}`
   - All migrations run automatically
   - 14 tables created per tenant

3. **All Spatie Packages Configured & Tested**: ✅
   - ✅ Laravel-Permission (roles & permissions)
   - ✅ Laravel-Activitylog (activity tracking)
   - ✅ Laravel-Tags (tagging system)
   - ✅ Laravel-ModelStatus (status management)
   - ✅ Laravel-MediaLibrary (media files)
   - ✅ Laravel-Translatable (multi-language)

4. **Super Admin Capabilities**: ✅
   - Can create/manage all companies
   - Can aggregate data from all tenants
   - Has visibility into all tenant databases
   - Operates in central database context

5. **User Model Features**: ✅
   - `HasRoles` - Tenant-scoped roles
   - `HasStatuses` - Status tracking per user
   - `TwoFactorAuthenticatable` - 2FA support
   - Complete isolation per tenant

6. **Cache Isolation**: ✅
   - Permission cache scoped per tenant
   - No cache pollution between tenants
   - Each tenant has separate cache namespace

7. **Default Roles Seeded**: Each tenant starts with 4-5 default roles
8. **Complete Workflow Verified**: From company creation to complex multi-tenant operations ✅

---

**Last Updated**: 2025-10-21

## Key Updates in This Version

### October 21, 2025

**Dynamic Language System**:
- ✅ Implemented **fully dynamic, database-driven language system**
- ✅ Created `LanguageTabsInput` component for reusable translatable fields
- ✅ Made Company name and address fields translatable with language tabs
- ✅ Updated `config/translatable.php` to use dynamic locales from database
- ✅ Added backward compatibility for legacy string data in edit forms
- ✅ Shared languages globally via `HandleInertiaRequests` middleware

**Spatie Packages Multi-Tenancy**:
- ✅ Configured all Spatie packages for multi-tenant isolation:
  - Activity logs (per-tenant database)
  - Permissions & roles (per-tenant with scoped cache)
  - Media library (tenant-specific storage)
  - Tags (per-tenant isolation)
  - Model status (per-tenant isolation)
  - Translatable (dynamic locales)

**Comprehensive Testing** (21 tests, 69 assertions):
- ✅ **Company Management Tests** (7 tests, 22 assertions)
  - Tenant CRUD, database creation, domain management, cleanup
- ✅ **Multi-Tenant Isolation Tests** (7 tests, 29 assertions)
  - Roles, permissions, activity logs isolation
  - Super Admin aggregation, complete workflow
- ✅ **Advanced Isolation Tests** (7 tests, 18 assertions)
  - User isolation, role scoping, tags, statuses
  - Cache isolation, complete Spatie packages verification
- ✅ **All tests passing** - Perfect isolation confirmed
- ✅ **Zero data leakage** between tenants verified
- ✅ **Production ready** - Full confidence in multi-tenancy

**Model Updates**:
- ✅ Added `HasStatuses` trait to User model
- ✅ User model now supports: Roles, Statuses, 2FA, complete tenant isolation

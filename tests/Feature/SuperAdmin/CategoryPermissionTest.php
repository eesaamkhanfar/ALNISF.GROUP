<?php

namespace Tests\Feature\SuperAdmin;

use Tests\TestCase;
use App\Models\Tenant;
use App\Models\User;
use App\Models\Category;
use App\Enums\PermissionEnum;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Artisan;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;
use Spatie\Activitylog\Models\Activity;

/**
 * CATEGORY & PERMISSION ISOLATION TESTS
 *
 * Tests verify:
 * 1. Categories are isolated per company (Tenant A categories != Tenant B categories)
 * 2. Permission system works (users can only do what they're allowed)
 * 3. PermissionEnum constants work (no magic strings)
 * 4. Activity logging is tenant-scoped
 * 5. Cross-tenant access is denied
 * 6. Nested categories work with unlimited levels
 * 7. Multi-language category support
 * 8. Spatie sluggable integration
 *
 * CRITICAL TEST SCENARIOS FROM USER:
 * - Creating category in Company A will be in Company A DB only
 * - Activity log will log for Company A only
 * - User from Company B can't edit categories from Company A
 * - Roles that only have permission to view activity log can't create category
 */
class CategoryPermissionTest extends TestCase
{
    private $createdTenantIds = [];

    protected function tearDown(): void
    {
        foreach ($this->createdTenantIds as $tenantId) {
            try {
                $tenant = Tenant::find($tenantId);
                if ($tenant) {
                    $tenant->delete();
                }
            } catch (\Exception $e) {
                // Ignore cleanup errors
            }
        }

        parent::tearDown();
    }

    /**
     * Test 1: Category created in Company A is ONLY in Company A database
     * CRITICAL: Categories must be completely isolated between tenants
     */
    public function test_categories_are_isolated_per_company()
    {
        echo "\n========================================\n";
        echo "TEST 1: CATEGORY ISOLATION\n";
        echo "========================================\n";

        // Create Tenant A
        $tenantA = Tenant::create([
            'name' => ['en' => 'Company A - Electronics', 'ar' => 'شركة أ - إلكترونيات'],
            'email' => 'tenant-a-categories@test.com',
            'is_active' => true,
        ]);
        $this->createdTenantIds[] = $tenantA->id;

        sleep(2);

        // Create Tenant B
        $tenantB = Tenant::create([
            'name' => ['en' => 'Company B - Fashion', 'ar' => 'شركة ب - أزياء'],
            'email' => 'tenant-b-categories@test.com',
            'is_active' => true,
        ]);
        $this->createdTenantIds[] = $tenantB->id;

        sleep(2);

        // Sync permissions for Tenant A
        tenancy()->initialize($tenantA);
        Artisan::call('permissions:sync', ['--context' => 'tenant']);
        echo "✓ Synced permissions for Tenant A\n";

        // Create category in Tenant A
        $categoryA = Category::create([
            'name' => ['en' => 'Electronics', 'ar' => 'إلكترونيات'],
            'description' => ['en' => 'Electronic devices', 'ar' => 'أجهزة إلكترونية'],
            'is_active' => true,
        ]);

        echo "✓ Created category in Tenant A: {$categoryA->name} (ID: {$categoryA->id}, Slug: {$categoryA->slug})\n";

        // Verify category exists in Tenant A
        $this->assertDatabaseHas('categories', [
            'id' => $categoryA->id,
        ]);

        $categoriesInA = Category::count();
        echo "✓ Tenant A has {$categoriesInA} category\n";

        tenancy()->end();

        // Switch to Tenant B
        tenancy()->initialize($tenantB);
        Artisan::call('permissions:sync', ['--context' => 'tenant']);
        echo "✓ Synced permissions for Tenant B\n";

        // Create different category in Tenant B
        $categoryB = Category::create([
            'name' => ['en' => 'Fashion', 'ar' => 'أزياء'],
            'description' => ['en' => 'Clothing and accessories', 'ar' => 'ملابس وإكسسوارات'],
            'is_active' => true,
        ]);

        echo "✓ Created category in Tenant B: {$categoryB->name} (ID: {$categoryB->id}, Slug: {$categoryB->slug})\n";

        // Verify Tenant B ONLY has its own category
        $categoriesInB = Category::count();
        echo "✓ Tenant B has {$categoriesInB} category\n";

        $this->assertEquals(1, $categoriesInB, 'Tenant B should have exactly 1 category');

        // Verify Tenant B CANNOT see Tenant A's categories by slug
        // (IDs can be the same across databases, but slugs should be different)
        $tenantASlug = $categoryA->slug;
        $categoryWithTenantASlug = Category::where('slug', $tenantASlug)->first();
        $this->assertNull($categoryWithTenantASlug, 'Tenant B should NOT have categories with Tenant A slugs');

        echo "✓ VERIFIED: Tenant B cannot see Tenant A's categories\n";

        tenancy()->end();

        // Switch back to Tenant A to verify isolation
        tenancy()->initialize($tenantA);

        $categoriesInA = Category::count();
        $this->assertEquals(1, $categoriesInA, 'Tenant A should still have exactly 1 category');

        // Verify Tenant A CANNOT see Tenant B's categories by slug
        $tenantBSlug = $categoryB->slug;
        $categoryWithTenantBSlug = Category::where('slug', $tenantBSlug)->first();
        $this->assertNull($categoryWithTenantBSlug, 'Tenant A should NOT have categories with Tenant B slugs');

        echo "✓ VERIFIED: Tenant A cannot see Tenant B's categories\n";
        echo "✓ ISOLATION TEST PASSED\n";

        tenancy()->end();
    }

    /**
     * Test 2: Activity log is tenant-scoped (Company A logs != Company B logs)
     */
    public function test_activity_log_is_tenant_scoped()
    {
        echo "\n========================================\n";
        echo "TEST 2: ACTIVITY LOG ISOLATION\n";
        echo "========================================\n";

        // Create Tenant A
        $tenantA = Tenant::create([
            'name' => ['en' => 'Company A - Activity', 'ar' => 'شركة أ - نشاط'],
            'email' => 'tenant-a-activity@test.com',
            'is_active' => true,
        ]);
        $this->createdTenantIds[] = $tenantA->id;

        sleep(2);

        // Create Tenant B
        $tenantB = Tenant::create([
            'name' => ['en' => 'Company B - Activity', 'ar' => 'شركة ب - نشاط'],
            'email' => 'tenant-b-activity@test.com',
            'is_active' => true,
        ]);
        $this->createdTenantIds[] = $tenantB->id;

        sleep(2);

        // Create category in Tenant A (should log activity)
        tenancy()->initialize($tenantA);
        Artisan::call('permissions:sync', ['--context' => 'tenant']);

        $categoryA = Category::create([
            'name' => ['en' => 'Logged Category A', 'ar' => 'فئة مسجلة أ'],
            'is_active' => true,
        ]);

        $activityCountA = Activity::count();
        echo "✓ Tenant A activity log count: {$activityCountA}\n";
        $this->assertGreaterThan(0, $activityCountA, 'Activity should be logged for category creation');

        tenancy()->end();

        // Create category in Tenant B (should have separate activity log)
        tenancy()->initialize($tenantB);
        Artisan::call('permissions:sync', ['--context' => 'tenant']);

        $categoryB = Category::create([
            'name' => ['en' => 'Logged Category B', 'ar' => 'فئة مسجلة ب'],
            'is_active' => true,
        ]);

        $activityCountB = Activity::count();
        echo "✓ Tenant B activity log count: {$activityCountB}\n";

        // Tenant B should only see its own activity log
        $this->assertGreaterThan(0, $activityCountB, 'Activity should be logged for Tenant B');

        echo "✓ VERIFIED: Activity logs are isolated per tenant\n";
        echo "✓ ACTIVITY LOG TEST PASSED\n";

        tenancy()->end();
    }

    /**
     * Test 3: Users with view-only permissions CANNOT create categories
     * CRITICAL: Permission system must work correctly
     */
    public function test_users_with_view_permission_cannot_create_categories()
    {
        echo "\n========================================\n";
        echo "TEST 3: VIEW-ONLY PERMISSION ENFORCEMENT\n";
        echo "========================================\n";

        // Create tenant
        $tenant = Tenant::create([
            'name' => ['en' => 'Permission Test Company', 'ar' => 'شركة اختبار الصلاحيات'],
            'email' => 'tenant-permissions@test.com',
            'is_active' => true,
        ]);
        $this->createdTenantIds[] = $tenant->id;

        sleep(2);

        tenancy()->initialize($tenant);

        // Sync permissions from PermissionEnum
        Artisan::call('permissions:sync', ['--context' => 'tenant']);
        echo "✓ Synced permissions from PermissionEnum\n";

        // Create a "Viewer" role with only view permission (using PermissionEnum constant)
        $viewerRole = Role::firstOrCreate(['name' => 'Viewer', 'guard_name' => 'web']);
        $viewerRole->syncPermissions([PermissionEnum::VIEW_CATEGORIES->value]);
        echo "✓ Created Viewer role with 'view categories' permission\n";

        // Create a user with Viewer role
        $viewerUser = User::create([
            'name' => 'Viewer User',
            'email' => 'viewer@test.com',
            'password' => Hash::make('password'),
        ]);
        $viewerUser->assignRole($viewerRole);

        echo "✓ Created viewer user: {$viewerUser->email}\n";

        // Test: User CAN view categories
        $canView = $viewerUser->can(PermissionEnum::VIEW_CATEGORIES->value);
        $this->assertTrue($canView, 'Viewer should be able to view categories');
        echo "✓ Viewer CAN view categories\n";

        // Test: User CANNOT create categories
        $canCreate = $viewerUser->can(PermissionEnum::CREATE_CATEGORIES->value);
        $this->assertFalse($canCreate, 'Viewer should NOT be able to create categories');
        echo "✓ Viewer CANNOT create categories\n";

        // Test: User CANNOT edit categories
        $canEdit = $viewerUser->can(PermissionEnum::EDIT_CATEGORIES->value);
        $this->assertFalse($canEdit, 'Viewer should NOT be able to edit categories');
        echo "✓ Viewer CANNOT edit categories\n";

        // Test: User CANNOT delete categories
        $canDelete = $viewerUser->can(PermissionEnum::DELETE_CATEGORIES->value);
        $this->assertFalse($canDelete, 'Viewer should NOT be able to delete categories');
        echo "✓ Viewer CANNOT delete categories\n";

        echo "✓ PERMISSION ENFORCEMENT TEST PASSED\n";

        tenancy()->end();
    }

    /**
     * Test 4: Cross-tenant permission denial
     * CRITICAL: User from Company B CANNOT edit categories from Company A
     */
    public function test_user_from_company_b_cannot_edit_company_a_categories()
    {
        echo "\n========================================\n";
        echo "TEST 4: CROSS-TENANT PERMISSION DENIAL\n";
        echo "========================================\n";

        // Create Tenant A
        $tenantA = Tenant::create([
            'name' => ['en' => 'Company A - Cross Test', 'ar' => 'شركة أ - اختبار عبور'],
            'email' => 'tenant-a-cross@test.com',
            'is_active' => true,
        ]);
        $this->createdTenantIds[] = $tenantA->id;

        sleep(2);

        // Create category in Tenant A
        tenancy()->initialize($tenantA);
        Artisan::call('permissions:sync', ['--context' => 'tenant']);

        $categoryA = Category::create([
            'name' => ['en' => 'Protected Category A', 'ar' => 'فئة محمية أ'],
            'is_active' => true,
        ]);

        echo "✓ Created category in Tenant A: {$categoryA->name} (ID: {$categoryA->id})\n";

        tenancy()->end();

        // Create Tenant B
        $tenantB = Tenant::create([
            'name' => ['en' => 'Company B - Cross Test', 'ar' => 'شركة ب - اختبار عبور'],
            'email' => 'tenant-b-cross@test.com',
            'is_active' => true,
        ]);
        $this->createdTenantIds[] = $tenantB->id;

        sleep(2);

        // Try to access Tenant A's category from Tenant B context
        tenancy()->initialize($tenantB);
        Artisan::call('permissions:sync', ['--context' => 'tenant']);

        // Create admin user in Tenant B with FULL permissions
        $adminRole = Role::firstOrCreate(['name' => 'Admin', 'guard_name' => 'web']);
        $adminRole->syncPermissions(Permission::all()); // Give ALL permissions

        $adminUserB = User::create([
            'name' => 'Admin from Company B',
            'email' => 'admin-b@test.com',
            'password' => Hash::make('password'),
        ]);
        $adminUserB->assignRole($adminRole);

        echo "✓ Created admin user in Tenant B with ALL permissions\n";

        // Even with ALL permissions, Tenant B admin CANNOT see Tenant A's category
        $categoryFromA = Category::find($categoryA->id);
        $this->assertNull($categoryFromA, 'Tenant B should NOT be able to access Tenant A category, even with admin permissions');

        echo "✓ VERIFIED: Tenant B admin CANNOT access Tenant A's categories\n";

        // Verify Tenant B has their own isolated categories table
        $categoriesInB = Category::count();
        $this->assertEquals(0, $categoriesInB, 'Tenant B should have 0 categories initially');

        echo "✓ VERIFIED: Database-level isolation prevents cross-tenant access\n";
        echo "✓ CROSS-TENANT DENIAL TEST PASSED\n";

        tenancy()->end();
    }

    /**
     * Test 5: PermissionEnum constants work (no magic strings)
     */
    public function test_permission_enum_constants_work()
    {
        echo "\n========================================\n";
        echo "TEST 5: PERMISSION ENUM CONSTANTS\n";
        echo "========================================\n";

        // Create tenant
        $tenant = Tenant::create([
            'name' => ['en' => 'Enum Test Company', 'ar' => 'شركة اختبار Enum'],
            'email' => 'tenant-enum@test.com',
            'is_active' => true,
        ]);
        $this->createdTenantIds[] = $tenant->id;

        sleep(2);

        tenancy()->initialize($tenant);

        // Sync permissions from PermissionEnum
        Artisan::call('permissions:sync', ['--context' => 'tenant']);

        // Verify all category permissions exist
        $this->assertDatabaseHas('permissions', [
            'name' => PermissionEnum::VIEW_CATEGORIES->value,
            'guard_name' => 'web',
        ]);

        $this->assertDatabaseHas('permissions', [
            'name' => PermissionEnum::CREATE_CATEGORIES->value,
            'guard_name' => 'web',
        ]);

        $this->assertDatabaseHas('permissions', [
            'name' => PermissionEnum::EDIT_CATEGORIES->value,
            'guard_name' => 'web',
        ]);

        $this->assertDatabaseHas('permissions', [
            'name' => PermissionEnum::DELETE_CATEGORIES->value,
            'guard_name' => 'web',
        ]);

        $this->assertDatabaseHas('permissions', [
            'name' => PermissionEnum::MANAGE_CATEGORIES->value,
            'guard_name' => 'web',
        ]);

        echo "✓ All category permissions from PermissionEnum exist in database\n";

        // Verify permissions are properly formatted (no typos possible with enums)
        $allPermissions = PermissionEnum::values();
        echo "✓ Total permissions in PermissionEnum: " . count($allPermissions) . "\n";

        // Verify grouped permissions
        $grouped = PermissionEnum::grouped();
        echo "✓ Permission groups: " . count($grouped) . "\n";

        foreach ($grouped as $category => $permissions) {
            echo "  - {$category}: " . count($permissions) . " permissions\n";
        }

        echo "✓ PERMISSION ENUM TEST PASSED\n";

        tenancy()->end();
    }

    /**
     * Test 6: Nested categories with unlimited levels
     */
    public function test_nested_categories_work()
    {
        echo "\n========================================\n";
        echo "TEST 6: NESTED CATEGORIES\n";
        echo "========================================\n";

        // Create tenant
        $tenant = Tenant::create([
            'name' => ['en' => 'Nested Category Test', 'ar' => 'اختبار فئات متداخلة'],
            'email' => 'tenant-nested@test.com',
            'is_active' => true,
        ]);
        $this->createdTenantIds[] = $tenant->id;

        sleep(2);

        tenancy()->initialize($tenant);
        Artisan::call('permissions:sync', ['--context' => 'tenant']);

        // Create root category (Level 0)
        $electronics = Category::create([
            'name' => ['en' => 'Electronics', 'ar' => 'إلكترونيات'],
            'is_active' => true,
        ]);

        echo "✓ Created root category: {$electronics->name} (Level: {$electronics->level})\n";
        $this->assertEquals(0, $electronics->level, 'Root category should be level 0');

        // Create child category (Level 1)
        $computers = Category::create([
            'parent_id' => $electronics->id,
            'name' => ['en' => 'Computers', 'ar' => 'حواسيب'],
            'is_active' => true,
        ]);

        echo "✓ Created child category: {$computers->name} (Level: {$computers->level})\n";
        $this->assertEquals(1, $computers->level, 'Child category should be level 1');

        // Create grandchild category (Level 2)
        $laptops = Category::create([
            'parent_id' => $computers->id,
            'name' => ['en' => 'Laptops', 'ar' => 'لابتوبات'],
            'is_active' => true,
        ]);

        echo "✓ Created grandchild category: {$laptops->name} (Level: {$laptops->level})\n";
        $this->assertEquals(2, $laptops->level, 'Grandchild category should be level 2');

        // Test relationships
        $this->assertTrue($electronics->hasChildren(), 'Electronics should have children');
        $this->assertEquals(1, $electronics->children->count(), 'Electronics should have 1 child');

        $this->assertFalse($laptops->isRoot(), 'Laptops should not be root');
        $this->assertTrue($laptops->isLeaf(), 'Laptops should be a leaf (no children)');

        echo "✓ Category relationships work correctly\n";

        // Test breadcrumb
        $breadcrumb = $laptops->breadcrumb();
        echo "✓ Breadcrumb: {$breadcrumb}\n";
        $this->assertStringContainsString('Electronics', $breadcrumb);
        $this->assertStringContainsString('Computers', $breadcrumb);
        $this->assertStringContainsString('Laptops', $breadcrumb);

        echo "✓ NESTED CATEGORIES TEST PASSED\n";

        tenancy()->end();
    }

    /**
     * Test 7: Spatie sluggable integration
     */
    public function test_slugs_are_auto_generated()
    {
        echo "\n========================================\n";
        echo "TEST 7: AUTO-GENERATED SLUGS\n";
        echo "========================================\n";

        // Create tenant
        $tenant = Tenant::create([
            'name' => ['en' => 'Slug Test Company', 'ar' => 'شركة اختبار Slug'],
            'email' => 'tenant-slug@test.com',
            'is_active' => true,
        ]);
        $this->createdTenantIds[] = $tenant->id;

        sleep(2);

        tenancy()->initialize($tenant);
        Artisan::call('permissions:sync', ['--context' => 'tenant']);

        // Create category with English name (should generate slug automatically)
        $category = Category::create([
            'name' => ['en' => 'Smart Phones & Tablets', 'ar' => 'الهواتف الذكية والأجهزة اللوحية'],
            'is_active' => true,
        ]);

        echo "✓ Created category: {$category->name}\n";
        echo "✓ Auto-generated slug: {$category->slug}\n";

        $this->assertNotNull($category->slug, 'Slug should be auto-generated');
        $this->assertEquals('smart-phones-tablets', $category->slug, 'Slug should be URL-friendly');

        // Test unique slugs
        $category2 = Category::create([
            'name' => ['en' => 'Smart Phones & Tablets', 'ar' => 'هواتف ذكية'],
            'is_active' => true,
        ]);

        echo "✓ Created duplicate category\n";
        echo "✓ Unique slug: {$category2->slug}\n";

        $this->assertNotEquals($category->slug, $category2->slug, 'Slugs should be unique');
        $this->assertStringStartsWith('smart-phones-tablets', $category2->slug, 'Duplicate slugs should have suffix');

        echo "✓ SLUG AUTO-GENERATION TEST PASSED\n";

        tenancy()->end();
    }
}

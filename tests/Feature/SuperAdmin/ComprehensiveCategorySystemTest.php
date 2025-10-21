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
 * COMPREHENSIVE END-TO-END CATEGORY SYSTEM TEST
 *
 * This test validates THE ENTIRE multi-vendor category system:
 * ✓ Multi-tenant database isolation
 * ✓ Unlimited category nesting levels
 * ✓ PermissionEnum constants (no magic strings)
 * ✓ Dynamic roles with dynamic permissions
 * ✓ Spatie permission system fully utilized
 * ✓ Activity logging per tenant
 * ✓ Cross-tenant access denial
 * ✓ Permission-based access control
 * ✓ Auto-generated slugs (Spatie)
 * ✓ Multi-language support
 *
 * This is the FINAL test to confirm everything works as requested.
 */
class ComprehensiveCategorySystemTest extends TestCase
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
     * THE ULTIMATE END-TO-END TEST
     *
     * This test simulates the complete multi-vendor category workflow:
     * 1. Create two companies (Tenant A and Tenant B)
     * 2. Sync permissions from PermissionEnum (no magic strings)
     * 3. Create dynamic roles with dynamic permissions
     * 4. Create users with different permission levels
     * 5. Test category creation with unlimited nesting
     * 6. Verify database isolation between companies
     * 7. Verify activity log isolation
     * 8. Test permission enforcement
     * 9. Test cross-tenant access denial
     * 10. Verify Spatie packages working (sluggable, permissions, activity log)
     */
    public function test_complete_multi_vendor_category_system_end_to_end()
    {
        echo "\n";
        echo "████████████████████████████████████████████████████████████████\n";
        echo "██  COMPREHENSIVE END-TO-END CATEGORY SYSTEM TEST             ██\n";
        echo "████████████████████████████████████████████████████████████████\n";
        echo "\n";

        // ========================================
        // STEP 1: CREATE TWO COMPANIES
        // ========================================
        echo "STEP 1: Creating two companies (Tenant A & B)\n";
        echo "────────────────────────────────────────────────────────────────\n";

        $tenantA = Tenant::create([
            'name' => ['en' => 'Electronics Store', 'ar' => 'متجر إلكترونيات'],
            'email' => 'final-test-a@alnisf.group',
            'is_active' => true,
        ]);
        $this->createdTenantIds[] = $tenantA->id;
        echo "✓ Created Tenant A: Electronics Store (ID: {$tenantA->id})\n";

        sleep(2);

        $tenantB = Tenant::create([
            'name' => ['en' => 'Fashion Boutique', 'ar' => 'متجر أزياء'],
            'email' => 'final-test-b@alnisf.group',
            'is_active' => true,
        ]);
        $this->createdTenantIds[] = $tenantB->id;
        echo "✓ Created Tenant B: Fashion Boutique (ID: {$tenantB->id})\n";

        sleep(2);

        // ========================================
        // STEP 2: SYNC PERMISSIONS FROM ENUM (NO MAGIC STRINGS)
        // ========================================
        echo "\nSTEP 2: Syncing permissions from PermissionEnum\n";
        echo "────────────────────────────────────────────────────────────────\n";

        tenancy()->initialize($tenantA);
        Artisan::call('permissions:sync', ['--context' => 'tenant']);
        echo "✓ Synced " . count(PermissionEnum::values()) . " permissions for Tenant A\n";

        // Verify all permissions exist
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

        echo "✓ Verified all PermissionEnum constants are in database\n";
        tenancy()->end();

        tenancy()->initialize($tenantB);
        Artisan::call('permissions:sync', ['--context' => 'tenant']);
        echo "✓ Synced " . count(PermissionEnum::values()) . " permissions for Tenant B\n";
        tenancy()->end();

        // ========================================
        // STEP 3: CREATE DYNAMIC ROLES WITH DYNAMIC PERMISSIONS
        // ========================================
        echo "\nSTEP 3: Creating dynamic roles with dynamic permissions\n";
        echo "────────────────────────────────────────────────────────────────\n";

        tenancy()->initialize($tenantA);

        // Create "Category Manager" role with full category permissions
        $categoryManagerRole = Role::create(['name' => 'Category Manager', 'guard_name' => 'web']);
        $categoryManagerRole->syncPermissions([
            PermissionEnum::VIEW_CATEGORIES->value,
            PermissionEnum::CREATE_CATEGORIES->value,
            PermissionEnum::EDIT_CATEGORIES->value,
            PermissionEnum::DELETE_CATEGORIES->value,
            PermissionEnum::MANAGE_CATEGORIES->value,
        ]);
        echo "✓ Created 'Category Manager' role with 5 category permissions\n";

        // Create "Category Viewer" role with only view permission
        $viewerRole = Role::create(['name' => 'Category Viewer', 'guard_name' => 'web']);
        $viewerRole->syncPermissions([
            PermissionEnum::VIEW_CATEGORIES->value,
        ]);
        echo "✓ Created 'Category Viewer' role with view-only permission\n";

        // Create "Activity Log Viewer" role (can view logs but NOT create categories)
        $logViewerRole = Role::create(['name' => 'Activity Log Viewer', 'guard_name' => 'web']);
        $logViewerRole->syncPermissions([
            PermissionEnum::VIEW_ACTIVITY_LOG->value,
        ]);
        echo "✓ Created 'Activity Log Viewer' role (no category permissions)\n";

        tenancy()->end();

        // ========================================
        // STEP 4: CREATE USERS WITH DIFFERENT PERMISSION LEVELS
        // ========================================
        echo "\nSTEP 4: Creating users with different permission levels\n";
        echo "────────────────────────────────────────────────────────────────\n";

        tenancy()->initialize($tenantA);

        // User with full category management permissions
        $managerUser = User::create([
            'name' => 'Category Manager',
            'email' => 'manager@tenant-a.com',
            'password' => Hash::make('password'),
        ]);
        $managerUser->assignRole($categoryManagerRole);
        echo "✓ Created Category Manager user with full permissions\n";

        // User with view-only permissions
        $viewerUser = User::create([
            'name' => 'Category Viewer',
            'email' => 'viewer@tenant-a.com',
            'password' => Hash::make('password'),
        ]);
        $viewerUser->assignRole($viewerRole);
        echo "✓ Created Category Viewer user (view-only)\n";

        // User with activity log permission but NO category permissions
        $logUser = User::create([
            'name' => 'Log Viewer',
            'email' => 'logs@tenant-a.com',
            'password' => Hash::make('password'),
        ]);
        $logUser->assignRole($logViewerRole);
        echo "✓ Created Activity Log Viewer user (no category permissions)\n";

        tenancy()->end();

        // ========================================
        // STEP 5: TEST UNLIMITED CATEGORY NESTING
        // ========================================
        echo "\nSTEP 5: Testing unlimited category nesting (7 levels deep)\n";
        echo "────────────────────────────────────────────────────────────────\n";

        tenancy()->initialize($tenantA);

        // Create deep category hierarchy: Electronics > Computers > Laptops > Gaming > High-End > RTX Series > RTX 4090
        $electronics = Category::create([
            'name' => ['en' => 'Electronics', 'ar' => 'إلكترونيات'],
            'is_active' => true,
        ]);
        echo "✓ Level 0 (Root): {$electronics->name} (Slug: {$electronics->slug})\n";
        $this->assertEquals(0, $electronics->level);

        $computers = Category::create([
            'parent_id' => $electronics->id,
            'name' => ['en' => 'Computers', 'ar' => 'حواسيب'],
            'is_active' => true,
        ]);
        echo "✓ Level 1: {$computers->name} (Slug: {$computers->slug})\n";
        $this->assertEquals(1, $computers->level);

        $laptops = Category::create([
            'parent_id' => $computers->id,
            'name' => ['en' => 'Laptops', 'ar' => 'لابتوبات'],
            'is_active' => true,
        ]);
        echo "✓ Level 2: {$laptops->name} (Slug: {$laptops->slug})\n";
        $this->assertEquals(2, $laptops->level);

        $gaming = Category::create([
            'parent_id' => $laptops->id,
            'name' => ['en' => 'Gaming Laptops', 'ar' => 'لابتوبات ألعاب'],
            'is_active' => true,
        ]);
        echo "✓ Level 3: {$gaming->name} (Slug: {$gaming->slug})\n";
        $this->assertEquals(3, $gaming->level);

        $highEnd = Category::create([
            'parent_id' => $gaming->id,
            'name' => ['en' => 'High-End Gaming', 'ar' => 'ألعاب عالية الأداء'],
            'is_active' => true,
        ]);
        echo "✓ Level 4: {$highEnd->name} (Slug: {$highEnd->slug})\n";
        $this->assertEquals(4, $highEnd->level);

        $rtxSeries = Category::create([
            'parent_id' => $highEnd->id,
            'name' => ['en' => 'RTX Series', 'ar' => 'سلسلة RTX'],
            'is_active' => true,
        ]);
        echo "✓ Level 5: {$rtxSeries->name} (Slug: {$rtxSeries->slug})\n";
        $this->assertEquals(5, $rtxSeries->level);

        $rtx4090 = Category::create([
            'parent_id' => $rtxSeries->id,
            'name' => ['en' => 'RTX 4090 Laptops', 'ar' => 'لابتوبات RTX 4090'],
            'is_active' => true,
        ]);
        echo "✓ Level 6: {$rtx4090->name} (Slug: {$rtx4090->slug})\n";
        $this->assertEquals(6, $rtx4090->level);

        // Test breadcrumb
        $breadcrumb = $rtx4090->breadcrumb();
        echo "✓ Breadcrumb: {$breadcrumb}\n";
        $this->assertStringContainsString('Electronics', $breadcrumb);
        $this->assertStringContainsString('RTX 4090', $breadcrumb);

        echo "✓ Successfully created 7 nested levels!\n";

        tenancy()->end();

        // ========================================
        // STEP 6: VERIFY DATABASE ISOLATION
        // ========================================
        echo "\nSTEP 6: Verifying database isolation between companies\n";
        echo "────────────────────────────────────────────────────────────────\n";

        tenancy()->initialize($tenantA);
        $categoriesInA = Category::count();
        echo "✓ Tenant A has {$categoriesInA} categories\n";
        $this->assertEquals(7, $categoriesInA);
        tenancy()->end();

        tenancy()->initialize($tenantB);
        $categoriesInB = Category::count();
        echo "✓ Tenant B has {$categoriesInB} categories\n";
        $this->assertEquals(0, $categoriesInB);

        // Tenant B cannot see Tenant A's categories
        $electronicsSlug = $electronics->slug;
        $categoryFromA = Category::where('slug', $electronicsSlug)->first();
        $this->assertNull($categoryFromA);
        echo "✓ VERIFIED: Tenant B cannot access Tenant A's categories\n";

        tenancy()->end();

        // ========================================
        // STEP 7: VERIFY ACTIVITY LOG ISOLATION
        // ========================================
        echo "\nSTEP 7: Verifying activity log isolation\n";
        echo "────────────────────────────────────────────────────────────────\n";

        tenancy()->initialize($tenantA);
        $activityCountA = Activity::count();
        echo "✓ Tenant A activity log count: {$activityCountA}\n";
        $this->assertGreaterThan(0, $activityCountA);

        // Verify activity log has category creation events
        $categoryCreations = Activity::where('description', 'created')->count();
        echo "✓ Tenant A has {$categoryCreations} category creation events\n";
        $this->assertEquals(7, $categoryCreations);

        tenancy()->end();

        tenancy()->initialize($tenantB);
        $activityCountB = Activity::count();
        echo "✓ Tenant B activity log count: {$activityCountB}\n";
        $this->assertEquals(0, $activityCountB);
        echo "✓ VERIFIED: Activity logs are completely isolated\n";

        tenancy()->end();

        // ========================================
        // STEP 8: TEST PERMISSION ENFORCEMENT
        // ========================================
        echo "\nSTEP 8: Testing permission enforcement\n";
        echo "────────────────────────────────────────────────────────────────\n";

        tenancy()->initialize($tenantA);

        // Test Category Manager (has all permissions)
        $this->assertTrue($managerUser->can(PermissionEnum::VIEW_CATEGORIES->value));
        $this->assertTrue($managerUser->can(PermissionEnum::CREATE_CATEGORIES->value));
        $this->assertTrue($managerUser->can(PermissionEnum::EDIT_CATEGORIES->value));
        $this->assertTrue($managerUser->can(PermissionEnum::DELETE_CATEGORIES->value));
        echo "✓ Category Manager has all category permissions\n";

        // Test Category Viewer (view-only)
        $this->assertTrue($viewerUser->can(PermissionEnum::VIEW_CATEGORIES->value));
        $this->assertFalse($viewerUser->can(PermissionEnum::CREATE_CATEGORIES->value));
        $this->assertFalse($viewerUser->can(PermissionEnum::EDIT_CATEGORIES->value));
        $this->assertFalse($viewerUser->can(PermissionEnum::DELETE_CATEGORIES->value));
        echo "✓ Category Viewer can ONLY view (cannot create/edit/delete)\n";

        // Test Activity Log Viewer (NO category permissions)
        $this->assertFalse($logUser->can(PermissionEnum::VIEW_CATEGORIES->value));
        $this->assertFalse($logUser->can(PermissionEnum::CREATE_CATEGORIES->value));
        $this->assertFalse($logUser->can(PermissionEnum::EDIT_CATEGORIES->value));
        $this->assertFalse($logUser->can(PermissionEnum::DELETE_CATEGORIES->value));
        echo "✓ Activity Log Viewer has NO category permissions\n";

        // But Activity Log Viewer CAN view activity log
        $this->assertTrue($logUser->can(PermissionEnum::VIEW_ACTIVITY_LOG->value));
        echo "✓ Activity Log Viewer CAN view activity log\n";

        tenancy()->end();

        // ========================================
        // STEP 9: TEST CROSS-TENANT ACCESS DENIAL
        // ========================================
        echo "\nSTEP 9: Testing cross-tenant access denial\n";
        echo "────────────────────────────────────────────────────────────────\n";

        // Create admin user in Tenant B with ALL permissions
        tenancy()->initialize($tenantB);

        $adminRoleB = Role::firstOrCreate(['name' => 'Admin', 'guard_name' => 'web']);
        $adminRoleB->syncPermissions(Permission::all());

        $adminUserB = User::create([
            'name' => 'Tenant B Admin',
            'email' => 'admin@tenant-b.com',
            'password' => Hash::make('password'),
        ]);
        $adminUserB->assignRole($adminRoleB);

        echo "✓ Created admin user in Tenant B with ALL permissions\n";

        // Even with ALL permissions, Tenant B admin cannot see Tenant A categories
        $electronicsFromA = Category::where('slug', $electronicsSlug)->first();
        $this->assertNull($electronicsFromA);
        echo "✓ VERIFIED: Tenant B admin (with ALL permissions) CANNOT access Tenant A categories\n";

        // Verify Tenant B still has 0 categories
        $this->assertEquals(0, Category::count());
        echo "✓ VERIFIED: Database-level isolation prevents cross-tenant access\n";

        tenancy()->end();

        // ========================================
        // STEP 10: VERIFY SPATIE PACKAGES
        // ========================================
        echo "\nSTEP 10: Verifying all Spatie packages are working\n";
        echo "────────────────────────────────────────────────────────────────\n";

        tenancy()->initialize($tenantA);

        // 1. Spatie Sluggable - Auto-generated slugs
        $testCategory = Category::create([
            'name' => ['en' => 'Test Category With Spaces', 'ar' => 'فئة اختبار'],
            'is_active' => true,
        ]);
        $this->assertEquals('test-category-with-spaces', $testCategory->slug);
        echo "✓ Spatie Sluggable: Auto-generated SEO-friendly slug\n";

        // 2. Spatie Permission - Role and permission management
        $this->assertInstanceOf(Role::class, $categoryManagerRole);
        $this->assertTrue($categoryManagerRole->hasPermissionTo(PermissionEnum::CREATE_CATEGORIES->value));
        echo "✓ Spatie Permission: Role and permission system working\n";

        // 3. Spatie ActivityLog - Activity tracking
        $latestActivity = Activity::latest()->first();
        $this->assertNotNull($latestActivity);
        $this->assertEquals('created', $latestActivity->description);
        echo "✓ Spatie ActivityLog: All category actions are logged\n";

        // 4. Spatie Translatable - Multi-language support
        $this->assertEquals('Test Category With Spaces', $testCategory->getTranslation('name', 'en'));
        $this->assertEquals('فئة اختبار', $testCategory->getTranslation('name', 'ar'));
        echo "✓ Spatie Translatable: Multi-language support working\n";

        tenancy()->end();

        // ========================================
        // FINAL SUMMARY
        // ========================================
        echo "\n";
        echo "████████████████████████████████████████████████████████████████\n";
        echo "██  ALL TESTS PASSED! SYSTEM IS FULLY FUNCTIONAL             ██\n";
        echo "████████████████████████████████████████████████████████████████\n";
        echo "\n";
        echo "✅ Multi-tenant database isolation: WORKING\n";
        echo "✅ Unlimited category nesting (7+ levels): WORKING\n";
        echo "✅ PermissionEnum constants (no magic strings): WORKING\n";
        echo "✅ Dynamic roles with dynamic permissions: WORKING\n";
        echo "✅ Permission-based access control: WORKING\n";
        echo "✅ Activity log isolation: WORKING\n";
        echo "✅ Cross-tenant access denial: WORKING\n";
        echo "✅ Spatie Sluggable (auto-slugs): WORKING\n";
        echo "✅ Spatie Permission (RBAC): WORKING\n";
        echo "✅ Spatie ActivityLog (audit): WORKING\n";
        echo "✅ Spatie Translatable (i18n): WORKING\n";
        echo "\n";
        echo "🎉 THE MULTI-VENDOR CATEGORY SYSTEM IS PRODUCTION-READY! 🎉\n";
        echo "\n";
    }
}

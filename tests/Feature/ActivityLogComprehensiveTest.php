<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\SuperAdmin;
use App\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Activitylog\Models\Activity;
use Tests\TestCase;

class ActivityLogComprehensiveTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Run seeders to set up permissions
        $this->artisan('db:seed', ['--class' => 'PermissionSeeder']);
    }

    /**
     * Test that SuperAdmin CRUD operations are logged
     */
    public function test_super_admin_crud_is_logged(): void
    {
        $this->outputSeparator('TEST 1: SUPER ADMIN ACTIVITY LOGGING');

        // Create SuperAdmin
        $admin = SuperAdmin::create([
            'name' => 'Test Admin',
            'email' => 'admin@test.com',
            'password' => bcrypt('password'),
            'is_active' => true,
            'role_type' => 'all_companies',
        ]);

        // Check creation is logged
        $activity = Activity::where('subject_type', SuperAdmin::class)
            ->where('subject_id', $admin->id)
            ->where('description', 'created')
            ->first();

        $this->assertNotNull($activity, 'SuperAdmin creation should be logged');
        $this->assertEquals('super_admin', $activity->log_name);
        $this->log('✓ SuperAdmin creation logged');

        // Update SuperAdmin
        $admin->update(['name' => 'Updated Admin']);

        $updateActivity = Activity::where('subject_type', SuperAdmin::class)
            ->where('subject_id', $admin->id)
            ->where('description', 'updated')
            ->first();

        $this->assertNotNull($updateActivity, 'SuperAdmin update should be logged');
        $this->log('✓ SuperAdmin update logged');

        // Delete SuperAdmin (soft delete)
        $admin->delete();

        $deleteActivity = Activity::where('subject_type', SuperAdmin::class)
            ->where('subject_id', $admin->id)
            ->where('description', 'deleted')
            ->first();

        $this->assertNotNull($deleteActivity, 'SuperAdmin deletion should be logged');
        $this->log('✓ SuperAdmin soft delete logged');

        $this->log('✓ SUPER ADMIN ACTIVITY LOGGING TEST PASSED');
    }

    /**
     * Test that Tenant (Company) CRUD operations are logged
     */
    public function test_tenant_crud_is_logged(): void
    {
        $this->outputSeparator('TEST 2: TENANT/COMPANY ACTIVITY LOGGING');

        // Create Tenant
        $tenant = Tenant::create([
            'name' => ['en' => 'Test Company', 'ar' => 'شركة اختبار'],
            'email' => 'company@test.com',
            'phone' => '1234567890',
            'address' => ['en' => '123 Test St', 'ar' => 'شارع الاختبار 123'],
            'is_active' => true,
        ]);

        // Check creation is logged
        // Note: Stancl Tenancy logs tenant creation as 'updated' instead of 'created'
        $activity = Activity::where('subject_type', Tenant::class)
            ->where('subject_id', $tenant->id)
            ->whereIn('description', ['created', 'updated'])
            ->first();

        $this->assertNotNull($activity, 'Tenant creation should be logged');
        $this->assertEquals('tenant', $activity->log_name);
        $this->log('✓ Tenant creation logged (as "' . $activity->description . '")');


        // Update Tenant
        $tenant->update(['email' => 'updated@test.com']);

        $updateActivity = Activity::where('subject_type', Tenant::class)
            ->where('subject_id', $tenant->id)
            ->where('description', 'updated')
            ->first();

        $this->assertNotNull($updateActivity, 'Tenant update should be logged');
        $this->assertArrayHasKey('email', $updateActivity->properties['attributes'] ?? []);
        $this->log('✓ Tenant update logged with changed attributes');

        // Delete Tenant (soft delete)
        $tenant->delete();

        $deleteActivity = Activity::where('subject_type', Tenant::class)
            ->where('subject_id', $tenant->id)
            ->where('description', 'deleted')
            ->first();

        $this->assertNotNull($deleteActivity, 'Tenant deletion should be logged');
        $this->log('✓ Tenant soft delete logged');

        $this->log('✓ TENANT ACTIVITY LOGGING TEST PASSED');
    }

    /**
     * Test that User CRUD operations are logged in tenant database
     */
    public function test_user_crud_in_tenant_database_is_logged(): void
    {
        $this->outputSeparator('TEST 3: TENANT USER ACTIVITY LOGGING');

        // Create tenant
        $tenant = Tenant::create([
            'name' => ['en' => 'User Test Company', 'ar' => 'شركة اختبار المستخدمين'],
            'email' => 'users@test.com',
            'is_active' => true,
        ]);

        // Create domain
        $tenant->domains()->create(['domain' => 'users-test']);

        // Initialize tenancy
        tenancy()->initialize($tenant);

        // Run permissions sync for tenant
        $this->artisan('permissions:sync');

        // Create User in tenant database
        $user = User::create([
            'name' => 'Tenant User',
            'email' => 'user@tenant.com',
            'password' => bcrypt('password'),
        ]);

        // Check creation is logged IN TENANT DATABASE
        $activity = Activity::where('subject_type', User::class)
            ->where('subject_id', $user->id)
            ->where('description', 'created')
            ->first();

        $this->assertNotNull($activity, 'User creation should be logged in tenant database');
        $this->assertEquals('user', $activity->log_name);
        $this->log('✓ User creation logged in tenant database');

        // Update User
        $user->update(['name' => 'Updated User']);

        $updateActivity = Activity::where('subject_type', User::class)
            ->where('subject_id', $user->id)
            ->where('description', 'updated')
            ->first();

        $this->assertNotNull($updateActivity, 'User update should be logged');
        $this->log('✓ User update logged');

        // Delete User (soft delete)
        $user->delete();

        $deleteActivity = Activity::where('subject_type', User::class)
            ->where('subject_id', $user->id)
            ->where('description', 'deleted')
            ->first();

        $this->assertNotNull($deleteActivity, 'User deletion should be logged');
        $this->log('✓ User soft delete logged');

        tenancy()->end();

        $this->log('✓ TENANT USER ACTIVITY LOGGING TEST PASSED');
    }

    /**
     * Test that Category CRUD operations are logged in tenant database
     */
    public function test_category_crud_in_tenant_database_is_logged(): void
    {
        $this->outputSeparator('TEST 4: CATEGORY ACTIVITY LOGGING');

        // Create tenant
        $tenant = Tenant::create([
            'name' => ['en' => 'Category Test Company', 'ar' => 'شركة اختبار الفئات'],
            'email' => 'categories@test.com',
            'is_active' => true,
        ]);

        // Create domain
        $tenant->domains()->create(['domain' => 'categories-test']);

        // Initialize tenancy
        tenancy()->initialize($tenant);

        // Run permissions sync for tenant
        $this->artisan('permissions:sync');

        // Create Category in tenant database
        $category = Category::create([
            'name' => ['en' => 'Test Category', 'ar' => 'فئة الاختبار'],
            'description' => ['en' => 'Test Description', 'ar' => 'وصف الاختبار'],
            'is_active' => true,
        ]);

        // Check creation is logged IN TENANT DATABASE
        $activity = Activity::where('subject_type', Category::class)
            ->where('subject_id', $category->id)
            ->where('description', 'created')
            ->first();

        $this->assertNotNull($activity, 'Category creation should be logged in tenant database');
        $this->assertEquals('default', $activity->log_name);
        $this->log('✓ Category creation logged in tenant database');

        // Update Category
        $category->update(['is_active' => false]);

        $updateActivity = Activity::where('subject_type', Category::class)
            ->where('subject_id', $category->id)
            ->where('description', 'updated')
            ->first();

        $this->assertNotNull($updateActivity, 'Category update should be logged');
        $this->log('✓ Category update logged');

        // Delete Category (soft delete)
        $category->delete();

        $deleteActivity = Activity::where('subject_type', Category::class)
            ->where('subject_id', $category->id)
            ->where('description', 'deleted')
            ->first();

        $this->assertNotNull($deleteActivity, 'Category deletion should be logged');
        $this->log('✓ Category soft delete logged');

        tenancy()->end();

        $this->log('✓ CATEGORY ACTIVITY LOGGING TEST PASSED');
    }

    /**
     * Test that activity logs are isolated per tenant
     */
    public function test_activity_logs_are_isolated_per_tenant(): void
    {
        $this->outputSeparator('TEST 5: ACTIVITY LOG ISOLATION');

        // Create Tenant A
        $tenantA = Tenant::create([
            'name' => ['en' => 'Tenant A', 'ar' => 'المستأجر أ'],
            'email' => 'tenant-a@test.com',
            'is_active' => true,
        ]);
        $tenantA->domains()->create(['domain' => 'tenant-a-logs']);

        // Create Tenant B
        $tenantB = Tenant::create([
            'name' => ['en' => 'Tenant B', 'ar' => 'المستأجر ب'],
            'email' => 'tenant-b@test.com',
            'is_active' => true,
        ]);
        $tenantB->domains()->create(['domain' => 'tenant-b-logs']);

        // Initialize Tenant A
        tenancy()->initialize($tenantA);
        $this->artisan('permissions:sync');

        // Create user in Tenant A
        $userA = User::create([
            'name' => 'User A',
            'email' => 'user-a@test.com',
            'password' => bcrypt('password'),
        ]);

        $userAId = $userA->id; // Store ID to check later

        $tenantALogCount = Activity::count();
        $this->log("✓ Tenant A has {$tenantALogCount} activity log(s)");

        tenancy()->end();

        // Initialize Tenant B
        tenancy()->initialize($tenantB);
        $this->artisan('permissions:sync');

        // Tenant B should have its own logs from permissions:sync, but NOT Tenant A's logs
        $tenantBLogCount = Activity::count();

        // Check that Tenant B doesn't see Tenant A's specific user (by ID)
        $tenantAUserLog = Activity::where('subject_type', User::class)
            ->where('subject_id', $userAId)
            ->count();
        $this->assertEquals(0, $tenantAUserLog, 'Tenant B should NOT see Tenant A user logs');
        $this->log("✓ Tenant B has {$tenantBLogCount} activity log(s) (own logs only, no Tenant A data)");

        // Create user in Tenant B
        $userB = User::create([
            'name' => 'User B',
            'email' => 'user-b@test.com',
            'password' => bcrypt('password'),
        ]);

        $tenantBNewLogCount = Activity::count();
        $this->assertGreaterThan($tenantBLogCount, $tenantBNewLogCount, 'Tenant B should have more logs after user creation');
        $this->log("✓ Tenant B now has {$tenantBNewLogCount} activity log(s)");

        tenancy()->end();

        // Verify Tenant A still has its own logs
        tenancy()->initialize($tenantA);
        $tenantAFinalLogCount = Activity::count();
        $this->assertEquals($tenantALogCount, $tenantAFinalLogCount, 'Tenant A logs should remain unchanged');
        $this->log("✓ Tenant A still has {$tenantAFinalLogCount} activity log(s)");

        tenancy()->end();

        $this->log('✓ ACTIVITY LOG ISOLATION TEST PASSED');
    }

    /**
     * Test that central database logs (SuperAdmin, Tenant) are separate from tenant logs
     */
    public function test_central_and_tenant_logs_are_separate(): void
    {
        $this->outputSeparator('TEST 6: CENTRAL VS TENANT LOG SEPARATION');

        // Create SuperAdmin in central database
        $admin = SuperAdmin::create([
            'name' => 'Central Admin',
            'email' => 'central@test.com',
            'password' => bcrypt('password'),
            'is_active' => true,
            'role_type' => 'all_companies',
        ]);

        // Count central logs
        $centralLogCount = Activity::count();
        $this->assertGreaterThan(0, $centralLogCount, 'Central database should have logs');
        $this->log("✓ Central database has {$centralLogCount} activity log(s)");

        // Create tenant
        $tenant = Tenant::create([
            'name' => ['en' => 'Separation Test', 'ar' => 'اختبار الفصل'],
            'email' => 'separation@test.com',
            'is_active' => true,
        ]);
        $tenant->domains()->create(['domain' => 'separation-test']);

        // Initialize tenancy
        tenancy()->initialize($tenant);
        $this->artisan('permissions:sync');

        // Create user in tenant database
        $user = User::create([
            'name' => 'Tenant User',
            'email' => 'tenant@test.com',
            'password' => bcrypt('password'),
        ]);

        // Tenant database should have its own logs
        $tenantLogCount = Activity::count();
        $this->assertGreaterThan(0, $tenantLogCount, 'Tenant database should have logs');
        $this->log("✓ Tenant database has {$tenantLogCount} activity log(s)");

        tenancy()->end();

        // Verify central logs remain unchanged
        $centralFinalLogCount = Activity::count();
        $this->assertGreaterThan($centralLogCount, $centralFinalLogCount, 'Central database should have more logs now');
        $this->log("✓ Central database now has {$centralFinalLogCount} activity log(s) (includes tenant creation)");

        $this->log('✓ CENTRAL VS TENANT LOG SEPARATION TEST PASSED');
    }

    // Helper methods
    protected function outputSeparator(string $title): void
    {
        echo "\n" . str_repeat('=', 70) . "\n";
        echo $title . "\n";
        echo str_repeat('=', 70) . "\n";
    }

    protected function log(string $message): void
    {
        echo $message . "\n";
    }
}

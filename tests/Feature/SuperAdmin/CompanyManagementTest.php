<?php

namespace Tests\Feature\SuperAdmin;

use Tests\TestCase;
use App\Models\Tenant;
use App\Models\SuperAdmin;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

/**
 * CRITICAL: These tests DO NOT use RefreshDatabase or DatabaseTransactions
 * to preserve tenant databases for verification.
 *
 * Tests verify actual database creation and domain resolution.
 */
class CompanyManagementTest extends TestCase
{
    private $createdTenantIds = [];

    /**
     * Clean up test tenants after tests complete
     */
    protected function tearDown(): void
    {
        // Clean up any test tenants created during tests
        foreach ($this->createdTenantIds as $tenantId) {
            try {
                $tenant = Tenant::find($tenantId);
                if ($tenant) {
                    $tenant->delete(); // Will trigger database deletion automatically
                }
            } catch (\Exception $e) {
                // Ignore errors during cleanup
            }
        }

        parent::tearDown();
    }

    /**
     * Test: Tenant model can be created with translatable fields
     */
    public function test_tenant_can_be_created_in_central_database()
    {
        $tenant = Tenant::create([
            'name' => ['en' => 'Test Company', 'ar' => 'شركة الاختبار'],
            'email' => 'test@example.com',
            'phone' => '+1234567890',
            'address' => ['en' => '123 Test St', 'ar' => '123 شارع الاختبار'],
            'is_active' => true,
        ]);

        $this->createdTenantIds[] = $tenant->id;

        $this->assertDatabaseHas('tenants', [
            'id' => $tenant->id,
            'email' => 'test@example.com',
        ]);

        $this->assertNotNull($tenant->id);
        $this->assertTrue($tenant->is_active);

        // Verify translatable fields
        $this->assertEquals('Test Company', $tenant->getTranslation('name', 'en'));
        $this->assertEquals('شركة الاختبار', $tenant->getTranslation('name', 'ar'));
        $this->assertEquals('123 Test St', $tenant->getTranslation('address', 'en'));
    }

    /**
     * Test: Domain can be created for tenant
     */
    public function test_domain_can_be_created_for_tenant()
    {
        $tenant = Tenant::create([
            'name' => ['en' => 'Domain Test Company', 'ar' => 'شركة اختبار النطاق'],
            'email' => 'domain@example.com',
            'is_active' => true,
        ]);

        $this->createdTenantIds[] = $tenant->id;

        $domain = $tenant->domains()->create([
            'domain' => 'testcompany',
        ]);

        $this->assertDatabaseHas('domains', [
            'domain' => 'testcompany',
            'tenant_id' => $tenant->id,
        ]);

        $this->assertEquals('testcompany', $domain->domain);
        $this->assertEquals($tenant->id, $domain->tenant_id);
    }

    /**
     * Test: Tenant database is created automatically
     * This is the CRITICAL test - verifies actual database creation
     */
    public function test_tenant_database_is_created_automatically()
    {
        // Create tenant with translatable fields
        $tenant = Tenant::create([
            'name' => ['en' => 'Database Test Company', 'ar' => 'شركة اختبار قاعدة البيانات'],
            'email' => 'dbtest@example.com',
            'is_active' => true,
        ]);

        $this->createdTenantIds[] = $tenant->id;

        // Expected database name format: sql_alnisf_group_{uuid}
        $expectedDbName = 'sql_alnisf_group_' . $tenant->id;

        // Wait a moment for database creation event to process
        sleep(1);

        // Check if database exists by trying to select from it
        try {
            // List all databases
            $databases = DB::select('SHOW DATABASES');
            $databaseNames = array_map(function($db) {
                return $db->Database;
            }, $databases);

            // Assert tenant database was created
            $this->assertContains(
                $expectedDbName,
                $databaseNames,
                "Tenant database '{$expectedDbName}' was not created automatically"
            );

            echo "\n✅ SUCCESS: Tenant database '{$expectedDbName}' was created!\n";

        } catch (\Exception $e) {
            $this->fail("Failed to verify tenant database creation: " . $e->getMessage());
        }
    }

    /**
     * Test: Tenant database has correct tables (migrations ran)
     */
    public function test_tenant_database_has_migrations_run()
    {
        $tenant = Tenant::create([
            'name' => ['en' => 'Migration Test Company', 'ar' => 'شركة اختبار الترحيلات'],
            'email' => 'migrations@example.com',
            'is_active' => true,
        ]);

        $this->createdTenantIds[] = $tenant->id;

        $dbName = 'sql_alnisf_group_' . $tenant->id;

        // Wait for migrations to complete
        sleep(2);

        try {
            // Switch to tenant database connection
            $tenantConnection = "tenant_{$tenant->id}";

            // Configure tenant connection dynamically
            config([
                "database.connections.{$tenantConnection}" => [
                    'driver' => 'mysql',
                    'host' => env('DB_HOST', '127.0.0.1'),
                    'port' => env('DB_PORT', '3306'),
                    'database' => $dbName,
                    'username' => env('DB_USERNAME', 'forge'),
                    'password' => env('DB_PASSWORD', ''),
                    'charset' => 'utf8mb4',
                    'collation' => 'utf8mb4_unicode_ci',
                    'prefix' => '',
                    'strict' => true,
                ]
            ]);

            // Check if common tables exist (users, migrations, etc.)
            $tables = DB::connection($tenantConnection)
                ->select('SHOW TABLES');

            $this->assertNotEmpty($tables, "Tenant database has no tables - migrations may not have run");

            echo "\n✅ SUCCESS: Tenant database has " . count($tables) . " tables (migrations ran successfully)\n";

        } catch (\Exception $e) {
            $this->fail("Failed to verify tenant migrations: " . $e->getMessage());
        }
    }

    /**
     * Test: Complete company creation flow (like the controller does)
     */
    public function test_complete_company_creation_flow()
    {
        $companyData = [
            'name' => ['en' => 'Complete Flow Test Company', 'ar' => 'شركة اختبار التدفق الكامل'],
            'email' => 'complete@example.com',
            'phone' => '+1234567890',
            'address' => ['en' => '456 Complete St', 'ar' => '456 شارع الكامل'],
            'subdomain' => 'completetest',
        ];

        // Create tenant (simulating controller action)
        $tenant = Tenant::create([
            'name' => $companyData['name'],
            'email' => $companyData['email'],
            'phone' => $companyData['phone'],
            'address' => $companyData['address'],
            'is_active' => true,
        ]);

        $this->createdTenantIds[] = $tenant->id;

        // Create subdomain
        $domain = $tenant->domains()->create([
            'domain' => $companyData['subdomain'],
        ]);

        // Verify tenant in central DB
        $this->assertDatabaseHas('tenants', [
            'id' => $tenant->id,
            'email' => $companyData['email'],
        ]);

        // Verify translatable fields separately
        $tenant->refresh();
        $this->assertEquals('Complete Flow Test Company', $tenant->getTranslation('name', 'en'));
        $this->assertEquals('شركة اختبار التدفق الكامل', $tenant->getTranslation('name', 'ar'));
        $this->assertEquals('456 Complete St', $tenant->getTranslation('address', 'en'));
        $this->assertEquals('456 شارع الكامل', $tenant->getTranslation('address', 'ar'));

        // Verify domain in central DB
        $this->assertDatabaseHas('domains', [
            'domain' => $companyData['subdomain'],
            'tenant_id' => $tenant->id,
        ]);

        // Verify database creation
        $expectedDbName = 'sql_alnisf_group_' . $tenant->id;
        sleep(1);

        $databases = DB::select('SHOW DATABASES');
        $databaseNames = array_map(fn($db) => $db->Database, $databases);

        $this->assertContains($expectedDbName, $databaseNames);

        echo "\n✅ SUCCESS: Complete company creation flow works!\n";
        echo "   - Tenant: {$tenant->name} (ID: {$tenant->id})\n";
        echo "   - Domain: {$domain->domain}.alnisf.group\n";
        echo "   - Database: {$expectedDbName}\n";
        echo "   - URL: https://{$domain->domain}.alnisf.group\n";

        return [
            'tenant' => $tenant,
            'domain' => $domain,
            'database' => $expectedDbName,
        ];
    }

    /**
     * Test: Domain validation prevents duplicates
     */
    public function test_duplicate_subdomain_is_prevented()
    {
        $subdomain = 'uniquetest';

        // Create first tenant with subdomain
        $tenant1 = Tenant::create([
            'name' => ['en' => 'First Company', 'ar' => 'الشركة الأولى'],
            'email' => 'first@example.com',
            'is_active' => true,
        ]);
        $tenant1->domains()->create(['domain' => $subdomain]);

        $this->createdTenantIds[] = $tenant1->id;

        // Try to create second tenant with same subdomain
        $tenant2 = Tenant::create([
            'name' => ['en' => 'Second Company', 'ar' => 'الشركة الثانية'],
            'email' => 'second@example.com',
            'is_active' => true,
        ]);

        $this->createdTenantIds[] = $tenant2->id;

        // This should fail due to domain uniqueness validation (Stancl package handles this)
        $this->expectException(\Stancl\Tenancy\Exceptions\DomainOccupiedByOtherTenantException::class);

        $tenant2->domains()->create(['domain' => $subdomain]);
    }

    /**
     * Test: Tenant can be deleted (and database cleanup happens)
     */
    public function test_tenant_deletion_cleans_up_database()
    {
        $tenant = Tenant::create([
            'name' => ['en' => 'Delete Test Company', 'ar' => 'شركة اختبار الحذف'],
            'email' => 'delete@example.com',
            'is_active' => true,
        ]);

        $dbName = 'sql_alnisf_group_' . $tenant->id;

        sleep(1); // Wait for DB creation

        // Verify database exists
        $databases = DB::select('SHOW DATABASES');
        $databaseNames = array_map(fn($db) => $db->Database, $databases);
        $this->assertContains($dbName, $databaseNames);

        // Delete tenant
        $tenantId = $tenant->id;
        $tenant->delete();

        sleep(1); // Wait for DB deletion

        // Verify tenant is deleted from central DB
        $this->assertDatabaseMissing('tenants', ['id' => $tenantId]);

        // Verify database is deleted
        $databases = DB::select('SHOW DATABASES');
        $databaseNames = array_map(fn($db) => $db->Database, $databases);
        $this->assertNotContains($dbName, $databaseNames);

        echo "\n✅ SUCCESS: Tenant deletion cleaned up database '{$dbName}'\n";
    }
}

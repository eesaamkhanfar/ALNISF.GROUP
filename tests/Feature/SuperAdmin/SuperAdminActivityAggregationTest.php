<?php

namespace Tests\Feature\SuperAdmin;

use Tests\TestCase;
use App\Models\Tenant;
use App\Models\SuperAdmin;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Activitylog\Models\Activity;
use Illuminate\Support\Facades\DB;

class SuperAdminActivityAggregationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        // Only seed permissions for central database, not tenants
        $this->artisan('permissions:sync');
    }

    /**
     * Test that SuperAdmin has its own activity logs in central database
     * and can aggregate logs from all tenant companies
     */
    public function test_super_admin_can_aggregate_activity_logs_from_all_companies(): void
    {
        $this->log("=============================================================");
        $this->log("TEST: SUPER ADMIN ACTIVITY LOG AGGREGATION");
        $this->log("=============================================================");

        // ============================================
        // STEP 1: SuperAdmin creates activity in central database
        // ============================================
        $this->log("\n[STEP 1] Creating SuperAdmin and logging activity in CENTRAL database...");

        $superAdmin = SuperAdmin::create([
            'name' => 'Super Admin',
            'email' => 'super@alnisf.group',
            'password' => bcrypt('password'),
        ]);

        // Check central database activity log
        $centralLogs = Activity::on('mysql')->count();
        $this->log("✓ Central database has {$centralLogs} activity log(s)");
        $this->assertGreaterThan(0, $centralLogs, 'SuperAdmin creation should be logged in central database');

        // ============================================
        // STEP 2: Create Company A with activity logs
        // ============================================
        $this->log("\n[STEP 2] Creating Company A and logging activities...");

        $tenantA = Tenant::create([
            'id' => 'company-a-' . uniqid(),
            'name' => ['en' => 'Company A'],
        ]);
        $tenantA->domains()->create(['domain' => 'company-a.alnisf.group']);

        // Switch to Tenant A and create activities
        tenancy()->initialize($tenantA);

        // Sync permissions for this tenant
        $this->artisan('permissions:sync');

        $userA1 = User::create([
            'name' => 'User A1',
            'email' => 'usera1@companya.com',
            'password' => bcrypt('password'),
        ]);

        $userA2 = User::create([
            'name' => 'User A2',
            'email' => 'usera2@companya.com',
            'password' => bcrypt('password'),
        ]);

        $tenantALogs = Activity::count();
        $this->log("✓ Company A has {$tenantALogs} activity log(s) in its tenant database");
        $this->assertEquals(2, $tenantALogs, 'Company A should have 2 user creation logs');

        tenancy()->end();

        // ============================================
        // STEP 3: Create Company B with activity logs
        // ============================================
        $this->log("\n[STEP 3] Creating Company B and logging activities...");

        $tenantB = Tenant::create([
            'id' => 'company-b-' . uniqid(),
            'name' => ['en' => 'Company B'],
        ]);
        $tenantB->domains()->create(['domain' => 'company-b.alnisf.group']);

        // Switch to Tenant B and create activities
        tenancy()->initialize($tenantB);

        // Sync permissions for this tenant
        $this->artisan('permissions:sync');

        $userB1 = User::create([
            'name' => 'User B1',
            'email' => 'userb1@companyb.com',
            'password' => bcrypt('password'),
        ]);

        $userB2 = User::create([
            'name' => 'User B2',
            'email' => 'userb2@companyb.com',
            'password' => bcrypt('password'),
        ]);

        $userB3 = User::create([
            'name' => 'User B3',
            'email' => 'userb3@companyb.com',
            'password' => bcrypt('password'),
        ]);

        $tenantBLogs = Activity::count();
        $this->log("✓ Company B has {$tenantBLogs} activity log(s) in its tenant database");
        $this->assertEquals(3, $tenantBLogs, 'Company B should have 3 user creation logs');

        tenancy()->end();

        // ============================================
        // STEP 4: Verify isolation - Tenant A cannot see Tenant B's logs
        // ============================================
        $this->log("\n[STEP 4] Verifying activity log isolation...");

        tenancy()->initialize($tenantA);
        $tenantACannotSeeTenantB = Activity::count();
        $this->log("✓ Company A sees {$tenantACannotSeeTenantB} log(s) (should be 2, not see Company B's 3)");
        $this->assertEquals(2, $tenantACannotSeeTenantB, 'Company A should NOT see Company B logs');
        tenancy()->end();

        tenancy()->initialize($tenantB);
        $tenantBCannotSeeTenantA = Activity::count();
        $this->log("✓ Company B sees {$tenantBCannotSeeTenantA} log(s) (should be 3, not see Company A's 2)");
        $this->assertEquals(3, $tenantBCannotSeeTenantA, 'Company B should NOT see Company A logs');
        tenancy()->end();

        // ============================================
        // STEP 5: SuperAdmin aggregates logs from ALL companies
        // ============================================
        $this->log("\n[STEP 5] SuperAdmin aggregating activity logs from ALL companies...");

        // Central database logs
        $centralActivityLogs = Activity::on('mysql')->count();
        $this->log("✓ Central database: {$centralActivityLogs} log(s)");

        // Aggregate from Company A
        tenancy()->initialize($tenantA);
        $companyALogs = Activity::all()->map(function ($log) use ($tenantA) {
            return [
                'company' => $tenantA->name,
                'log_name' => $log->log_name,
                'description' => $log->description,
                'causer_name' => $log->causer?->name ?? 'System',
            ];
        })->toArray();
        tenancy()->end();
        $this->log("✓ Company A logs aggregated: " . count($companyALogs) . " log(s)");

        // Aggregate from Company B
        tenancy()->initialize($tenantB);
        $companyBLogs = Activity::all()->map(function ($log) use ($tenantB) {
            return [
                'company' => $tenantB->name,
                'log_name' => $log->log_name,
                'description' => $log->description,
                'causer_name' => $log->causer?->name ?? 'System',
            ];
        })->toArray();
        tenancy()->end();
        $this->log("✓ Company B logs aggregated: " . count($companyBLogs) . " log(s)");

        // Total aggregation
        $totalAggregatedLogs = $centralActivityLogs + count($companyALogs) + count($companyBLogs);
        $this->log("\n[AGGREGATION SUMMARY]");
        $this->log("Central Database: {$centralActivityLogs} log(s)");
        $this->log("Company A: " . count($companyALogs) . " log(s)");
        $this->log("Company B: " . count($companyBLogs) . " log(s)");
        $this->log("TOTAL AGGREGATED: {$totalAggregatedLogs} log(s)");

        // Verify aggregation
        $this->assertGreaterThan(0, $centralActivityLogs, 'Central database should have SuperAdmin logs');
        $this->assertEquals(2, count($companyALogs), 'Company A should have 2 logs');
        $this->assertEquals(3, count($companyBLogs), 'Company B should have 3 logs');
        $this->assertGreaterThanOrEqual(5, $totalAggregatedLogs, 'Total should be at least 5 (2+3 from companies)');

        // ============================================
        // STEP 6: Verify SuperAdmin can query specific company logs
        // ============================================
        $this->log("\n[STEP 6] SuperAdmin querying specific company logs...");

        // Query Company A's logs
        tenancy()->initialize($tenantA);
        $companyAUserLogs = Activity::where('log_name', 'user')
            ->where('description', 'created')
            ->count();
        tenancy()->end();
        $this->log("✓ Company A user creation logs: {$companyAUserLogs}");
        $this->assertEquals(2, $companyAUserLogs);

        // Query Company B's logs
        tenancy()->initialize($tenantB);
        $companyBUserLogs = Activity::where('log_name', 'user')
            ->where('description', 'created')
            ->count();
        tenancy()->end();
        $this->log("✓ Company B user creation logs: {$companyBUserLogs}");
        $this->assertEquals(3, $companyBUserLogs);

        $this->log("\n✅ SUPER ADMIN ACTIVITY LOG AGGREGATION TEST PASSED");
        $this->log("=============================================================\n");
    }

    /**
     * Test that SuperAdmin can filter and search across all company logs
     */
    public function test_super_admin_can_filter_activity_logs_across_companies(): void
    {
        $this->log("=============================================================");
        $this->log("TEST: SUPER ADMIN CROSS-COMPANY FILTERING");
        $this->log("=============================================================");

        // Create two companies
        $tenantA = Tenant::create(['id' => 'company-a-' . uniqid(), 'name' => ['en' => 'Company A']]);
        $tenantA->domains()->create(['domain' => 'company-a.alnisf.group']);

        $tenantB = Tenant::create(['id' => 'company-b-' . uniqid(), 'name' => ['en' => 'Company B']]);
        $tenantB->domains()->create(['domain' => 'company-b.alnisf.group']);

        // Create users in Company A
        tenancy()->initialize($tenantA);
        $this->artisan('permissions:sync');
        User::create(['name' => 'Alice Admin', 'email' => 'alice@companya.com', 'password' => bcrypt('password')]);
        $companyACreatedLogs = Activity::where('description', 'created')->count();
        tenancy()->end();

        // Create users in Company B
        tenancy()->initialize($tenantB);
        $this->artisan('permissions:sync');
        User::create(['name' => 'Bob Manager', 'email' => 'bob@companyb.com', 'password' => bcrypt('password')]);
        $companyBCreatedLogs = Activity::where('description', 'created')->count();
        tenancy()->end();

        $this->log("✓ Company A 'created' logs: {$companyACreatedLogs}");
        $this->log("✓ Company B 'created' logs: {$companyBCreatedLogs}");

        // SuperAdmin can filter by description across all companies
        $totalCreatedLogs = 0;
        foreach (Tenant::all() as $tenant) {
            tenancy()->initialize($tenant);
            $totalCreatedLogs += Activity::where('description', 'created')->count();
            tenancy()->end();
        }

        $this->log("✓ Total 'created' logs across all companies: {$totalCreatedLogs}");
        $this->assertGreaterThanOrEqual(2, $totalCreatedLogs, 'Should have at least 2 creation logs');

        $this->log("\n✅ CROSS-COMPANY FILTERING TEST PASSED");
        $this->log("=============================================================\n");
    }

    /**
     * Helper method to output test logs
     */
    private function log(string $message): void
    {
        fwrite(STDOUT, $message . "\n");
    }
}

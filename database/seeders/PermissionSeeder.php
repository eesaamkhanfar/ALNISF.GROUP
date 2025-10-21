<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use App\Enums\PermissionEnum;

/**
 * Permission Seeder - Syncs PermissionEnum constants to database
 *
 * This seeder is IDEMPOTENT - it can be run multiple times safely.
 * It will:
 * 1. Create new permissions from PermissionEnum
 * 2. Keep existing permissions
 * 3. Optionally remove permissions no longer in PermissionEnum
 *
 * Usage:
 * - Run in tenant context: tenancy()->run(fn() => $this->call(PermissionSeeder::class))
 * - Or via artisan tenants:artisan "db:seed --class=PermissionSeeder"
 *
 * IMPORTANT: Run this seeder whenever you add new permissions to PermissionEnum
 */
class PermissionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Reset cached roles and permissions
        app()[\Spatie\Permission\PermissionRegistrar::class]->forgetCachedPermissions();

        $this->command->info('🔄 Syncing permissions from PermissionEnum...');

        $enumPermissions = PermissionEnum::values();
        $createdCount = 0;
        $existingCount = 0;

        foreach (PermissionEnum::cases() as $permissionCase) {
            $permission = Permission::firstOrCreate(
                ['name' => $permissionCase->value],
                [
                    'guard_name' => 'web',
                ]
            );

            if ($permission->wasRecentlyCreated) {
                $createdCount++;
                $this->command->line("  ✅ Created: {$permissionCase->value}");
            } else {
                $existingCount++;
            }
        }

        // Optionally clean up permissions that are no longer in PermissionEnum
        // Uncomment if you want to remove old permissions
        // $this->cleanupOldPermissions($enumPermissions);

        $this->command->newLine();
        $this->command->info("✅ Permission sync complete!");
        $this->command->info("   - Created: {$createdCount}");
        $this->command->info("   - Already existed: {$existingCount}");
        $this->command->info("   - Total: " . count($enumPermissions));

        $this->command->newLine();
        $this->displayPermissionsByCategory();
    }

    /**
     * Display permissions grouped by category
     */
    protected function displayPermissionsByCategory(): void
    {
        $this->command->info('📋 Permissions by Category:');
        $this->command->newLine();

        foreach (PermissionEnum::grouped() as $category => $permissions) {
            $this->command->info("   {$category}:");
            foreach ($permissions as $permission) {
                $this->command->line("      - {$permission}");
            }
            $this->command->newLine();
        }
    }

    /**
     * Clean up permissions that are no longer in PermissionEnum
     *
     * @param array $enumPermissions
     */
    protected function cleanupOldPermissions(array $enumPermissions): void
    {
        $dbPermissions = Permission::pluck('name')->toArray();
        $toDelete = array_diff($dbPermissions, $enumPermissions);

        if (count($toDelete) > 0) {
            $this->command->warn('🗑️  Removing old permissions:');
            foreach ($toDelete as $permissionName) {
                Permission::where('name', $permissionName)->delete();
                $this->command->line("  ❌ Removed: {$permissionName}");
            }
        }
    }
}

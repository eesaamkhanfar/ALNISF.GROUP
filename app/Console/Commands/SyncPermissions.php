<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class SyncPermissions extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'permissions:sync {--context=central : The context to sync (central or tenant)}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Sync permissions from config file to database';

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $context = $this->option('context');

        if (!in_array($context, ['central', 'tenant'])) {
            $this->error('Invalid context. Use --context=central or --context=tenant');
            return self::FAILURE;
        }

        $this->info("Syncing {$context} permissions...");

        // Reset cached roles and permissions
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        // Get guard name based on context
        $guardName = $context === 'central' ? 'super_admin' : 'web';

        // Get permissions from config
        $permissions = config("permissions.{$context}", []);

        if (empty($permissions)) {
            $this->warn("No permissions found for {$context} context in config file.");
            return self::FAILURE;
        }

        // Sync permissions
        $this->syncPermissions($permissions, $guardName);

        // Sync roles
        $this->syncRoles($context, $guardName);

        $this->info("✓ {$context} permissions synced successfully!");

        return self::SUCCESS;
    }

    /**
     * Sync permissions to database
     */
    protected function syncPermissions(array $permissions, string $guardName): void
    {
        $permissionsToCreate = [];

        foreach ($permissions as $resource => $abilities) {
            foreach ($abilities as $ability) {
                $permissionName = "{$resource}.{$ability}";
                $permissionsToCreate[] = $permissionName;

                Permission::firstOrCreate(
                    ['name' => $permissionName, 'guard_name' => $guardName],
                    ['name' => $permissionName, 'guard_name' => $guardName]
                );
            }
        }

        $this->info("✓ Synced " . count($permissionsToCreate) . " permissions");

        // Remove permissions that are not in config
        $existingPermissions = Permission::where('guard_name', $guardName)->pluck('name')->toArray();
        $permissionsToDelete = array_diff($existingPermissions, $permissionsToCreate);

        if (!empty($permissionsToDelete)) {
            Permission::whereIn('name', $permissionsToDelete)
                ->where('guard_name', $guardName)
                ->delete();

            $this->warn("✓ Removed " . count($permissionsToDelete) . " obsolete permissions");
        }
    }

    /**
     * Sync roles to database
     */
    protected function syncRoles(string $context, string $guardName): void
    {
        $defaultRoles = config("permissions.default_{$context}_roles", []);

        if (empty($defaultRoles)) {
            $this->warn("No default roles found for {$context} context.");
            return;
        }

        // Get all available permissions for this guard
        $allPermissions = Permission::where('guard_name', $guardName)->pluck('name')->toArray();

        foreach ($defaultRoles as $roleName => $permissions) {
            // Create or get the role
            $role = Role::firstOrCreate(
                ['name' => $roleName, 'guard_name' => $guardName],
                ['name' => $roleName, 'guard_name' => $guardName]
            );

            // Expand wildcards to actual permissions
            $expandedPermissions = $this->expandWildcardPermissions($permissions, $allPermissions);

            // Sync permissions
            $role->syncPermissions($expandedPermissions);

            $permissionCount = count($expandedPermissions);
            $this->info("✓ Synced role: {$roleName} ({$permissionCount} permissions)");
        }
    }

    /**
     * Expand wildcard permissions to actual permission names
     */
    protected function expandWildcardPermissions(array $permissions, array $allPermissions): array
    {
        $expanded = [];

        foreach ($permissions as $permission) {
            // Handle full wildcard - all permissions
            if ($permission === '*') {
                return $allPermissions;
            }

            // Handle resource wildcards like 'companies.*'
            if (str_ends_with($permission, '.*')) {
                $resource = substr($permission, 0, -2); // Remove .*
                foreach ($allPermissions as $perm) {
                    if (str_starts_with($perm, $resource . '.')) {
                        $expanded[] = $perm;
                    }
                }
            } else {
                // Regular permission
                $expanded[] = $permission;
            }
        }

        return array_unique($expanded);
    }
}

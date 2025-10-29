<?php

namespace App\Console\Commands;

use App\Enums\PermissionEnum;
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
        $guardName = $context === 'central' ? 'super_admin' : 'tenant';

        if ($context === 'tenant') {
            // Use PermissionEnum for tenant permissions (type-safe, no magic strings)
            $this->syncPermissionsFromEnum($guardName);
            $this->syncRolesFromEnum($guardName);
        } else {
            // Use config for central permissions
            $permissions = config("permissions.{$context}", []);

            if (empty($permissions)) {
                $this->warn("No permissions found for {$context} context in config file.");
                return self::FAILURE;
            }

            $this->syncPermissions($permissions, $guardName);
            $this->syncRoles($context, $guardName);
        }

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

    /**
     * Sync permissions from PermissionEnum (tenant context)
     */
    protected function syncPermissionsFromEnum(string $guardName): void
    {
        $permissionsToCreate = PermissionEnum::values();
        $createdCount = 0;
        $existingCount = 0;

        foreach (PermissionEnum::cases() as $permissionCase) {
            $permission = Permission::firstOrCreate(
                ['name' => $permissionCase->value, 'guard_name' => $guardName],
                ['name' => $permissionCase->value, 'guard_name' => $guardName]
            );

            if ($permission->wasRecentlyCreated) {
                $createdCount++;
                $this->line("  ✅ Created: {$permissionCase->value}");
            } else {
                $existingCount++;
            }
        }

        $this->newLine();
        $this->info("✓ Permission sync complete!");
        $this->info("   - Created: {$createdCount}");
        $this->info("   - Already existed: {$existingCount}");
        $this->info("   - Total: " . count($permissionsToCreate));

        // Remove permissions that are not in PermissionEnum
        $existingPermissions = Permission::where('guard_name', $guardName)->pluck('name')->toArray();
        $permissionsToDelete = array_diff($existingPermissions, $permissionsToCreate);

        if (!empty($permissionsToDelete)) {
            Permission::whereIn('name', $permissionsToDelete)
                ->where('guard_name', $guardName)
                ->delete();

            $this->warn("✓ Removed " . count($permissionsToDelete) . " obsolete permissions");
        }

        // Display grouped permissions
        $this->newLine();
        $this->info('📋 Permissions by Category:');
        $this->newLine();

        foreach (PermissionEnum::grouped() as $category => $permissions) {
            $this->info("   {$category}:");
            foreach ($permissions as $permission) {
                $this->line("      - {$permission}");
            }
            $this->newLine();
        }
    }

    /**
     * Sync default roles for tenants using PermissionEnum
     */
    protected function syncRolesFromEnum(string $guardName): void
    {
        $defaultRoles = config('permissions.default_tenant_roles', []);

        if (empty($defaultRoles)) {
            $this->warn("No default tenant roles found in config.");
            return;
        }

        // Get all available permissions from PermissionEnum
        $allPermissions = Permission::where('guard_name', $guardName)->pluck('name')->toArray();

        foreach ($defaultRoles as $roleName => $permissions) {
            // Create or get the role
            $role = Role::firstOrCreate(
                ['name' => $roleName, 'guard_name' => $guardName],
                ['name' => $roleName, 'guard_name' => $guardName]
            );

            // Convert old format permissions to new format if needed
            $convertedPermissions = $this->convertToEnumPermissions($permissions, $allPermissions);

            // Expand wildcards to actual permissions
            $expandedPermissions = $this->expandWildcardPermissionsForEnum($convertedPermissions, $allPermissions);

            // Filter out permissions that don't exist in PermissionEnum
            $validPermissions = array_filter($expandedPermissions, function ($perm) use ($allPermissions) {
                return in_array($perm, $allPermissions);
            });

            // Only sync if there are valid permissions
            if (!empty($validPermissions)) {
                $role->syncPermissions($validPermissions);
                $permissionCount = count($validPermissions);
                $this->info("✓ Synced role: {$roleName} ({$permissionCount} permissions)");

                $skipped = count($expandedPermissions) - count($validPermissions);
                if ($skipped > 0) {
                    $this->warn("  ⚠ Skipped {$skipped} permissions not defined in PermissionEnum");
                }
            } else {
                $this->warn("✓ Role {$roleName} created with no permissions (all permissions from config are not in PermissionEnum)");
            }
        }
    }

    /**
     * Convert config-format permissions to PermissionEnum format
     * Handles both old format (resource.ability) and new format (ability resource)
     */
    protected function convertToEnumPermissions(array $permissions, array $allPermissions): array
    {
        $converted = [];

        foreach ($permissions as $permission) {
            // If it's a wildcard, keep it as is
            if ($permission === '*' || str_ends_with($permission, '.*')) {
                $converted[] = $permission;
                continue;
            }

            // If it's already in PermissionEnum format (contains space), use it
            if (str_contains($permission, ' ')) {
                $converted[] = $permission;
                continue;
            }

            // Convert old format (resource.ability) to new format (ability resource)
            // e.g., 'categories.view' -> 'view categories'
            if (str_contains($permission, '.')) {
                [$resource, $ability] = explode('.', $permission, 2);
                $newFormat = "{$ability} {$resource}";

                // Only use if it exists in PermissionEnum
                if (in_array($newFormat, $allPermissions)) {
                    $converted[] = $newFormat;
                } else {
                    // Keep original if no match found
                    $converted[] = $permission;
                }
            } else {
                $converted[] = $permission;
            }
        }

        return $converted;
    }

    /**
     * Expand wildcards for PermissionEnum format permissions
     */
    protected function expandWildcardPermissionsForEnum(array $permissions, array $allPermissions): array
    {
        $expanded = [];

        foreach ($permissions as $permission) {
            // Handle full wildcard - all permissions
            if ($permission === '*') {
                return $allPermissions;
            }

            // Handle resource wildcards like 'categories.*'
            // Convert to match enum format: 'categories.*' matches 'view categories', 'create categories', etc.
            if (str_ends_with($permission, '.*')) {
                $resource = substr($permission, 0, -2); // Remove .*
                foreach ($allPermissions as $perm) {
                    // Match both old format (categories.view) and new format (view categories)
                    if (str_ends_with($perm, " {$resource}") || str_starts_with($perm, "{$resource}.")) {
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

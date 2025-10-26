<?php

namespace Tests\Feature\SuperAdmin;

use App\Models\SuperAdmin;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class PermissionControllerTest extends TestCase
{
    use DatabaseTransactions;

    protected SuperAdmin $superAdmin;

    protected function setUp(): void
    {
        parent::setUp();

        // Create a super admin user for testing
        $this->superAdmin = SuperAdmin::factory()->create([
            'email' => 'admin@test.com',
            'is_active' => true,
            'role_type' => 'all_companies',
        ]);

        // Create view permission
        Permission::create(['name' => 'permissions.view', 'guard_name' => 'super_admin']);

        // Assign permission to super admin
        $this->superAdmin->givePermissionTo('permissions.view');
    }

    /** @test */
    public function it_can_display_permissions_index_page()
    {
        // Create some test permissions in different resources
        Permission::create(['name' => 'companies.create', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'companies.view', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'companies.edit', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'users.create', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'users.view', 'guard_name' => 'super_admin']);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.permissions.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('SuperAdmin/Permissions/Index')
            ->has('permissions')
            ->has('totalCount')
        );
    }

    /** @test */
    public function it_groups_permissions_by_resource()
    {
        // Create permissions in different resources
        Permission::create(['name' => 'companies.create', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'companies.view', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'users.create', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'users.view', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'users.edit', 'guard_name' => 'super_admin']);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.permissions.index'));

        $response->assertInertia(fn ($page) => $page
            ->has('permissions', fn ($permissions) =>
                $permissions
                    ->has(0, fn ($group) =>
                        $group
                            ->where('resource', 'companies')
                            ->has('permissions', 2)
                    )
                    ->has(1, fn ($group) =>
                        $group
                            ->where('resource', 'users')
                            ->has('permissions', 3)
                    )
            )
        );
    }

    /** @test */
    public function it_shows_roles_count_for_each_permission()
    {
        // Create permissions
        $permission1 = Permission::create(['name' => 'test.permission1', 'guard_name' => 'super_admin']);
        $permission2 = Permission::create(['name' => 'test.permission2', 'guard_name' => 'super_admin']);

        // Create roles and assign permissions
        $role1 = Role::create(['name' => 'Role 1', 'guard_name' => 'super_admin']);
        $role2 = Role::create(['name' => 'Role 2', 'guard_name' => 'super_admin']);
        $role3 = Role::create(['name' => 'Role 3', 'guard_name' => 'super_admin']);

        $role1->givePermissionTo($permission1);
        $role2->givePermissionTo($permission1);
        $role3->givePermissionTo($permission2);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.permissions.index'));

        $response->assertInertia(fn ($page) => $page
            ->has('permissions', fn ($permissions) =>
                $permissions->has(1, fn ($group) =>
                    $group
                        ->has('permissions', fn ($perms) =>
                            $perms
                                ->where(0, fn ($perm) =>
                                    $perm
                                        ->where('name', 'test.permission1')
                                        ->where('roles_count', 2)
                                        ->etc()
                                )
                                ->where(1, fn ($perm) =>
                                    $perm
                                        ->where('name', 'test.permission2')
                                        ->where('roles_count', 1)
                                        ->etc()
                                )
                        )
                )
            )
        );
    }

    /** @test */
    public function it_counts_total_permissions_correctly()
    {
        Permission::create(['name' => 'test.perm1', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'test.perm2', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'test.perm3', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'another.perm1', 'guard_name' => 'super_admin']);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.permissions.index'));

        // +1 for the permissions.view permission created in setUp
        $response->assertInertia(fn ($page) => $page->where('totalCount', 5));
    }

    /** @test */
    public function it_only_shows_super_admin_guard_permissions()
    {
        Permission::create(['name' => 'test.permission', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'web.permission', 'guard_name' => 'web']);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.permissions.index'));

        // Should have 2 permissions (permissions.view + test.permission), not 3
        $response->assertInertia(fn ($page) => $page->where('totalCount', 2));
    }

    /** @test */
    public function it_requires_view_permission_to_access_index()
    {
        $user = SuperAdmin::factory()->create();

        $response = $this->actingAs($user, 'super_admin')
            ->get(route('super-admin.permissions.index'));

        $response->assertStatus(403);
    }

    /** @test */
    public function it_handles_permissions_without_roles()
    {
        Permission::create(['name' => 'orphan.permission', 'guard_name' => 'super_admin']);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.permissions.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->has('permissions', fn ($permissions) =>
                $permissions->has(1, fn ($group) =>
                    $group->has('permissions', fn ($perms) =>
                        $perms->where(0, fn ($perm) =>
                            $perm->where('roles_count', 0)->etc()
                        )
                    )
                )
            )
        );
    }

    /** @test */
    public function it_handles_empty_permissions_gracefully()
    {
        // Only the permissions.view permission exists from setUp
        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.permissions.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->has('permissions')
            ->where('totalCount', 1)
        );
    }

    /** @test */
    public function it_orders_permissions_alphabetically_within_groups()
    {
        Permission::create(['name' => 'test.zulu', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'test.alpha', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'test.bravo', 'guard_name' => 'super_admin']);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.permissions.index'));

        $response->assertInertia(fn ($page) => $page
            ->has('permissions', fn ($permissions) =>
                $permissions->has(1, fn ($group) =>
                    $group
                        ->where('resource', 'test')
                        ->has('permissions', fn ($perms) =>
                            $perms
                                ->where(0, fn ($perm) => $perm->where('name', 'test.alpha')->etc())
                                ->where(1, fn ($perm) => $perm->where('name', 'test.bravo')->etc())
                                ->where(2, fn ($perm) => $perm->where('name', 'test.zulu')->etc())
                        )
                )
            )
        );
    }
}

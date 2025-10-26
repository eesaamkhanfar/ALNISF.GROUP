<?php

namespace Tests\Feature\SuperAdmin;

use App\Models\SuperAdmin;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class RoleControllerTest extends TestCase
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

        // Create permissions
        Permission::create(['name' => 'roles.view', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'roles.create', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'roles.edit', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'roles.delete', 'guard_name' => 'super_admin']);

        // Assign all permissions to super admin
        $this->superAdmin->givePermissionTo([
            'roles.view',
            'roles.create',
            'roles.edit',
            'roles.delete',
        ]);
    }

    /** @test */
    public function it_can_display_roles_index_page()
    {
        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.roles.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('SuperAdmin/Roles/Index')
            ->has('roles')
        );
    }

    /** @test */
    public function it_can_display_create_role_page()
    {
        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.roles.create'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('SuperAdmin/Roles/Create')
            ->has('permissions')
        );
    }

    /** @test */
    public function it_can_create_role_with_permissions()
    {
        $permissions = Permission::where('guard_name', 'super_admin')->pluck('id')->toArray();

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.roles.store'), [
                'name' => 'Test Role',
                'permissions' => $permissions,
            ]);

        $response->assertRedirect(route('super-admin.roles.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('roles', [
            'name' => 'Test Role',
            'guard_name' => 'super_admin',
        ]);

        $role = Role::where('name', 'Test Role')->where('guard_name', 'super_admin')->first();
        $this->assertCount(count($permissions), $role->permissions);
    }

    /** @test */
    public function it_validates_role_name_is_required()
    {
        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.roles.store'), [
                'name' => '',
                'permissions' => [],
            ]);

        $response->assertSessionHasErrors('name');
    }

    /** @test */
    public function it_validates_role_name_is_unique_per_guard()
    {
        Role::create(['name' => 'Existing Role', 'guard_name' => 'super_admin']);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.roles.store'), [
                'name' => 'Existing Role',
                'permissions' => [],
            ]);

        $response->assertSessionHasErrors('name');
    }

    /** @test */
    public function it_can_display_edit_role_page()
    {
        $role = Role::create(['name' => 'Editor Role', 'guard_name' => 'super_admin']);
        $permission = Permission::where('guard_name', 'super_admin')->first();
        $role->givePermissionTo($permission);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.roles.edit', $role->id));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('SuperAdmin/Roles/Edit')
            ->has('role')
            ->has('permissions')
            ->where('role.name', 'Editor Role')
            ->where('role.permissions', [$permission->id])
        );
    }

    /** @test */
    public function it_can_update_role_and_sync_permissions()
    {
        $role = Role::create(['name' => 'Old Role Name', 'guard_name' => 'super_admin']);
        $permission1 = Permission::where('name', 'roles.view')->where('guard_name', 'super_admin')->first();
        $permission2 = Permission::where('name', 'roles.create')->where('guard_name', 'super_admin')->first();

        $role->givePermissionTo($permission1);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->put(route('super-admin.roles.update', $role->id), [
                'name' => 'Updated Role Name',
                'permissions' => [$permission2->id],
            ]);

        $response->assertRedirect(route('super-admin.roles.index'));
        $response->assertSessionHas('success');

        $role->refresh();
        $this->assertEquals('Updated Role Name', $role->name);
        $this->assertTrue($role->hasPermissionTo($permission2));
        $this->assertFalse($role->hasPermissionTo($permission1));
    }

    /** @test */
    public function it_can_delete_role_if_no_users_assigned()
    {
        $role = Role::create(['name' => 'Deletable Role', 'guard_name' => 'super_admin']);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->delete(route('super-admin.roles.destroy', $role->id));

        $response->assertRedirect(route('super-admin.roles.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseMissing('roles', [
            'id' => $role->id,
        ]);
    }

    /** @test */
    public function it_cannot_delete_role_if_users_are_assigned()
    {
        $role = Role::create(['name' => 'Assigned Role', 'guard_name' => 'super_admin']);

        // Assign role to a user
        $user = SuperAdmin::factory()->create();
        $user->assignRole($role);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->delete(route('super-admin.roles.destroy', $role->id));

        $response->assertRedirect(route('super-admin.roles.index'));
        $response->assertSessionHas('error');

        // Role should still exist
        $this->assertDatabaseHas('roles', [
            'id' => $role->id,
            'name' => 'Assigned Role',
        ]);
    }

    /** @test */
    public function it_requires_view_permission_to_access_index()
    {
        $user = SuperAdmin::factory()->create();

        $response = $this->actingAs($user, 'super_admin')
            ->get(route('super-admin.roles.index'));

        $response->assertStatus(403);
    }

    /** @test */
    public function it_requires_create_permission_to_create_role()
    {
        $user = SuperAdmin::factory()->create();
        $user->givePermissionTo('roles.view');

        $response = $this->actingAs($user, 'super_admin')
            ->post(route('super-admin.roles.store'), [
                'name' => 'Test Role',
                'permissions' => [],
            ]);

        $response->assertStatus(403);
    }

    /** @test */
    public function it_requires_edit_permission_to_update_role()
    {
        $role = Role::create(['name' => 'Test Role', 'guard_name' => 'super_admin']);
        $user = SuperAdmin::factory()->create();
        $user->givePermissionTo('roles.view');

        $response = $this->actingAs($user, 'super_admin')
            ->put(route('super-admin.roles.update', $role->id), [
                'name' => 'Updated Name',
                'permissions' => [],
            ]);

        $response->assertStatus(403);
    }

    /** @test */
    public function it_requires_delete_permission_to_delete_role()
    {
        $role = Role::create(['name' => 'Test Role', 'guard_name' => 'super_admin']);
        $user = SuperAdmin::factory()->create();
        $user->givePermissionTo('roles.view');

        $response = $this->actingAs($user, 'super_admin')
            ->delete(route('super-admin.roles.destroy', $role->id));

        $response->assertStatus(403);
    }

    /** @test */
    public function it_logs_activity_when_creating_role()
    {
        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.roles.store'), [
                'name' => 'Logged Role',
                'permissions' => [],
            ]);

        $response->assertRedirect(route('super-admin.roles.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('roles', [
            'name' => 'Logged Role',
            'guard_name' => 'super_admin',
        ]);

        $role = Role::where('name', 'Logged Role')->where('guard_name', 'super_admin')->first();

        $this->assertDatabaseHas('activity_log', [
            'log_name' => 'super_admin',
            'description' => 'created',
            'subject_type' => Role::class,
            'subject_id' => $role->id,
            'causer_id' => $this->superAdmin->id,
            'causer_type' => SuperAdmin::class,
        ]);
    }

    /** @test */
    public function it_logs_activity_when_updating_role()
    {
        $role = Role::create(['name' => 'Test Role', 'guard_name' => 'super_admin']);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->put(route('super-admin.roles.update', $role->id), [
                'name' => 'Updated Role',
                'permissions' => [],
            ]);

        $this->assertDatabaseHas('activity_log', [
            'log_name' => 'super_admin',
            'description' => 'updated',
            'subject_type' => Role::class,
            'subject_id' => $role->id,
            'causer_id' => $this->superAdmin->id,
        ]);
    }

    /** @test */
    public function it_logs_activity_when_deleting_role()
    {
        $role = Role::create(['name' => 'Test Role', 'guard_name' => 'super_admin']);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->delete(route('super-admin.roles.destroy', $role->id));

        $this->assertDatabaseHas('activity_log', [
            'log_name' => 'super_admin',
            'description' => 'deleted',
            'subject_type' => Role::class,
            'causer_id' => $this->superAdmin->id,
        ]);
    }
}

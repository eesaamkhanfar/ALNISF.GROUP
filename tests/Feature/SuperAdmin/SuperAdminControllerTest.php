<?php

namespace Tests\Feature\SuperAdmin;

use App\Models\SuperAdmin;
use App\Models\Tenant;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Tests\TestCase;

class SuperAdminControllerTest extends TestCase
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
        Permission::create(['name' => 'super-admins.view', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'super-admins.create', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'super-admins.edit', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'super-admins.delete', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'super-admins.toggle-status', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'super-admins.assign-roles', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'super-admins.assign-companies', 'guard_name' => 'super_admin']);

        // Assign all permissions to super admin
        $this->superAdmin->givePermissionTo([
            'super-admins.view',
            'super-admins.create',
            'super-admins.edit',
            'super-admins.delete',
            'super-admins.toggle-status',
            'super-admins.assign-roles',
            'super-admins.assign-companies',
        ]);
    }

    /** @test */
    public function it_can_display_super_admins_index_page()
    {
        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.super-admins.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('SuperAdmin/SuperAdmins/Index')
            ->has('superAdmins')
            ->has('filters')
        );
    }

    /** @test */
    public function it_can_filter_super_admins_by_search()
    {
        SuperAdmin::factory()->create(['name' => 'John Doe', 'email' => 'john@example.com']);
        SuperAdmin::factory()->create(['name' => 'Jane Smith', 'email' => 'jane@example.com']);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.super-admins.index', ['search' => 'Jane']));

        $response->assertStatus(200);
    }

    /** @test */
    public function it_can_filter_super_admins_by_status()
    {
        SuperAdmin::factory()->create(['is_active' => true]);
        SuperAdmin::factory()->create(['is_active' => false]);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.super-admins.index', ['status' => 'active']));

        $response->assertStatus(200);
    }

    /** @test */
    public function it_can_filter_super_admins_by_role_type()
    {
        SuperAdmin::factory()->create(['role_type' => 'all_companies']);
        SuperAdmin::factory()->create(['role_type' => 'specific_companies']);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.super-admins.index', ['role_type' => 'specific_companies']));

        $response->assertStatus(200);
    }

    /** @test */
    public function it_can_display_create_super_admin_page()
    {
        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.super-admins.create'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('SuperAdmin/SuperAdmins/Create')
            ->has('roles')
            ->has('tenants')
        );
    }

    /** @test */
    public function it_can_create_super_admin_with_all_companies_access()
    {
        $role = Role::create(['name' => 'Admin', 'guard_name' => 'super_admin']);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.super-admins.store'), [
                'name' => 'Test Admin',
                'email' => 'testadmin@example.com',
                'password' => 'password123',
                'password_confirmation' => 'password123',
                'is_active' => true,
                'role_type' => 'all_companies',
                'roles' => [$role->id],
                'tenants' => [],
            ]);

        $response->assertRedirect(route('super-admin.super-admins.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('super_admins', [
            'name' => 'Test Admin',
            'email' => 'testadmin@example.com',
            'role_type' => 'all_companies',
            'is_active' => true,
        ]);

        $admin = SuperAdmin::where('email', 'testadmin@example.com')->first();
        $this->assertTrue($admin->hasRole($role));
    }

    /** @test */
    public function it_can_create_super_admin_with_specific_companies_access()
    {
        $role = Role::create(['name' => 'Company Manager', 'guard_name' => 'super_admin']);
        $tenant1 = Tenant::factory()->create();
        $tenant2 = Tenant::factory()->create();

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.super-admins.store'), [
                'name' => 'Company Admin',
                'email' => 'companyadmin@example.com',
                'password' => 'password123',
                'password_confirmation' => 'password123',
                'is_active' => true,
                'role_type' => 'specific_companies',
                'roles' => [$role->id],
                'tenants' => [$tenant1->id, $tenant2->id],
            ]);

        $response->assertRedirect(route('super-admin.super-admins.index'));
        $response->assertSessionHas('success');

        $admin = SuperAdmin::where('email', 'companyadmin@example.com')->first();
        $this->assertEquals('specific_companies', $admin->role_type);
        $this->assertCount(2, $admin->tenants);
    }

    /** @test */
    public function it_validates_name_is_required()
    {
        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.super-admins.store'), [
                'name' => '',
                'email' => 'test@example.com',
                'password' => 'password123',
                'password_confirmation' => 'password123',
            ]);

        $response->assertSessionHasErrors('name');
    }

    /** @test */
    public function it_validates_email_is_required_and_unique()
    {
        SuperAdmin::factory()->create(['email' => 'existing@example.com']);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.super-admins.store'), [
                'name' => 'Test',
                'email' => 'existing@example.com',
                'password' => 'password123',
                'password_confirmation' => 'password123',
            ]);

        $response->assertSessionHasErrors('email');
    }

    /** @test */
    public function it_validates_password_confirmation_matches()
    {
        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.super-admins.store'), [
                'name' => 'Test',
                'email' => 'test@example.com',
                'password' => 'password123',
                'password_confirmation' => 'different',
            ]);

        $response->assertSessionHasErrors('password');
    }

    /** @test */
    public function it_validates_tenants_required_when_role_type_is_specific_companies()
    {
        $role = Role::create(['name' => 'Manager', 'guard_name' => 'super_admin']);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.super-admins.store'), [
                'name' => 'Test',
                'email' => 'test@example.com',
                'password' => 'password123',
                'password_confirmation' => 'password123',
                'role_type' => 'specific_companies',
                'roles' => [$role->id],
                'tenants' => [],
            ]);

        $response->assertSessionHasErrors('tenants');
    }

    /** @test */
    public function it_can_display_edit_super_admin_page()
    {
        $admin = SuperAdmin::factory()->create();
        $role = Role::create(['name' => 'Editor', 'guard_name' => 'super_admin']);
        $admin->assignRole($role);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.super-admins.edit', $admin->id));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('SuperAdmin/SuperAdmins/Edit')
            ->has('superAdmin')
            ->has('roles')
            ->has('tenants')
        );
    }

    /** @test */
    public function it_can_update_super_admin()
    {
        $admin = SuperAdmin::factory()->create(['name' => 'Old Name']);
        $role = Role::create(['name' => 'New Role', 'guard_name' => 'super_admin']);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->put(route('super-admin.super-admins.update', $admin->id), [
                'name' => 'Updated Name',
                'email' => $admin->email,
                'is_active' => true,
                'role_type' => 'all_companies',
                'roles' => [$role->id],
                'tenants' => [],
            ]);

        $response->assertRedirect(route('super-admin.super-admins.index'));
        $response->assertSessionHas('success');

        $admin->refresh();
        $this->assertEquals('Updated Name', $admin->name);
        $this->assertTrue($admin->hasRole($role));
    }

    /** @test */
    public function it_can_update_password_when_provided()
    {
        $admin = SuperAdmin::factory()->create();

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->put(route('super-admin.super-admins.update', $admin->id), [
                'name' => $admin->name,
                'email' => $admin->email,
                'password' => 'newpassword123',
                'password_confirmation' => 'newpassword123',
                'is_active' => true,
                'role_type' => 'all_companies',
                'roles' => [],
                'tenants' => [],
            ]);

        $admin->refresh();
        $this->assertTrue(Hash::check('newpassword123', $admin->password));
    }

    /** @test */
    public function it_does_not_update_password_when_not_provided()
    {
        $admin = SuperAdmin::factory()->create(['password' => Hash::make('oldpassword')]);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->put(route('super-admin.super-admins.update', $admin->id), [
                'name' => 'Updated Name',
                'email' => $admin->email,
                'is_active' => true,
                'role_type' => 'all_companies',
                'roles' => [],
                'tenants' => [],
            ]);

        $admin->refresh();
        $this->assertTrue(Hash::check('oldpassword', $admin->password));
    }

    /** @test */
    public function it_can_display_show_super_admin_page()
    {
        $admin = SuperAdmin::factory()->create();

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.super-admins.show', $admin->id));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('SuperAdmin/SuperAdmins/Show')
            ->has('superAdmin')
        );
    }

    /** @test */
    public function it_can_toggle_super_admin_status()
    {
        $admin = SuperAdmin::factory()->create(['is_active' => true]);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.super-admins.toggle-status', $admin->id));

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $admin->refresh();
        $this->assertFalse($admin->is_active);
    }

    /** @test */
    public function it_cannot_deactivate_self()
    {
        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.super-admins.toggle-status', $this->superAdmin->id));

        $response->assertRedirect();
        $response->assertSessionHas('error');

        $this->superAdmin->refresh();
        $this->assertTrue($this->superAdmin->is_active);
    }

    /** @test */
    public function it_can_delete_super_admin()
    {
        $admin = SuperAdmin::factory()->create();

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->delete(route('super-admin.super-admins.destroy', $admin->id));

        $response->assertRedirect(route('super-admin.super-admins.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseMissing('super_admins', ['id' => $admin->id]);
    }

    /** @test */
    public function it_cannot_delete_self()
    {
        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->delete(route('super-admin.super-admins.destroy', $this->superAdmin->id));

        $response->assertRedirect();
        $response->assertSessionHas('error');

        $this->assertDatabaseHas('super_admins', ['id' => $this->superAdmin->id]);
    }

    /** @test */
    public function it_requires_view_permission_to_access_index()
    {
        $user = SuperAdmin::factory()->create();

        $response = $this->actingAs($user, 'super_admin')
            ->get(route('super-admin.super-admins.index'));

        $response->assertStatus(403);
    }

    /** @test */
    public function it_requires_create_permission_to_create_super_admin()
    {
        $user = SuperAdmin::factory()->create();
        $user->givePermissionTo('super-admins.view');

        $response = $this->actingAs($user, 'super_admin')
            ->post(route('super-admin.super-admins.store'), [
                'name' => 'Test',
                'email' => 'test@example.com',
                'password' => 'password',
                'password_confirmation' => 'password',
            ]);

        $response->assertStatus(403);
    }

    /** @test */
    public function it_logs_activity_when_creating_super_admin()
    {
        $role = Role::create(['name' => 'Test Role', 'guard_name' => 'super_admin']);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.super-admins.store'), [
                'name' => 'Test Admin',
                'email' => 'test@example.com',
                'password' => 'password123',
                'password_confirmation' => 'password123',
                'is_active' => true,
                'role_type' => 'all_companies',
                'roles' => [$role->id],
                'tenants' => [],
            ]);

        $this->assertDatabaseHas('activity_log', [
            'log_name' => 'super_admin',
            'description' => 'created',
            'subject_type' => SuperAdmin::class,
            'causer_id' => $this->superAdmin->id,
        ]);
    }

    /** @test */
    public function it_logs_activity_when_updating_super_admin()
    {
        $admin = SuperAdmin::factory()->create();

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->put(route('super-admin.super-admins.update', $admin->id), [
                'name' => 'Updated Name',
                'email' => $admin->email,
                'is_active' => true,
                'role_type' => 'all_companies',
                'roles' => [],
                'tenants' => [],
            ]);

        $this->assertDatabaseHas('activity_log', [
            'log_name' => 'super_admin',
            'description' => 'updated',
            'subject_type' => SuperAdmin::class,
            'subject_id' => $admin->id,
            'causer_id' => $this->superAdmin->id,
        ]);
    }

    /** @test */
    public function it_logs_activity_when_deleting_super_admin()
    {
        $admin = SuperAdmin::factory()->create();

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->delete(route('super-admin.super-admins.destroy', $admin->id));

        $this->assertDatabaseHas('activity_log', [
            'log_name' => 'super_admin',
            'description' => 'deleted',
            'subject_type' => SuperAdmin::class,
            'causer_id' => $this->superAdmin->id,
        ]);
    }
}

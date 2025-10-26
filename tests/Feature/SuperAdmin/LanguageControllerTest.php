<?php

namespace Tests\Feature\SuperAdmin;

use App\Models\Language;
use App\Models\SuperAdmin;
use Illuminate\Foundation\Testing\DatabaseTransactions;
use Spatie\Permission\Models\Permission;
use Tests\TestCase;

class LanguageControllerTest extends TestCase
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
        Permission::create(['name' => 'languages.view', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'languages.create', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'languages.edit', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'languages.delete', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'languages.toggle-status', 'guard_name' => 'super_admin']);
        Permission::create(['name' => 'languages.set-default', 'guard_name' => 'super_admin']);

        // Assign all permissions to super admin
        $this->superAdmin->givePermissionTo([
            'languages.view',
            'languages.create',
            'languages.edit',
            'languages.delete',
            'languages.toggle-status',
            'languages.set-default',
        ]);

        // Create a default language
        Language::create([
            'code' => 'en',
            'name' => 'English',
            'native_name' => 'English',
            'flag_code' => 'us',
            'direction' => 'ltr',
            'is_active' => true,
            'is_default' => true,
            'sort_order' => 0,
        ]);
    }

    /** @test */
    public function it_can_display_languages_index_page()
    {
        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.languages.index'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('SuperAdmin/Languages/Index')
            ->has('languages')
        );
    }

    /** @test */
    public function it_can_display_create_language_page()
    {
        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.languages.create'));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('SuperAdmin/Languages/Create')
        );
    }

    /** @test */
    public function it_can_create_language()
    {
        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.languages.store'), [
                'code' => 'ar',
                'name' => 'Arabic',
                'native_name' => 'العربية',
                'flag_code' => 'sa',
                'direction' => 'rtl',
                'is_active' => true,
                'is_default' => false,
                'sort_order' => 10,
            ]);

        $response->assertRedirect(route('super-admin.languages.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseHas('languages', [
            'code' => 'ar',
            'name' => 'Arabic',
            'native_name' => 'العربية',
            'direction' => 'rtl',
            'is_active' => true,
            'is_default' => false,
        ]);
    }

    /** @test */
    public function it_validates_code_is_required()
    {
        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.languages.store'), [
                'code' => '',
                'name' => 'Test',
                'native_name' => 'Test',
            ]);

        $response->assertSessionHasErrors('code');
    }

    /** @test */
    public function it_validates_code_is_unique()
    {
        Language::create([
            'code' => 'fr',
            'name' => 'French',
            'native_name' => 'Français',
            'direction' => 'ltr',
        ]);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.languages.store'), [
                'code' => 'fr',
                'name' => 'French 2',
                'native_name' => 'French 2',
                'direction' => 'ltr',
            ]);

        $response->assertSessionHasErrors('code');
    }

    /** @test */
    public function it_validates_code_matches_iso_pattern()
    {
        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.languages.store'), [
                'code' => 'invalid123',
                'name' => 'Test',
                'native_name' => 'Test',
                'direction' => 'ltr',
            ]);

        $response->assertSessionHasErrors('code');
    }

    /** @test */
    public function it_validates_direction_is_ltr_or_rtl()
    {
        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.languages.store'), [
                'code' => 'de',
                'name' => 'German',
                'native_name' => 'Deutsch',
                'direction' => 'invalid',
            ]);

        $response->assertSessionHasErrors('direction');
    }

    /** @test */
    public function it_can_display_edit_language_page()
    {
        $language = Language::create([
            'code' => 'fr',
            'name' => 'French',
            'native_name' => 'Français',
            'flag_code' => 'fr',
            'direction' => 'ltr',
            'is_active' => true,
            'is_default' => false,
        ]);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->get(route('super-admin.languages.edit', $language->id));

        $response->assertStatus(200);
        $response->assertInertia(fn ($page) => $page
            ->component('SuperAdmin/Languages/Edit')
            ->has('language')
            ->where('language.code', 'fr')
        );
    }

    /** @test */
    public function it_can_update_language()
    {
        $language = Language::create([
            'code' => 'de',
            'name' => 'German',
            'native_name' => 'Deutsch',
            'direction' => 'ltr',
        ]);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->put(route('super-admin.languages.update', $language->id), [
                'code' => 'de',
                'name' => 'Updated German',
                'native_name' => 'Deutsche',
                'flag_code' => 'de',
                'direction' => 'ltr',
                'is_active' => true,
                'is_default' => false,
                'sort_order' => 5,
            ]);

        $response->assertRedirect(route('super-admin.languages.index'));
        $response->assertSessionHas('success');

        $language->refresh();
        $this->assertEquals('Updated German', $language->name);
        $this->assertEquals('Deutsche', $language->native_name);
    }

    /** @test */
    public function it_can_toggle_language_status()
    {
        $language = Language::create([
            'code' => 'es',
            'name' => 'Spanish',
            'native_name' => 'Español',
            'direction' => 'ltr',
            'is_active' => true,
            'is_default' => false,
        ]);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.languages.toggle-status', $language->id));

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $language->refresh();
        $this->assertFalse($language->is_active);
    }

    /** @test */
    public function it_cannot_deactivate_default_language()
    {
        $defaultLanguage = Language::where('is_default', true)->first();

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.languages.toggle-status', $defaultLanguage->id));

        $response->assertRedirect();
        $response->assertSessionHas('error');

        $defaultLanguage->refresh();
        $this->assertTrue($defaultLanguage->is_active);
    }

    /** @test */
    public function it_can_set_language_as_default()
    {
        $newLanguage = Language::create([
            'code' => 'ar',
            'name' => 'Arabic',
            'native_name' => 'العربية',
            'direction' => 'rtl',
            'is_active' => true,
            'is_default' => false,
        ]);

        $oldDefault = Language::where('is_default', true)->first();

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.languages.set-default', $newLanguage->id));

        $response->assertRedirect();
        $response->assertSessionHas('success');

        $newLanguage->refresh();
        $oldDefault->refresh();

        $this->assertTrue($newLanguage->is_default);
        $this->assertFalse($oldDefault->is_default);
    }

    /** @test */
    public function it_can_delete_non_default_language()
    {
        $language = Language::create([
            'code' => 'it',
            'name' => 'Italian',
            'native_name' => 'Italiano',
            'direction' => 'ltr',
            'is_default' => false,
        ]);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->delete(route('super-admin.languages.destroy', $language->id));

        $response->assertRedirect(route('super-admin.languages.index'));
        $response->assertSessionHas('success');

        $this->assertDatabaseMissing('languages', ['id' => $language->id]);
    }

    /** @test */
    public function it_cannot_delete_default_language()
    {
        $defaultLanguage = Language::where('is_default', true)->first();

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->delete(route('super-admin.languages.destroy', $defaultLanguage->id));

        $response->assertRedirect();
        $response->assertSessionHas('error');

        $this->assertDatabaseHas('languages', ['id' => $defaultLanguage->id]);
    }

    /** @test */
    public function it_requires_view_permission_to_access_index()
    {
        $user = SuperAdmin::factory()->create();

        $response = $this->actingAs($user, 'super_admin')
            ->get(route('super-admin.languages.index'));

        $response->assertStatus(403);
    }

    /** @test */
    public function it_requires_create_permission_to_create_language()
    {
        $user = SuperAdmin::factory()->create();
        $user->givePermissionTo('languages.view');

        $response = $this->actingAs($user, 'super_admin')
            ->post(route('super-admin.languages.store'), [
                'code' => 'de',
                'name' => 'German',
                'native_name' => 'Deutsch',
                'direction' => 'ltr',
            ]);

        $response->assertStatus(403);
    }

    /** @test */
    public function it_requires_edit_permission_to_update_language()
    {
        $language = Language::create([
            'code' => 'pt',
            'name' => 'Portuguese',
            'native_name' => 'Português',
            'direction' => 'ltr',
        ]);

        $user = SuperAdmin::factory()->create();
        $user->givePermissionTo('languages.view');

        $response = $this->actingAs($user, 'super_admin')
            ->put(route('super-admin.languages.update', $language->id), [
                'code' => 'pt',
                'name' => 'Updated',
                'native_name' => 'Updated',
                'direction' => 'ltr',
            ]);

        $response->assertStatus(403);
    }

    /** @test */
    public function it_requires_delete_permission_to_delete_language()
    {
        $language = Language::create([
            'code' => 'ru',
            'name' => 'Russian',
            'native_name' => 'Русский',
            'direction' => 'ltr',
            'is_default' => false,
        ]);

        $user = SuperAdmin::factory()->create();
        $user->givePermissionTo('languages.view');

        $response = $this->actingAs($user, 'super_admin')
            ->delete(route('super-admin.languages.destroy', $language->id));

        $response->assertStatus(403);
    }

    /** @test */
    public function it_logs_activity_when_creating_language()
    {
        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.languages.store'), [
                'code' => 'ja',
                'name' => 'Japanese',
                'native_name' => '日本語',
                'direction' => 'ltr',
            ]);

        $this->assertDatabaseHas('activity_log', [
            'log_name' => 'super_admin',
            'description' => 'created',
            'subject_type' => Language::class,
            'causer_id' => $this->superAdmin->id,
        ]);
    }

    /** @test */
    public function it_logs_activity_when_updating_language()
    {
        $language = Language::create([
            'code' => 'ko',
            'name' => 'Korean',
            'native_name' => '한국어',
            'direction' => 'ltr',
        ]);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->put(route('super-admin.languages.update', $language->id), [
                'code' => 'ko',
                'name' => 'Updated Korean',
                'native_name' => '한국어',
                'direction' => 'ltr',
            ]);

        $this->assertDatabaseHas('activity_log', [
            'log_name' => 'super_admin',
            'description' => 'updated',
            'subject_type' => Language::class,
            'subject_id' => $language->id,
            'causer_id' => $this->superAdmin->id,
        ]);
    }

    /** @test */
    public function it_logs_activity_when_deleting_language()
    {
        $language = Language::create([
            'code' => 'zh',
            'name' => 'Chinese',
            'native_name' => '中文',
            'direction' => 'ltr',
            'is_default' => false,
        ]);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->delete(route('super-admin.languages.destroy', $language->id));

        $this->assertDatabaseHas('activity_log', [
            'log_name' => 'super_admin',
            'description' => 'deleted',
            'subject_type' => Language::class,
            'causer_id' => $this->superAdmin->id,
        ]);
    }

    /** @test */
    public function it_automatically_activates_language_when_set_as_default()
    {
        $language = Language::create([
            'code' => 'hi',
            'name' => 'Hindi',
            'native_name' => 'हिन्दी',
            'direction' => 'ltr',
            'is_active' => false,
            'is_default' => false,
        ]);

        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.languages.set-default', $language->id));

        $language->refresh();
        $this->assertTrue($language->is_active);
        $this->assertTrue($language->is_default);
    }

    /** @test */
    public function it_converts_code_to_lowercase()
    {
        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.languages.store'), [
                'code' => 'FR',
                'name' => 'French',
                'native_name' => 'Français',
                'direction' => 'ltr',
            ]);

        $this->assertDatabaseHas('languages', [
            'code' => 'fr',
            'name' => 'French',
        ]);
    }

    /** @test */
    public function it_converts_flag_code_to_lowercase()
    {
        $response = $this->actingAs($this->superAdmin, 'super_admin')
            ->post(route('super-admin.languages.store'), [
                'code' => 'nl',
                'name' => 'Dutch',
                'native_name' => 'Nederlands',
                'flag_code' => 'NL',
                'direction' => 'ltr',
            ]);

        $this->assertDatabaseHas('languages', [
            'code' => 'nl',
            'flag_code' => 'nl',
        ]);
    }
}

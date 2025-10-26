<?php

namespace Tests\Feature;

use App\Models\SuperAdmin;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Spatie\Activitylog\Models\Activity;
use Tests\TestCase;

class PageViewLoggingTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        // Sync permissions for super admin context
        $this->artisan('permissions:sync', ['--context' => 'central']);
    }

    /**
     * Test that page views are logged for SuperAdmin
     */
    public function test_page_view_is_logged_for_super_admin(): void
    {
        // Create a SuperAdmin user
        $superAdmin = SuperAdmin::factory()->create([
            'email' => 'test@superadmin.com',
            'is_active' => true,
        ]);

        // Count existing page_view logs
        $initialCount = Activity::where('log_name', 'page_view')->count();

        // Act as the SuperAdmin and visit a page
        $response = $this->actingAs($superAdmin, 'super_admin')
            ->withHeaders([
                'User-Agent' => 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'X-Forwarded-For' => '192.168.1.100',
                'referer' => 'https://admin.alnisf.group/dashboard',
            ])
            ->get('https://admin.alnisf.group/companies');

        // Assert the request was successful
        $response->assertStatus(200);

        // Assert a new page_view log was created
        $newCount = Activity::where('log_name', 'page_view')->count();
        $this->assertEquals($initialCount + 1, $newCount, 'A page_view log should be created');

        // Get the latest page_view log
        $pageViewLog = Activity::where('log_name', 'page_view')
            ->latest()
            ->first();

        // Assert the log exists
        $this->assertNotNull($pageViewLog, 'Page view log should exist');

        // Assert the log is associated with the correct user
        $this->assertEquals($superAdmin->id, $pageViewLog->causer_id);
        $this->assertEquals(SuperAdmin::class, $pageViewLog->causer_type);

        // Assert the log description contains the page info
        $this->assertStringContainsString('Viewed page:', $pageViewLog->description);

        // Assert properties contain expected information
        $properties = $pageViewLog->properties->toArray();

        // Browser information
        $this->assertArrayHasKey('browser', $properties);
        $this->assertEquals('Chrome', $properties['browser']);

        // Platform information
        $this->assertArrayHasKey('platform', $properties);
        $this->assertEquals('Windows', $properties['platform']);

        // Device information
        $this->assertArrayHasKey('device_type', $properties);
        $this->assertEquals('desktop', $properties['device_type']);

        $this->assertArrayHasKey('is_mobile', $properties);
        $this->assertEquals(false, $properties['is_mobile']);

        $this->assertArrayHasKey('is_desktop', $properties);
        $this->assertEquals(true, $properties['is_desktop']);

        // Request information
        $this->assertArrayHasKey('url', $properties);
        $this->assertStringContainsString('companies', $properties['url']);

        $this->assertArrayHasKey('method', $properties);
        $this->assertEquals('GET', $properties['method']);

        // IP information
        $this->assertArrayHasKey('ip_address', $properties);

        // User agent
        $this->assertArrayHasKey('user_agent', $properties);
        $this->assertStringContainsString('Chrome', $properties['user_agent']);

        // Referrer
        $this->assertArrayHasKey('referrer', $properties);
    }

    /**
     * Test that page views are NOT logged for unauthenticated users
     */
    public function test_page_view_is_not_logged_for_unauthenticated_users(): void
    {
        // Count existing page_view logs
        $initialCount = Activity::where('log_name', 'page_view')->count();

        // Visit login page as unauthenticated user
        $response = $this->get('https://admin.alnisf.group/login');

        // Assert the request was successful
        $response->assertStatus(200);

        // Assert NO new page_view log was created
        $newCount = Activity::where('log_name', 'page_view')->count();
        $this->assertEquals($initialCount, $newCount, 'Page view should NOT be logged for unauthenticated users');
    }

    /**
     * Test that POST requests are NOT logged as page views
     */
    public function test_post_requests_are_not_logged_as_page_views(): void
    {
        // Create a SuperAdmin user
        $superAdmin = SuperAdmin::factory()->create([
            'is_active' => true,
        ]);

        // Count existing page_view logs
        $initialCount = Activity::where('log_name', 'page_view')->count();

        // Make a POST request (form submission)
        $response = $this->actingAs($superAdmin, 'super_admin')
            ->post('https://admin.alnisf.group/companies', [
                'name' => ['en' => 'Test Company'],
                'email' => 'test@company.com',
                'subdomain' => 'testcompany',
            ]);

        // Assert NO new page_view log was created (POST requests shouldn't log page views)
        $newCount = Activity::where('log_name', 'page_view')->count();
        $this->assertEquals($initialCount, $newCount, 'POST requests should NOT be logged as page views');
    }

    /**
     * Test that multiple page visits create multiple logs
     */
    public function test_multiple_page_visits_create_multiple_logs(): void
    {
        // Create a SuperAdmin user
        $superAdmin = SuperAdmin::factory()->create([
            'is_active' => true,
        ]);

        // Count existing page_view logs
        $initialCount = Activity::where('log_name', 'page_view')->count();

        // Visit multiple pages
        $this->actingAs($superAdmin, 'super_admin')
            ->get('https://admin.alnisf.group/companies');

        $this->actingAs($superAdmin, 'super_admin')
            ->get('https://admin.alnisf.group/activity-logs');

        $this->actingAs($superAdmin, 'super_admin')
            ->get('https://admin.alnisf.group/dashboard');

        // Assert 3 new page_view logs were created
        $newCount = Activity::where('log_name', 'page_view')->count();
        $this->assertEquals($initialCount + 3, $newCount, '3 page views should be logged');
    }

    /**
     * Test that mobile device information is captured correctly
     */
    public function test_mobile_device_detection(): void
    {
        // Create a SuperAdmin user
        $superAdmin = SuperAdmin::factory()->create([
            'is_active' => true,
        ]);

        // Act as the SuperAdmin with mobile user agent
        $response = $this->actingAs($superAdmin, 'super_admin')
            ->withHeaders([
                'User-Agent' => 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
            ])
            ->get('https://admin.alnisf.group/companies');

        // Get the latest page_view log
        $pageViewLog = Activity::where('log_name', 'page_view')
            ->latest()
            ->first();

        $properties = $pageViewLog->properties->toArray();

        // Assert mobile detection
        $this->assertEquals('phone', $properties['device_type']);
        $this->assertEquals(true, $properties['is_mobile']);
        $this->assertEquals(true, $properties['is_phone']);
        $this->assertEquals(true, $properties['is_ios']);
        $this->assertEquals(false, $properties['is_android']);
    }
}

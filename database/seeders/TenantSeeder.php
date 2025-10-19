<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Role;

class TenantSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Sync tenant permissions and roles
        $this->command->info('Syncing tenant permissions and roles...');
        Artisan::call('permissions:sync', ['--context' => 'tenant']);
        $this->command->info(Artisan::output());

        // Get tenant email from tenant model
        $tenantEmail = tenant('email');

        // Create default admin user for this tenant
        $admin = User::firstOrCreate(
            ['email' => $tenantEmail],
            [
                'name' => 'Admin',
                'password' => Hash::make('password'), // Default password - should be changed on first login
                'email_verified_at' => now(),
            ]
        );

        // Assign Admin role
        if (!$admin->hasRole('Admin')) {
            $admin->assignRole('Admin');
            $this->command->info('✓ Assigned "Admin" role to default user');
        }

        $this->command->info("✓ Default admin created: {$tenantEmail} / password");
        $this->command->warn('⚠ Please change the default password on first login!');
    }
}

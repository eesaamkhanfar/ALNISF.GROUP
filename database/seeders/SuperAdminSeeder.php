<?php

namespace Database\Seeders;

use App\Models\SuperAdmin;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Spatie\Permission\Models\Role;

class SuperAdminSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // Sync central permissions and roles
        $this->command->info('Syncing central permissions and roles...');
        Artisan::call('permissions:sync', ['--context' => 'central']);
        $this->command->info(Artisan::output());

        try {
            // Wrap user creation + role assignment in transaction for data integrity
            DB::transaction(function () {
                // Create default super admin with access to all companies
                $superAdmin = SuperAdmin::firstOrCreate(
                    ['email' => 'superadmin@gmail.com'],
                    [
                        'name' => 'Super Administrator',
                        'password' => Hash::make('superadmin'),
                        'is_active' => true,
                        'role_type' => 'all_companies',
                    ]
                );

                // Assign Super Admin role
                if (!$superAdmin->hasRole('Super Admin', 'super_admin')) {
                    $superAdmin->assignRole('Super Admin');
                    $this->command->info('✓ Assigned "Super Admin" role');
                }
            });

            $this->command->info('✓ Default super admin created: superadmin@gmail.com / superadmin');
        } catch (\Exception $e) {
            $this->command->error('✗ Failed to create default super admin: ' . $e->getMessage());
            throw $e; // Re-throw to stop seeding on error
        }
    }
}

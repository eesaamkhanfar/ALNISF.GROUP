<?php

namespace App\Models;

use Illuminate\Database\Eloquent\SoftDeletes;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Translatable\HasTranslations;
use Stancl\Tenancy\Database\Models\Tenant as BaseTenant;
use Stancl\Tenancy\Contracts\TenantWithDatabase;
use Stancl\Tenancy\Database\Concerns\HasDatabase;
use Stancl\Tenancy\Database\Concerns\HasDomains;

class Tenant extends BaseTenant implements TenantWithDatabase
{
    use HasDatabase, HasDomains, HasTranslations, SoftDeletes, LogsActivity;

    /**
     * The attributes that are translatable.
     *
     * @var array
     */
    public $translatable = ['name', 'address'];

    /**
     * Custom columns that won't be stored in the data JSON column
     */
    public static function getCustomColumns(): array
    {
        return [
            'id',
            'name',
            'email',
            'phone',
            'address',
            'is_active',
        ];
    }

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'name' => 'array', // Translatable field - stored as JSON
        'address' => 'array', // Translatable field - stored as JSON
        'is_active' => 'boolean',
    ];

    /**
     * Generate a database name with company name included
     */
    public function getDatabaseName(): string
    {
        $prefix = config('tenancy.database.prefix');
        $suffix = config('tenancy.database.suffix');

        // Get the company name from the translatable name field
        $companyName = is_array($this->name) ? ($this->name['en'] ?? reset($this->name)) : $this->name;

        // Sanitize company name: lowercase, replace spaces with underscores, remove special characters
        $sanitizedName = strtolower($companyName);
        $sanitizedName = preg_replace('/[^a-z0-9_]/', '_', $sanitizedName);
        $sanitizedName = preg_replace('/_+/', '_', $sanitizedName); // Remove multiple underscores
        $sanitizedName = trim($sanitizedName, '_'); // Remove leading/trailing underscores

        return $prefix . $sanitizedName . '_' . $this->getTenantKey() . $suffix;
    }

    /**
     * The super admins that have access to this tenant (for specific_companies role).
     */
    public function superAdmins()
    {
        return $this->belongsToMany(SuperAdmin::class, 'super_admin_tenant');
    }

    /**
     * Activity log configuration
     */
    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logAll()
            ->useLogName('tenant');
    }
}

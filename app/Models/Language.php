<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Language extends Model
{
    /**
     * IMPORTANT: Languages are stored in the CENTRAL database and shared across all tenants.
     * This table exists in: sql_alnisf_group (central DB)
     * NOT in tenant databases: sql_alnisf_group_companyname_uuid
     *
     * We use the central connection (mysql) to ensure this model ALWAYS reads from central DB,
     * regardless of whether we're in tenant context or not.
     *
     * Connection name comes from: config('tenancy.database.central_connection') = DB_CONNECTION = 'mysql'
     */
    protected $connection = 'mysql';

    protected $fillable = [
        'code',
        'name',
        'native_name',
        'flag_code',
        'direction',
        'is_active',
        'is_default',
        'sort_order',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'is_default' => 'boolean',
        'sort_order' => 'integer',
    ];

    /**
     * Scope to get only active languages
     */
    public function scopeActive($query)
    {
        return $query->where('is_active', true)->orderBy('sort_order');
    }

    /**
     * Get the default language
     */
    public static function getDefault()
    {
        return static::where('is_default', true)->first();
    }

    /**
     * Get all active languages as associative array for translatable config
     */
    public static function getActiveLocales(): array
    {
        return static::active()
            ->pluck('code')
            ->toArray();
    }
}

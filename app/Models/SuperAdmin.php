<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Spatie\Activitylog\LogOptions;
use Spatie\Activitylog\Traits\LogsActivity;
use Spatie\Permission\Traits\HasRoles;
use Stancl\Tenancy\Database\Concerns\CentralConnection;

class SuperAdmin extends Authenticatable
{
    use HasFactory, Notifiable, CentralConnection, HasRoles, SoftDeletes, LogsActivity;

    /**
     * The guard name for Spatie Permission
     */
    protected $guard_name = 'super_admin';

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'is_active',
        'role_type',
        'avatar',
        'preferences',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'is_active' => 'boolean',
            'preferences' => 'array',
        ];
    }

    /**
     * The tenants that this super admin has access to (for specific_companies role).
     */
    public function tenants()
    {
        return $this->belongsToMany(Tenant::class, 'super_admin_tenant');
    }

    /**
     * Check if this super admin has access to all companies.
     */
    public function hasAccessToAllCompanies(): bool
    {
        return $this->role_type === 'all_companies';
    }

    /**
     * Check if this super admin has access to a specific tenant.
     */
    public function hasAccessToTenant(Tenant $tenant): bool
    {
        if ($this->hasAccessToAllCompanies()) {
            return true;
        }

        return $this->tenants()->where('tenant_id', $tenant->id)->exists();
    }

    /**
     * Activity log configuration
     */
    public function getActivitylogOptions(): LogOptions
    {
        return LogOptions::defaults()
            ->logAll()
            ->logOnlyDirty()
            ->dontSubmitEmptyLogs()
            ->useLogName('super_admin');
    }
}

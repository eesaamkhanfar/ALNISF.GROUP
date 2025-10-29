<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Central App Permissions (Super Admin Panel)
    |--------------------------------------------------------------------------
    |
    | Define permissions for the central application (admin.alnisf.group)
    | Format: 'resource' => ['ability1', 'ability2', ...]
    |
    */
    'central' => [
        'companies' => [
            'view',
            'create',
            'edit',
            'delete',
            'export',
            'import',
            'toggle-status',
            'impersonate',
            'reset-admin-password',
        ],

        'super-admins' => [
            'view',
            'create',
            'edit',
            'delete',
            'toggle-status',
            'assign-roles',
        ],

        'roles' => [
            'view',
            'create',
            'edit',
            'delete',
            'assign-permissions',
        ],

        'permissions' => [
            'view',
            'assign',
        ],

        'global-reports' => [
            'view',
            'export',
        ],

        'global-activity-log' => [
            'view',
            'export',
            'delete',
        ],

        'system-settings' => [
            'view',
            'edit',
        ],

        'languages' => [
            'view',
            'create',
            'edit',
            'delete',
            'toggle-status',
            'set-default',
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Tenant App Permissions (Company Dashboards)
    |--------------------------------------------------------------------------
    |
    | Define permissions for tenant applications ({company}.alnisf.group)
    | Guard: 'tenant'
    | These will be created in each tenant's database with guard_name='tenant'
    |
    */
    'tenant' => [
        'users' => [
            'view',
            'create',
            'edit',
            'delete',
            'export',
            'import',
            'assign-roles',
        ],

        'roles' => [
            'view',
            'create',
            'edit',
            'delete',
            'assign-permissions',
        ],

        'permissions' => [
            'view',
            'assign',
        ],

        'products' => [
            'view',
            'create',
            'edit',
            'delete',
            'export',
            'import',
        ],

        'categories' => [
            'view',
            'create',
            'edit',
            'delete',
        ],

        'invoices' => [
            'view',
            'create',
            'edit',
            'delete',
            'send',
            'export',
            'print',
        ],

        'customers' => [
            'view',
            'create',
            'edit',
            'delete',
            'export',
            'import',
        ],

        'reports' => [
            'view',
            'export',
        ],

        'activity-log' => [
            'view',
            'export',
        ],

        'settings' => [
            'view',
            'edit',
        ],

        'profile' => [
            'view',
            'edit',
        ],
    ],

    /*
    |--------------------------------------------------------------------------
    | Default Roles with Permissions
    |--------------------------------------------------------------------------
    |
    | Define default roles that should be created automatically
    | Format: 'role_name' => ['permission1', 'permission2', ...]
    | Use wildcards: 'companies.*' grants all company permissions
    |
    */
    'default_central_roles' => [
        'Super Admin' => ['*'], // All permissions

        'Company Manager' => [
            'companies.*',
            'global-reports.view',
            'global-activity-log.view',
        ],

        'Support Manager' => [
            'companies.view',
            'companies.impersonate',
            'global-activity-log.view',
        ],
    ],

    'default_tenant_roles' => [
        'Admin' => ['*'], // All permissions in tenant

        'Manager' => [
            'users.view',
            'products.*',
            'categories.*',
            'invoices.*',
            'customers.*',
            'reports.*',
        ],

        'Sales' => [
            'products.view',
            'invoices.*',
            'customers.*',
        ],

        'Viewer' => [
            'products.view',
            'invoices.view',
            'customers.view',
            'reports.view',
        ],
    ],
];

<?php

namespace App\Enums;

/**
 * Permission Constants - Central Place for ALL Tenant Permissions
 *
 * IMPORTANT:
 * - NEVER use magic strings for permissions
 * - ALL tenant permissions MUST be defined here
 * - Format: 'resource.action' (e.g., 'users.view', 'products.create')
 * - When adding new features, add permissions here first
 * - Run: php artisan permissions:sync --context=tenant to sync to database
 *
 * This enum ensures:
 * 1. No typos in permission names
 * 2. Easy to find all permissions in one place
 * 3. IDE autocomplete support
 * 4. Easy refactoring
 * 5. Consistent with Super Admin permission format
 */
enum PermissionEnum: string
{
    // ========================================
    // CATEGORY PERMISSIONS
    // ========================================
    case VIEW_CATEGORIES = 'categories.view';
    case CREATE_CATEGORIES = 'categories.create';
    case EDIT_CATEGORIES = 'categories.edit';
    case DELETE_CATEGORIES = 'categories.delete';

    // ========================================
    // PRODUCT PERMISSIONS
    // ========================================
    case VIEW_PRODUCTS = 'products.view';
    case CREATE_PRODUCTS = 'products.create';
    case EDIT_PRODUCTS = 'products.edit';
    case DELETE_PRODUCTS = 'products.delete';
    case EXPORT_PRODUCTS = 'products.export';
    case IMPORT_PRODUCTS = 'products.import';

    // ========================================
    // INVOICE PERMISSIONS
    // ========================================
    case VIEW_INVOICES = 'invoices.view';
    case CREATE_INVOICES = 'invoices.create';
    case EDIT_INVOICES = 'invoices.edit';
    case DELETE_INVOICES = 'invoices.delete';
    case SEND_INVOICES = 'invoices.send';
    case EXPORT_INVOICES = 'invoices.export';
    case PRINT_INVOICES = 'invoices.print';

    // ========================================
    // CUSTOMER PERMISSIONS
    // ========================================
    case VIEW_CUSTOMERS = 'customers.view';
    case CREATE_CUSTOMERS = 'customers.create';
    case EDIT_CUSTOMERS = 'customers.edit';
    case DELETE_CUSTOMERS = 'customers.delete';
    case EXPORT_CUSTOMERS = 'customers.export';
    case IMPORT_CUSTOMERS = 'customers.import';

    // ========================================
    // USER MANAGEMENT PERMISSIONS
    // ========================================
    case VIEW_USERS = 'users.view';
    case CREATE_USERS = 'users.create';
    case EDIT_USERS = 'users.edit';
    case DELETE_USERS = 'users.delete';
    case EXPORT_USERS = 'users.export';
    case IMPORT_USERS = 'users.import';
    case ASSIGN_ROLES = 'users.assign-roles';

    // ========================================
    // ROLE & PERMISSION MANAGEMENT
    // ========================================
    case VIEW_ROLES = 'roles.view';
    case CREATE_ROLES = 'roles.create';
    case EDIT_ROLES = 'roles.edit';
    case DELETE_ROLES = 'roles.delete';
    case ASSIGN_PERMISSIONS = 'roles.assign-permissions';
    case VIEW_PERMISSIONS = 'permissions.view';
    case ASSIGN_PERMISSION = 'permissions.assign';

    // ========================================
    // ACTIVITY LOG PERMISSIONS
    // ========================================
    case VIEW_ACTIVITY_LOG = 'activity-log.view';
    case EXPORT_ACTIVITY_LOG = 'activity-log.export';

    // ========================================
    // SETTINGS PERMISSIONS
    // ========================================
    case VIEW_SETTINGS = 'settings.view';
    case EDIT_SETTINGS = 'settings.edit';

    // ========================================
    // PROFILE PERMISSIONS
    // ========================================
    case VIEW_PROFILE = 'profile.view';
    case EDIT_PROFILE = 'profile.edit';

    // ========================================
    // REPORT PERMISSIONS
    // ========================================
    case VIEW_REPORTS = 'reports.view';
    case EXPORT_REPORTS = 'reports.export';

    /**
     * Get all permission values as an array
     *
     * @return array<string>
     */
    public static function values(): array
    {
        return array_column(self::cases(), 'value');
    }

    /**
     * Get all permissions grouped by category
     *
     * @return array<string, array<string>>
     */
    public static function grouped(): array
    {
        return [
            'Categories' => [
                self::VIEW_CATEGORIES->value,
                self::CREATE_CATEGORIES->value,
                self::EDIT_CATEGORIES->value,
                self::DELETE_CATEGORIES->value,
            ],
            'Products' => [
                self::VIEW_PRODUCTS->value,
                self::CREATE_PRODUCTS->value,
                self::EDIT_PRODUCTS->value,
                self::DELETE_PRODUCTS->value,
                self::EXPORT_PRODUCTS->value,
                self::IMPORT_PRODUCTS->value,
            ],
            'Invoices' => [
                self::VIEW_INVOICES->value,
                self::CREATE_INVOICES->value,
                self::EDIT_INVOICES->value,
                self::DELETE_INVOICES->value,
                self::SEND_INVOICES->value,
                self::EXPORT_INVOICES->value,
                self::PRINT_INVOICES->value,
            ],
            'Customers' => [
                self::VIEW_CUSTOMERS->value,
                self::CREATE_CUSTOMERS->value,
                self::EDIT_CUSTOMERS->value,
                self::DELETE_CUSTOMERS->value,
                self::EXPORT_CUSTOMERS->value,
                self::IMPORT_CUSTOMERS->value,
            ],
            'Users' => [
                self::VIEW_USERS->value,
                self::CREATE_USERS->value,
                self::EDIT_USERS->value,
                self::DELETE_USERS->value,
                self::EXPORT_USERS->value,
                self::IMPORT_USERS->value,
                self::ASSIGN_ROLES->value,
            ],
            'Roles & Permissions' => [
                self::VIEW_ROLES->value,
                self::CREATE_ROLES->value,
                self::EDIT_ROLES->value,
                self::DELETE_ROLES->value,
                self::ASSIGN_PERMISSIONS->value,
                self::VIEW_PERMISSIONS->value,
                self::ASSIGN_PERMISSION->value,
            ],
            'Activity Log' => [
                self::VIEW_ACTIVITY_LOG->value,
                self::EXPORT_ACTIVITY_LOG->value,
            ],
            'Settings' => [
                self::VIEW_SETTINGS->value,
                self::EDIT_SETTINGS->value,
            ],
            'Profile' => [
                self::VIEW_PROFILE->value,
                self::EDIT_PROFILE->value,
            ],
            'Reports' => [
                self::VIEW_REPORTS->value,
                self::EXPORT_REPORTS->value,
            ],
        ];
    }

    /**
     * Get permission label for display
     */
    public function label(): string
    {
        return ucwords($this->value);
    }

    /**
     * Get permission description
     */
    public function description(): string
    {
        return match($this) {
            // Categories
            self::VIEW_CATEGORIES => 'Can view all categories',
            self::CREATE_CATEGORIES => 'Can create new categories',
            self::EDIT_CATEGORIES => 'Can edit existing categories',
            self::DELETE_CATEGORIES => 'Can delete categories',

            // Products
            self::VIEW_PRODUCTS => 'Can view all products',
            self::CREATE_PRODUCTS => 'Can create new products',
            self::EDIT_PRODUCTS => 'Can edit existing products',
            self::DELETE_PRODUCTS => 'Can delete products',
            self::EXPORT_PRODUCTS => 'Can export products',
            self::IMPORT_PRODUCTS => 'Can import products',

            // Invoices
            self::VIEW_INVOICES => 'Can view all invoices',
            self::CREATE_INVOICES => 'Can create new invoices',
            self::EDIT_INVOICES => 'Can edit existing invoices',
            self::DELETE_INVOICES => 'Can delete invoices',
            self::SEND_INVOICES => 'Can send invoices to customers',
            self::EXPORT_INVOICES => 'Can export invoices',
            self::PRINT_INVOICES => 'Can print invoices',

            // Customers
            self::VIEW_CUSTOMERS => 'Can view all customers',
            self::CREATE_CUSTOMERS => 'Can create new customers',
            self::EDIT_CUSTOMERS => 'Can edit existing customers',
            self::DELETE_CUSTOMERS => 'Can delete customers',
            self::EXPORT_CUSTOMERS => 'Can export customers',
            self::IMPORT_CUSTOMERS => 'Can import customers',

            // Users
            self::VIEW_USERS => 'Can view all users in the company',
            self::CREATE_USERS => 'Can create new users',
            self::EDIT_USERS => 'Can edit existing users',
            self::DELETE_USERS => 'Can delete users',
            self::EXPORT_USERS => 'Can export users',
            self::IMPORT_USERS => 'Can import users',
            self::ASSIGN_ROLES => 'Can assign roles to users',

            // Roles & Permissions
            self::VIEW_ROLES => 'Can view all roles',
            self::CREATE_ROLES => 'Can create new roles',
            self::EDIT_ROLES => 'Can edit existing roles',
            self::DELETE_ROLES => 'Can delete roles',
            self::ASSIGN_PERMISSIONS => 'Can assign permissions to roles',
            self::VIEW_PERMISSIONS => 'Can view all available permissions',
            self::ASSIGN_PERMISSION => 'Can assign individual permissions',

            // Activity Log
            self::VIEW_ACTIVITY_LOG => 'Can view activity logs',
            self::EXPORT_ACTIVITY_LOG => 'Can export activity logs',

            // Settings
            self::VIEW_SETTINGS => 'Can view company settings',
            self::EDIT_SETTINGS => 'Can edit company settings',

            // Profile
            self::VIEW_PROFILE => 'Can view profile',
            self::EDIT_PROFILE => 'Can edit profile',

            // Reports
            self::VIEW_REPORTS => 'Can view reports and analytics',
            self::EXPORT_REPORTS => 'Can export reports',
        };
    }

    /**
     * Get the category/group this permission belongs to
     */
    public function category(): string
    {
        return match($this) {
            self::VIEW_CATEGORIES,
            self::CREATE_CATEGORIES,
            self::EDIT_CATEGORIES,
            self::DELETE_CATEGORIES => 'Categories',

            self::VIEW_PRODUCTS,
            self::CREATE_PRODUCTS,
            self::EDIT_PRODUCTS,
            self::DELETE_PRODUCTS,
            self::EXPORT_PRODUCTS,
            self::IMPORT_PRODUCTS => 'Products',

            self::VIEW_INVOICES,
            self::CREATE_INVOICES,
            self::EDIT_INVOICES,
            self::DELETE_INVOICES,
            self::SEND_INVOICES,
            self::EXPORT_INVOICES,
            self::PRINT_INVOICES => 'Invoices',

            self::VIEW_CUSTOMERS,
            self::CREATE_CUSTOMERS,
            self::EDIT_CUSTOMERS,
            self::DELETE_CUSTOMERS,
            self::EXPORT_CUSTOMERS,
            self::IMPORT_CUSTOMERS => 'Customers',

            self::VIEW_USERS,
            self::CREATE_USERS,
            self::EDIT_USERS,
            self::DELETE_USERS,
            self::EXPORT_USERS,
            self::IMPORT_USERS,
            self::ASSIGN_ROLES => 'Users',

            self::VIEW_ROLES,
            self::CREATE_ROLES,
            self::EDIT_ROLES,
            self::DELETE_ROLES,
            self::ASSIGN_PERMISSIONS,
            self::VIEW_PERMISSIONS,
            self::ASSIGN_PERMISSION => 'Roles & Permissions',

            self::VIEW_ACTIVITY_LOG,
            self::EXPORT_ACTIVITY_LOG => 'Activity Log',

            self::VIEW_SETTINGS,
            self::EDIT_SETTINGS => 'Settings',

            self::VIEW_PROFILE,
            self::EDIT_PROFILE => 'Profile',

            self::VIEW_REPORTS,
            self::EXPORT_REPORTS => 'Reports',
        };
    }
}

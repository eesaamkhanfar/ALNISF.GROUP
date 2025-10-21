<?php

namespace App\Enums;

/**
 * Permission Constants - Central Place for ALL Permissions
 *
 * IMPORTANT:
 * - NEVER use magic strings for permissions
 * - ALL permissions MUST be defined here
 * - When adding new features, add permissions here first
 * - Run: php artisan db:seed --class=PermissionSeeder to sync to database
 *
 * This enum ensures:
 * 1. No typos in permission names
 * 2. Easy to find all permissions in one place
 * 3. IDE autocomplete support
 * 4. Easy refactoring
 */
enum PermissionEnum: string
{
    // ========================================
    // CATEGORY PERMISSIONS
    // ========================================
    case VIEW_CATEGORIES = 'view categories';
    case CREATE_CATEGORIES = 'create categories';
    case EDIT_CATEGORIES = 'edit categories';
    case DELETE_CATEGORIES = 'delete categories';
    case MANAGE_CATEGORIES = 'manage categories'; // Full category management

    // ========================================
    // PRODUCT PERMISSIONS (Future)
    // ========================================
    case VIEW_PRODUCTS = 'view products';
    case CREATE_PRODUCTS = 'create products';
    case EDIT_PRODUCTS = 'edit products';
    case DELETE_PRODUCTS = 'delete products';
    case MANAGE_PRODUCTS = 'manage products'; // Full product management
    case PUBLISH_PRODUCTS = 'publish products';
    case UNPUBLISH_PRODUCTS = 'unpublish products';

    // ========================================
    // ORDER PERMISSIONS (Future)
    // ========================================
    case VIEW_ORDERS = 'view orders';
    case CREATE_ORDERS = 'create orders';
    case EDIT_ORDERS = 'edit orders';
    case DELETE_ORDERS = 'delete orders';
    case MANAGE_ORDERS = 'manage orders';
    case PROCESS_ORDERS = 'process orders';
    case CANCEL_ORDERS = 'cancel orders';
    case REFUND_ORDERS = 'refund orders';

    // ========================================
    // USER MANAGEMENT PERMISSIONS
    // ========================================
    case VIEW_USERS = 'view users';
    case CREATE_USERS = 'create users';
    case EDIT_USERS = 'edit users';
    case DELETE_USERS = 'delete users';
    case MANAGE_USERS = 'manage users';
    case ASSIGN_ROLES = 'assign roles';

    // ========================================
    // ROLE & PERMISSION MANAGEMENT
    // ========================================
    case VIEW_ROLES = 'view roles';
    case CREATE_ROLES = 'create roles';
    case EDIT_ROLES = 'edit roles';
    case DELETE_ROLES = 'delete roles';
    case MANAGE_ROLES = 'manage roles';
    case VIEW_PERMISSIONS = 'view permissions';
    case ASSIGN_PERMISSIONS = 'assign permissions';

    // ========================================
    // ACTIVITY LOG PERMISSIONS
    // ========================================
    case VIEW_ACTIVITY_LOG = 'view activity log';
    case DELETE_ACTIVITY_LOG = 'delete activity log';
    case EXPORT_ACTIVITY_LOG = 'export activity log';

    // ========================================
    // VENDOR/COMPANY SETTINGS PERMISSIONS
    // ========================================
    case VIEW_COMPANY_SETTINGS = 'view company settings';
    case EDIT_COMPANY_SETTINGS = 'edit company settings';
    case MANAGE_COMPANY_SETTINGS = 'manage company settings';

    // ========================================
    // REPORT PERMISSIONS
    // ========================================
    case VIEW_REPORTS = 'view reports';
    case EXPORT_REPORTS = 'export reports';
    case CREATE_REPORTS = 'create reports';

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
                self::MANAGE_CATEGORIES->value,
            ],
            'Products' => [
                self::VIEW_PRODUCTS->value,
                self::CREATE_PRODUCTS->value,
                self::EDIT_PRODUCTS->value,
                self::DELETE_PRODUCTS->value,
                self::MANAGE_PRODUCTS->value,
                self::PUBLISH_PRODUCTS->value,
                self::UNPUBLISH_PRODUCTS->value,
            ],
            'Orders' => [
                self::VIEW_ORDERS->value,
                self::CREATE_ORDERS->value,
                self::EDIT_ORDERS->value,
                self::DELETE_ORDERS->value,
                self::MANAGE_ORDERS->value,
                self::PROCESS_ORDERS->value,
                self::CANCEL_ORDERS->value,
                self::REFUND_ORDERS->value,
            ],
            'Users' => [
                self::VIEW_USERS->value,
                self::CREATE_USERS->value,
                self::EDIT_USERS->value,
                self::DELETE_USERS->value,
                self::MANAGE_USERS->value,
                self::ASSIGN_ROLES->value,
            ],
            'Roles & Permissions' => [
                self::VIEW_ROLES->value,
                self::CREATE_ROLES->value,
                self::EDIT_ROLES->value,
                self::DELETE_ROLES->value,
                self::MANAGE_ROLES->value,
                self::VIEW_PERMISSIONS->value,
                self::ASSIGN_PERMISSIONS->value,
            ],
            'Activity Log' => [
                self::VIEW_ACTIVITY_LOG->value,
                self::DELETE_ACTIVITY_LOG->value,
                self::EXPORT_ACTIVITY_LOG->value,
            ],
            'Company Settings' => [
                self::VIEW_COMPANY_SETTINGS->value,
                self::EDIT_COMPANY_SETTINGS->value,
                self::MANAGE_COMPANY_SETTINGS->value,
            ],
            'Reports' => [
                self::VIEW_REPORTS->value,
                self::EXPORT_REPORTS->value,
                self::CREATE_REPORTS->value,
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
            self::VIEW_CATEGORIES => 'Can view all categories in the system',
            self::CREATE_CATEGORIES => 'Can create new categories',
            self::EDIT_CATEGORIES => 'Can edit existing categories',
            self::DELETE_CATEGORIES => 'Can delete categories',
            self::MANAGE_CATEGORIES => 'Full access to manage categories (view, create, edit, delete)',

            // Products
            self::VIEW_PRODUCTS => 'Can view all products',
            self::CREATE_PRODUCTS => 'Can create new products',
            self::EDIT_PRODUCTS => 'Can edit existing products',
            self::DELETE_PRODUCTS => 'Can delete products',
            self::MANAGE_PRODUCTS => 'Full access to manage products',
            self::PUBLISH_PRODUCTS => 'Can publish products to make them visible',
            self::UNPUBLISH_PRODUCTS => 'Can unpublish products to hide them',

            // Orders
            self::VIEW_ORDERS => 'Can view all orders',
            self::CREATE_ORDERS => 'Can create new orders',
            self::EDIT_ORDERS => 'Can edit existing orders',
            self::DELETE_ORDERS => 'Can delete orders',
            self::MANAGE_ORDERS => 'Full access to manage orders',
            self::PROCESS_ORDERS => 'Can process and fulfill orders',
            self::CANCEL_ORDERS => 'Can cancel orders',
            self::REFUND_ORDERS => 'Can issue refunds for orders',

            // Users
            self::VIEW_USERS => 'Can view all users in the company',
            self::CREATE_USERS => 'Can create new users',
            self::EDIT_USERS => 'Can edit existing users',
            self::DELETE_USERS => 'Can delete users',
            self::MANAGE_USERS => 'Full access to manage users',
            self::ASSIGN_ROLES => 'Can assign roles to users',

            // Roles & Permissions
            self::VIEW_ROLES => 'Can view all roles',
            self::CREATE_ROLES => 'Can create new roles',
            self::EDIT_ROLES => 'Can edit existing roles',
            self::DELETE_ROLES => 'Can delete roles',
            self::MANAGE_ROLES => 'Full access to manage roles',
            self::VIEW_PERMISSIONS => 'Can view all available permissions',
            self::ASSIGN_PERMISSIONS => 'Can assign permissions to roles',

            // Activity Log
            self::VIEW_ACTIVITY_LOG => 'Can view activity logs',
            self::DELETE_ACTIVITY_LOG => 'Can delete activity log entries',
            self::EXPORT_ACTIVITY_LOG => 'Can export activity logs',

            // Company Settings
            self::VIEW_COMPANY_SETTINGS => 'Can view company settings',
            self::EDIT_COMPANY_SETTINGS => 'Can edit company settings',
            self::MANAGE_COMPANY_SETTINGS => 'Full access to manage company settings',

            // Reports
            self::VIEW_REPORTS => 'Can view reports and analytics',
            self::EXPORT_REPORTS => 'Can export reports',
            self::CREATE_REPORTS => 'Can create custom reports',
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
            self::DELETE_CATEGORIES,
            self::MANAGE_CATEGORIES => 'Categories',

            self::VIEW_PRODUCTS,
            self::CREATE_PRODUCTS,
            self::EDIT_PRODUCTS,
            self::DELETE_PRODUCTS,
            self::MANAGE_PRODUCTS,
            self::PUBLISH_PRODUCTS,
            self::UNPUBLISH_PRODUCTS => 'Products',

            self::VIEW_ORDERS,
            self::CREATE_ORDERS,
            self::EDIT_ORDERS,
            self::DELETE_ORDERS,
            self::MANAGE_ORDERS,
            self::PROCESS_ORDERS,
            self::CANCEL_ORDERS,
            self::REFUND_ORDERS => 'Orders',

            self::VIEW_USERS,
            self::CREATE_USERS,
            self::EDIT_USERS,
            self::DELETE_USERS,
            self::MANAGE_USERS,
            self::ASSIGN_ROLES => 'Users',

            self::VIEW_ROLES,
            self::CREATE_ROLES,
            self::EDIT_ROLES,
            self::DELETE_ROLES,
            self::MANAGE_ROLES,
            self::VIEW_PERMISSIONS,
            self::ASSIGN_PERMISSIONS => 'Roles & Permissions',

            self::VIEW_ACTIVITY_LOG,
            self::DELETE_ACTIVITY_LOG,
            self::EXPORT_ACTIVITY_LOG => 'Activity Log',

            self::VIEW_COMPANY_SETTINGS,
            self::EDIT_COMPANY_SETTINGS,
            self::MANAGE_COMPANY_SETTINGS => 'Company Settings',

            self::VIEW_REPORTS,
            self::EXPORT_REPORTS,
            self::CREATE_REPORTS => 'Reports',
        };
    }
}

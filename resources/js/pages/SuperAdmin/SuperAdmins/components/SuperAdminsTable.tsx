import { useMemo, useEffect } from 'react';
import { useReactTable, getCoreRowModel, ColumnDef } from '@tanstack/react-table';
import { useIntl } from 'react-intl';
import { Link, router } from '@inertiajs/react';
import { KTCard, KTCardBody, KTIcon } from '@/_metronic/helpers';
import * as superAdminRoutes from '@/routes/super-admin/super-admins';
import { exportToCSV, exportToExcel, exportToPDF } from '@/utils/export';
import { logExport } from '@/utils/logExport';
import { MenuComponent } from '@/_metronic/assets/ts/components';

interface Role {
    id: number;
    name: string;
}

export interface SuperAdmin {
    id: number;
    name: string;
    email: string;
    is_active: boolean;
    role_type: 'all_companies' | 'specific_companies';
    roles: Role[];
    tenants_count: number | null;
    created_at: string;
}

interface Props {
    superAdmins: SuperAdmin[];
    pagination: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
    };
    search: string;
    status: string;
    roleType: string;
    onSearch: (value: string) => void;
    onStatusChange: (value: string) => void;
    onRoleTypeChange: (value: string) => void;
    onToggleStatus: (id: number) => void;
    onDelete: (id: number, name: string) => void;
}

export const SuperAdminsTable: React.FC<Props> = ({
    superAdmins,
    pagination,
    search,
    status,
    roleType,
    onSearch,
    onStatusChange,
    onRoleTypeChange,
    onToggleStatus,
    onDelete,
}) => {
    const intl = useIntl();

    // Initialize Metronic dropdown menus
    useEffect(() => {
        MenuComponent.reinitialization();
    }, [superAdmins]);

    const columns = useMemo<ColumnDef<SuperAdmin>[]>(
        () => [
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.NAME' }),
                accessorKey: 'name',
                cell: (info) => {
                    const admin = info.row.original;
                    return (
                        <div className='d-flex flex-column'>
                            <Link
                                href={superAdminRoutes.show(admin.id).url}
                                className='text-gray-800 text-hover-primary mb-1 fw-bolder'
                            >
                                {admin.name}
                            </Link>
                            <span className='text-muted fs-7'>{admin.email}</span>
                        </div>
                    );
                },
            },
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ROLES' }),
                id: 'roles',
                cell: (info) => {
                    const admin = info.row.original;
                    return (
                        <div className='d-flex flex-wrap gap-1'>
                            {admin.roles.length > 0 ? (
                                admin.roles.map((role) => (
                                    <span key={role.id} className='badge badge-light-primary'>
                                        {role.name}
                                    </span>
                                ))
                            ) : (
                                <span className='text-muted'>
                                    {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.NO_ROLES' })}
                                </span>
                            )}
                        </div>
                    );
                },
            },
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ROLE_TYPE' }),
                accessorKey: 'role_type',
                cell: (info) => {
                    const admin = info.row.original;
                    const isAllCompanies = admin.role_type === 'all_companies';
                    return (
                        <div className='d-flex flex-column'>
                            <span
                                className={`badge ${
                                    isAllCompanies ? 'badge-light-success' : 'badge-light-info'
                                }`}
                            >
                                {intl.formatMessage({
                                    id: isAllCompanies
                                        ? 'SUPERADMIN.SUPER_ADMINS.ALL_COMPANIES'
                                        : 'SUPERADMIN.SUPER_ADMINS.SPECIFIC_COMPANIES',
                                })}
                            </span>
                            {admin.tenants_count !== null && (
                                <span className='text-muted fs-7 mt-1'>
                                    {intl.formatMessage(
                                        { id: 'SUPERADMIN.SUPER_ADMINS.COMPANIES_COUNT' },
                                        { count: admin.tenants_count }
                                    )}
                                </span>
                            )}
                        </div>
                    );
                },
            },
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.STATUS' }),
                id: 'status',
                cell: (info) => {
                    const admin = info.row.original;
                    return (
                        <div className='d-flex align-items-center gap-2'>
                            <span
                                className={`badge ${
                                    admin.is_active ? 'badge-light-success' : 'badge-light-danger'
                                }`}
                            >
                                {intl.formatMessage({
                                    id: admin.is_active
                                        ? 'SUPERADMIN.SUPER_ADMINS.ACTIVE'
                                        : 'SUPERADMIN.SUPER_ADMINS.INACTIVE',
                                })}
                            </span>
                            <button
                                className='btn btn-icon btn-sm btn-light btn-active-light-primary'
                                onClick={() => onToggleStatus(admin.id)}
                                title={intl.formatMessage({
                                    id: admin.is_active
                                        ? 'SUPERADMIN.SUPER_ADMINS.DEACTIVATE'
                                        : 'SUPERADMIN.SUPER_ADMINS.ACTIVATE',
                                })}
                            >
                                <KTIcon
                                    iconName={admin.is_active ? 'cross-circle' : 'check-circle'}
                                    className='fs-3'
                                />
                            </button>
                        </div>
                    );
                },
            },
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.CREATED' }),
                accessorKey: 'created_at',
                cell: (info) => new Date(info.getValue() as string).toLocaleDateString(),
            },
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ACTIONS' }),
                id: 'actions',
                cell: (info) => {
                    const admin = info.row.original;
                    return (
                        <div className='text-end'>
                            {/* View */}
                            <Link
                                href={superAdminRoutes.show(admin.id).url}
                                className='btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1'
                                title={intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.VIEW' })}
                            >
                                <KTIcon iconName='eye' className='fs-3' />
                            </Link>

                            {/* Edit */}
                            <Link
                                href={superAdminRoutes.edit(admin.id).url}
                                className='btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1'
                                title={intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.EDIT' })}
                            >
                                <KTIcon iconName='pencil' className='fs-3' />
                            </Link>

                            {/* Delete */}
                            <button
                                onClick={() => onDelete(admin.id, admin.name)}
                                className='btn btn-icon btn-bg-light btn-active-color-danger btn-sm'
                                title={intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.DELETE' })}
                            >
                                <KTIcon iconName='trash' className='fs-3' />
                            </button>
                        </div>
                    );
                },
            },
        ],
        [intl, onToggleStatus, onDelete]
    );

    const data = useMemo(() => superAdmins, [superAdmins]);
    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    const handleExportPDF = () => {
        const exportData = superAdmins.map((admin) => ({
            name: admin.name,
            email: admin.email,
            roles: admin.roles.map((r) => r.name).join(', ') || '-',
            role_type: admin.role_type === 'all_companies' ? 'All Companies' : 'Specific Companies',
            companies_count: admin.tenants_count?.toString() || 'All',
            status: admin.is_active ? 'Active' : 'Inactive',
            created: new Date(admin.created_at).toLocaleDateString(),
        }));

        exportToPDF({
            filename: 'super-admins',
            title: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.LIST' }),
            columns: [
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.NAME' }), key: 'name' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.EMAIL' }), key: 'email' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ROLES' }), key: 'roles' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ROLE_TYPE' }), key: 'role_type' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.COMPANIES' }), key: 'companies_count' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.STATUS' }), key: 'status' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.CREATED' }), key: 'created' },
            ],
            data: exportData,
            orientation: 'landscape',
        });

        logExport({
            module: 'super-admins',
            format: 'pdf',
            recordCount: superAdmins.length,
            filters: { search, status, roleType },
        });
    };

    const handleExportExcel = () => {
        const exportData = superAdmins.map((admin) => ({
            name: admin.name,
            email: admin.email,
            roles: admin.roles.map((r) => r.name).join(', ') || '-',
            role_type: admin.role_type === 'all_companies' ? 'All Companies' : 'Specific Companies',
            companies_count: admin.tenants_count?.toString() || 'All',
            status: admin.is_active ? 'Active' : 'Inactive',
            created: new Date(admin.created_at).toLocaleDateString(),
        }));

        exportToExcel({
            filename: 'super-admins',
            title: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.LIST' }),
            columns: [
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.NAME' }), key: 'name', width: 20 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.EMAIL' }), key: 'email', width: 25 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ROLES' }), key: 'roles', width: 20 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ROLE_TYPE' }), key: 'role_type', width: 20 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.COMPANIES' }), key: 'companies_count', width: 15 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.STATUS' }), key: 'status', width: 12 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.CREATED' }), key: 'created', width: 15 },
            ],
            data: exportData,
        });

        logExport({
            module: 'super-admins',
            format: 'excel',
            recordCount: superAdmins.length,
            filters: { search, status, roleType },
        });
    };

    const handleExportCSV = () => {
        const exportData = superAdmins.map((admin) => ({
            name: admin.name,
            email: admin.email,
            roles: admin.roles.map((r) => r.name).join(', ') || '-',
            role_type: admin.role_type === 'all_companies' ? 'All Companies' : 'Specific Companies',
            companies_count: admin.tenants_count?.toString() || 'All',
            status: admin.is_active ? 'Active' : 'Inactive',
            created: new Date(admin.created_at).toLocaleDateString(),
        }));

        exportToCSV({
            filename: 'super-admins',
            columns: [
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.NAME' }), key: 'name' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.EMAIL' }), key: 'email' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ROLES' }), key: 'roles' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ROLE_TYPE' }), key: 'role_type' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.COMPANIES' }), key: 'companies_count' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.STATUS' }), key: 'status' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.CREATED' }), key: 'created' },
            ],
            data: exportData,
        });

        logExport({
            module: 'super-admins',
            format: 'csv',
            recordCount: superAdmins.length,
            filters: { search, status, roleType },
        });
    };

    return (
        <KTCard>
            {/* Header */}
            <div className='card-header border-0 pt-6'>
                <div className='card-title'>
                    {/* Search */}
                    <div className='d-flex align-items-center position-relative my-1'>
                        <KTIcon iconName='magnifier' className='fs-1 position-absolute ms-6' />
                        <input
                            type='text'
                            className='form-control form-control-solid w-250px ps-14'
                            placeholder={intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.SEARCH_PLACEHOLDER' })}
                            value={search}
                            onChange={(e) => onSearch(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && router.get(superAdminRoutes.index().url, { search, status, role_type: roleType }, { preserveState: true, replace: true })}
                        />
                    </div>
                </div>

                <div className='card-toolbar'>
                    <div className='d-flex justify-content-end align-items-center gap-3'>
                        {/* Status Filter */}
                        <select
                            className='form-select form-select-solid w-150px'
                            value={status}
                            onChange={(e) => onStatusChange(e.target.value)}
                        >
                            <option value=''>{intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ALL_STATUS' })}</option>
                            <option value='active'>{intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ACTIVE' })}</option>
                            <option value='inactive'>{intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.INACTIVE' })}</option>
                        </select>

                        {/* Role Type Filter */}
                        <select
                            className='form-select form-select-solid w-200px'
                            value={roleType}
                            onChange={(e) => onRoleTypeChange(e.target.value)}
                        >
                            <option value=''>{intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ALL_ROLE_TYPES' })}</option>
                            <option value='all_companies'>{intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ALL_COMPANIES' })}</option>
                            <option value='specific_companies'>{intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.SPECIFIC_COMPANIES' })}</option>
                        </select>

                        {/* Export Dropdown */}
                        <div className='btn-group'>
                            <button
                                type='button'
                                className='btn btn-light-primary dropdown-toggle'
                                data-bs-toggle='dropdown'
                                aria-expanded='false'
                            >
                                <KTIcon iconName='exit-down' className='fs-2' />
                                {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.EXPORT' })}
                            </button>
                            <ul className='dropdown-menu'>
                                <li>
                                    <a className='dropdown-item' href='#' onClick={(e) => { e.preventDefault(); handleExportPDF(); }}>
                                        <KTIcon iconName='file' className='fs-3 me-2' />
                                        {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.EXPORT_PDF' })}
                                    </a>
                                </li>
                                <li>
                                    <a className='dropdown-item' href='#' onClick={(e) => { e.preventDefault(); handleExportExcel(); }}>
                                        <KTIcon iconName='file-down' className='fs-3 me-2' />
                                        {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.EXPORT_EXCEL' })}
                                    </a>
                                </li>
                                <li>
                                    <a className='dropdown-item' href='#' onClick={(e) => { e.preventDefault(); handleExportCSV(); }}>
                                        <KTIcon iconName='abstract-26' className='fs-3 me-2' />
                                        {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.EXPORT_CSV' })}
                                    </a>
                                </li>
                            </ul>
                        </div>

                        {/* Add Super Admin Button */}
                        <Link href={superAdminRoutes.create().url} className='btn btn-primary'>
                            <KTIcon iconName='plus' className='fs-2' />
                            {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ADD_ADMIN' })}
                        </Link>
                    </div>
                </div>
            </div>

            {/* Table Body */}
            <KTCardBody className='py-4'>
                <div className='table-responsive'>
                    <table className='table align-middle table-row-dashed fs-6 gy-5'>
                        <thead>
                            {table.getHeaderGroups().map((headerGroup) => (
                                <tr key={headerGroup.id} className='text-start text-muted fw-bolder fs-7 text-uppercase gs-0'>
                                    {headerGroup.headers.map((header) => (
                                        <th key={header.id} className='min-w-125px'>
                                            {header.isPlaceholder ? null : header.column.columnDef.header}
                                        </th>
                                    ))}
                                </tr>
                            ))}
                        </thead>
                        <tbody className='text-gray-600 fw-bold'>
                            {table.getRowModel().rows.length > 0 ? (
                                table.getRowModel().rows.map((row) => (
                                    <tr key={row.id}>
                                        {row.getVisibleCells().map((cell) => (
                                            <td key={cell.id}>
                                                {typeof cell.column.columnDef.cell === 'function'
                                                    ? cell.column.columnDef.cell(cell.getContext())
                                                    : cell.getValue()}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={columns.length}>
                                        <div className='d-flex text-center w-100 align-content-center justify-content-center'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.NO_ADMINS' })}
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {pagination.last_page > 1 && (
                    <div className='row'>
                        <div className='col-sm-12 col-md-5 d-flex align-items-center justify-content-center justify-content-md-start'>
                            <div className='dataTables_info'>
                                {intl.formatMessage(
                                    { id: 'SUPERADMIN.SUPER_ADMINS.SHOWING_ENTRIES' },
                                    { from: pagination.from, to: pagination.to, total: pagination.total }
                                )}
                            </div>
                        </div>
                        <div className='col-sm-12 col-md-7 d-flex align-items-center justify-content-center justify-content-md-end'>
                            <div className='dataTables_paginate'>
                                <ul className='pagination'>
                                    {Array.from({ length: pagination.last_page }, (_, i) => i + 1).map((page) => (
                                        <li
                                            key={page}
                                            className={`paginate_button page-item ${
                                                page === pagination.current_page ? 'active' : ''
                                            }`}
                                        >
                                            <Link
                                                href={superAdminRoutes.index({ query: { page, search, status, role_type: roleType } }).url}
                                                className='page-link'
                                                preserveState
                                            >
                                                {page}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                )}
            </KTCardBody>
        </KTCard>
    );
};

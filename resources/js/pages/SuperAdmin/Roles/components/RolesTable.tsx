import { useMemo, useEffect } from 'react';
import { useReactTable, getCoreRowModel, ColumnDef } from '@tanstack/react-table';
import { useIntl } from 'react-intl';
import { Link, router } from '@inertiajs/react';
import { KTCard, KTCardBody, KTIcon } from '@/_metronic/helpers';
import * as roleRoutes from '@/routes/super-admin/roles';
import { exportToCSV, exportToExcel, exportToPDF } from '@/utils/export';
import { logExport } from '@/utils/logExport';
import { MenuComponent } from '@/_metronic/assets/ts/components';

export interface Role {
    id: number;
    name: string;
    guard_name: string;
    permissions_count: number;
    users_count: number;
    created_at: string;
}

interface Props {
    roles: Role[];
    pagination: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
    };
    search: string;
    onSearch: (value: string) => void;
    onDelete: (id: number, name: string) => void;
}

export const RolesTable: React.FC<Props> = ({
    roles,
    pagination,
    search,
    onSearch,
    onDelete,
}) => {
    const intl = useIntl();

    // Initialize Metronic dropdown menus
    useEffect(() => {
        MenuComponent.reinitialization();
    }, [roles]);

    const columns = useMemo<ColumnDef<Role>[]>(
        () => [
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.ROLES.ROLE_NAME' }),
                accessorKey: 'name',
                cell: (info) => {
                    const role = info.row.original;
                    return (
                        <div className='d-flex flex-column'>
                            <Link
                                href={roleRoutes.edit(role.id).url}
                                className='text-gray-800 text-hover-primary mb-1 fw-bolder'
                            >
                                {role.name}
                            </Link>
                            <span className='text-muted fs-7'>
                                {intl.formatMessage({ id: 'SUPERADMIN.ROLES.GUARD' })}: {role.guard_name}
                            </span>
                        </div>
                    );
                },
            },
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.ROLES.PERMISSIONS' }),
                id: 'permissions',
                cell: (info) => {
                    const role = info.row.original;
                    return (
                        <span className='badge badge-light-primary'>
                            {intl.formatMessage(
                                { id: 'SUPERADMIN.ROLES.PERMISSIONS_COUNT' },
                                { count: role.permissions_count }
                            )}
                        </span>
                    );
                },
            },
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.ROLES.USERS' }),
                id: 'users',
                cell: (info) => {
                    const role = info.row.original;
                    return (
                        <span className='badge badge-light-success'>
                            {intl.formatMessage(
                                { id: 'SUPERADMIN.ROLES.USERS_COUNT' },
                                { count: role.users_count }
                            )}
                        </span>
                    );
                },
            },
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.ROLES.CREATED' }),
                accessorKey: 'created_at',
                cell: (info) => new Date(info.getValue() as string).toLocaleDateString(),
            },
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.ROLES.ACTIONS' }),
                id: 'actions',
                cell: (info) => {
                    const role = info.row.original;
                    return (
                        <div className='text-end'>
                            {/* Edit */}
                            <Link
                                href={roleRoutes.edit(role.id).url}
                                className='btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1'
                                title={intl.formatMessage({ id: 'SUPERADMIN.ROLES.EDIT' })}
                            >
                                <KTIcon iconName='pencil' className='fs-3' />
                            </Link>

                            {/* Delete */}
                            <button
                                onClick={() => onDelete(role.id, role.name)}
                                className='btn btn-icon btn-bg-light btn-active-color-danger btn-sm'
                                title={intl.formatMessage({ id: 'SUPERADMIN.ROLES.DELETE' })}
                                disabled={role.users_count > 0}
                            >
                                <KTIcon iconName='trash' className='fs-3' />
                            </button>
                        </div>
                    );
                },
            },
        ],
        [intl, onDelete]
    );

    const data = useMemo(() => roles, [roles]);
    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    const handleExportPDF = () => {
        const exportData = roles.map((role) => ({
            name: role.name,
            guard: role.guard_name,
            permissions: role.permissions_count.toString(),
            users: role.users_count.toString(),
            created: new Date(role.created_at).toLocaleDateString(),
        }));

        exportToPDF({
            filename: 'roles',
            title: intl.formatMessage({ id: 'SUPERADMIN.ROLES.LIST' }),
            columns: [
                { header: intl.formatMessage({ id: 'SUPERADMIN.ROLES.ROLE_NAME' }), key: 'name' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.ROLES.GUARD' }), key: 'guard' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.ROLES.PERMISSIONS' }), key: 'permissions' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.ROLES.USERS' }), key: 'users' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.ROLES.CREATED' }), key: 'created' },
            ],
            data: exportData,
            orientation: 'landscape',
        });

        logExport({
            module: 'roles',
            format: 'pdf',
            recordCount: roles.length,
            filters: { search },
        });
    };

    const handleExportExcel = () => {
        const exportData = roles.map((role) => ({
            name: role.name,
            guard: role.guard_name,
            permissions: role.permissions_count,
            users: role.users_count,
            created: new Date(role.created_at).toLocaleDateString(),
        }));

        exportToExcel({
            filename: 'roles',
            title: intl.formatMessage({ id: 'SUPERADMIN.ROLES.LIST' }),
            columns: [
                { header: intl.formatMessage({ id: 'SUPERADMIN.ROLES.ROLE_NAME' }), key: 'name', width: 25 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.ROLES.GUARD' }), key: 'guard', width: 15 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.ROLES.PERMISSIONS' }), key: 'permissions', width: 15 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.ROLES.USERS' }), key: 'users', width: 12 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.ROLES.CREATED' }), key: 'created', width: 15 },
            ],
            data: exportData,
        });

        logExport({
            module: 'roles',
            format: 'excel',
            recordCount: roles.length,
            filters: { search },
        });
    };

    const handleExportCSV = () => {
        const exportData = roles.map((role) => ({
            name: role.name,
            guard: role.guard_name,
            permissions: role.permissions_count,
            users: role.users_count,
            created: new Date(role.created_at).toLocaleDateString(),
        }));

        exportToCSV({
            filename: 'roles',
            columns: [
                { header: intl.formatMessage({ id: 'SUPERADMIN.ROLES.ROLE_NAME' }), key: 'name' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.ROLES.GUARD' }), key: 'guard' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.ROLES.PERMISSIONS' }), key: 'permissions' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.ROLES.USERS' }), key: 'users' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.ROLES.CREATED' }), key: 'created' },
            ],
            data: exportData,
        });

        logExport({
            module: 'roles',
            format: 'csv',
            recordCount: roles.length,
            filters: { search },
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
                            placeholder={intl.formatMessage({ id: 'SUPERADMIN.ROLES.SEARCH_PLACEHOLDER' })}
                            value={search}
                            onChange={(e) => onSearch(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && router.get(roleRoutes.index().url, { search }, { preserveState: true, replace: true })}
                        />
                    </div>
                </div>

                <div className='card-toolbar'>
                    <div className='d-flex justify-content-end align-items-center gap-3'>
                        {/* Export Dropdown */}
                        <div className='btn-group'>
                            <button
                                type='button'
                                className='btn btn-light-primary dropdown-toggle'
                                data-bs-toggle='dropdown'
                                aria-expanded='false'
                            >
                                <KTIcon iconName='exit-down' className='fs-2' />
                                {intl.formatMessage({ id: 'SUPERADMIN.ROLES.EXPORT' })}
                            </button>
                            <ul className='dropdown-menu'>
                                <li>
                                    <a className='dropdown-item' href='#' onClick={(e) => { e.preventDefault(); handleExportPDF(); }}>
                                        <KTIcon iconName='file' className='fs-3 me-2' />
                                        {intl.formatMessage({ id: 'SUPERADMIN.ROLES.EXPORT_PDF' })}
                                    </a>
                                </li>
                                <li>
                                    <a className='dropdown-item' href='#' onClick={(e) => { e.preventDefault(); handleExportExcel(); }}>
                                        <KTIcon iconName='file-down' className='fs-3 me-2' />
                                        {intl.formatMessage({ id: 'SUPERADMIN.ROLES.EXPORT_EXCEL' })}
                                    </a>
                                </li>
                                <li>
                                    <a className='dropdown-item' href='#' onClick={(e) => { e.preventDefault(); handleExportCSV(); }}>
                                        <KTIcon iconName='abstract-26' className='fs-3 me-2' />
                                        {intl.formatMessage({ id: 'SUPERADMIN.ROLES.EXPORT_CSV' })}
                                    </a>
                                </li>
                            </ul>
                        </div>

                        {/* Add Role Button */}
                        <Link href={roleRoutes.create().url} className='btn btn-primary'>
                            <KTIcon iconName='plus' className='fs-2' />
                            {intl.formatMessage({ id: 'SUPERADMIN.ROLES.ADD_ROLE' })}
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
                                            {intl.formatMessage({ id: 'SUPERADMIN.ROLES.NO_ROLES' })}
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
                                    { id: 'SUPERADMIN.ROLES.SHOWING_ENTRIES' },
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
                                                href={roleRoutes.index({ query: { page, search } }).url}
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

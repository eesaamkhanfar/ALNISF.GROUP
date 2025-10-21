import { useMemo, useEffect } from 'react';
import { useReactTable, getCoreRowModel, ColumnDef } from '@tanstack/react-table';
import { useIntl } from 'react-intl';
import { Link, router } from '@inertiajs/react';
import { KTCard, KTCardBody, KTIcon } from '@/_metronic/helpers';
import * as companyRoutes from '@/routes/super-admin/companies';
import { exportToCSV, exportToExcel, exportToPDF } from '@/utils/export';
import { MenuComponent } from '@/_metronic/assets/ts/components';

interface Domain {
    id: number;
    domain: string;
}

export interface Company {
    id: number;
    name: string;
    email: string;
    phone?: string;
    address?: string;
    is_active: boolean;
    trial_ends_at?: string;
    subscription_ends_at?: string;
    created_at: string;
    domains: Domain[];
}

interface Props {
    companies: Company[];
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
    onSearch: (value: string) => void;
    onStatusChange: (value: string) => void;
    onToggleStatus: (id: number) => void;
    onDelete: (id: number, name: string) => void;
}

export const CompaniesTable: React.FC<Props> = ({
    companies,
    pagination,
    search,
    status,
    onSearch,
    onStatusChange,
    onToggleStatus,
    onDelete,
}) => {
    const intl = useIntl();

    // Initialize Metronic dropdown menus
    useEffect(() => {
        MenuComponent.reinitialization();
    }, [companies]);

    const columns = useMemo<ColumnDef<Company>[]>(
        () => [
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.COMPANY_NAME' }),
                accessorKey: 'name',
                cell: (info) => {
                    const company = info.row.original;
                    return (
                        <div className='d-flex flex-column'>
                            <Link
                                href={companyRoutes.show(company.id).url}
                                className='text-gray-800 text-hover-primary mb-1 fw-bolder'
                            >
                                {company.name}
                            </Link>
                            <span className='text-muted fs-7'>{company.email}</span>
                        </div>
                    );
                },
            },
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.DOMAIN' }),
                id: 'domain',
                cell: (info) => {
                    const company = info.row.original;
                    return company.domains.length > 0 ? (
                        <a
                            href={`https://${company.domains[0].domain}.alnisf.group`}
                            target='_blank'
                            rel='noopener noreferrer'
                            className='text-gray-800 text-hover-primary'
                        >
                            {company.domains[0].domain}.alnisf.group
                        </a>
                    ) : (
                        <span className='text-muted'>
                            {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.NO_DOMAIN' })}
                        </span>
                    );
                },
            },
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.CONTACT' }),
                id: 'contact',
                cell: (info) => {
                    const company = info.row.original;
                    return (
                        <div className='d-flex flex-column'>
                            <span>{company.phone || '-'}</span>
                            <span className='text-muted fs-7'>{company.address || '-'}</span>
                        </div>
                    );
                },
            },
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.STATUS' }),
                id: 'status',
                cell: (info) => {
                    const company = info.row.original;
                    return (
                        <div className='d-flex align-items-center gap-2'>
                            <span
                                className={`badge ${
                                    company.is_active ? 'badge-light-success' : 'badge-light-danger'
                                }`}
                            >
                                {intl.formatMessage({
                                    id: company.is_active
                                        ? 'SUPERADMIN.COMPANIES.ACTIVE'
                                        : 'SUPERADMIN.COMPANIES.INACTIVE',
                                })}
                            </span>
                            <button
                                className='btn btn-icon btn-sm btn-light btn-active-light-primary'
                                onClick={() => onToggleStatus(company.id)}
                                title={intl.formatMessage({
                                    id: company.is_active
                                        ? 'SUPERADMIN.COMPANIES.DEACTIVATE'
                                        : 'SUPERADMIN.COMPANIES.ACTIVATE',
                                })}
                            >
                                <KTIcon
                                    iconName={company.is_active ? 'cross-circle' : 'check-circle'}
                                    className='fs-3'
                                />
                            </button>
                        </div>
                    );
                },
            },
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.CREATED' }),
                accessorKey: 'created_at',
                cell: (info) => new Date(info.getValue() as string).toLocaleDateString(),
            },
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.ACTIONS' }),
                id: 'actions',
                cell: (info) => {
                    const company = info.row.original;
                    return (
                        <div className='text-end'>
                            <button
                                className='btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1'
                                data-kt-menu-trigger='click'
                                data-kt-menu-placement='bottom-end'
                            >
                                <KTIcon iconName='dots-horizontal' className='fs-3' />
                            </button>

                            <div
                                className='menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-600 menu-state-bg-light-primary fw-bold fs-7 w-150px py-4'
                                data-kt-menu='true'
                            >
                                <div className='menu-item px-3'>
                                    <Link
                                        href={companyRoutes.show(company.id).url}
                                        className='menu-link px-3'
                                    >
                                        {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.VIEW' })}
                                    </Link>
                                </div>
                                <div className='menu-item px-3'>
                                    <Link
                                        href={companyRoutes.edit(company.id).url}
                                        className='menu-link px-3'
                                    >
                                        {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.EDIT' })}
                                    </Link>
                                </div>
                                <div className='menu-item px-3'>
                                    <a
                                        href={companyRoutes.impersonate(company.id).url}
                                        className='menu-link px-3'
                                    >
                                        {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.IMPERSONATE' })}
                                    </a>
                                </div>
                                <div className='separator my-2'></div>
                                <div className='menu-item px-3'>
                                    <a
                                        href='#'
                                        className='menu-link px-3 text-danger'
                                        onClick={(e) => {
                                            e.preventDefault();
                                            onDelete(company.id, company.name);
                                        }}
                                    >
                                        {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.DELETE' })}
                                    </a>
                                </div>
                            </div>
                        </div>
                    );
                },
            },
        ],
        [intl, onToggleStatus, onDelete]
    );

    const data = useMemo(() => companies, [companies]);
    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    const handleExportPDF = () => {
        const exportData = companies.map((c) => ({
            name: c.name,
            email: c.email,
            phone: c.phone || '-',
            domain: c.domains[0]?.domain || '-',
            status: c.is_active ? 'Active' : 'Inactive',
            created: new Date(c.created_at).toLocaleDateString(),
        }));

        exportToPDF({
            filename: 'companies',
            title: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.LIST' }),
            columns: [
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.COMPANY_NAME' }), key: 'name' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.EMAIL' }), key: 'email' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.PHONE' }), key: 'phone' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.DOMAIN' }), key: 'domain' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.STATUS' }), key: 'status' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.CREATED' }), key: 'created' },
            ],
            data: exportData,
            orientation: 'landscape',
        });
    };

    const handleExportExcel = () => {
        const exportData = companies.map((c) => ({
            name: c.name,
            email: c.email,
            phone: c.phone || '-',
            address: c.address || '-',
            domain: c.domains[0]?.domain || '-',
            status: c.is_active ? 'Active' : 'Inactive',
            trial_ends_at: c.trial_ends_at || '-',
            subscription_ends_at: c.subscription_ends_at || '-',
            created: new Date(c.created_at).toLocaleDateString(),
        }));

        exportToExcel({
            filename: 'companies',
            title: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.LIST' }),
            columns: [
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.COMPANY_NAME' }), key: 'name', width: 20 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.EMAIL' }), key: 'email', width: 25 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.PHONE' }), key: 'phone', width: 15 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.ADDRESS' }), key: 'address', width: 30 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.DOMAIN' }), key: 'domain', width: 25 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.STATUS' }), key: 'status', width: 12 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.TRIAL_ENDS_AT' }), key: 'trial_ends_at', width: 15 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.SUBSCRIPTION_ENDS_AT' }), key: 'subscription_ends_at', width: 18 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.CREATED' }), key: 'created', width: 15 },
            ],
            data: exportData,
        });
    };

    const handleExportCSV = () => {
        const exportData = companies.map((c) => ({
            name: c.name,
            email: c.email,
            phone: c.phone || '-',
            address: c.address || '-',
            domain: c.domains[0]?.domain || '-',
            status: c.is_active ? 'Active' : 'Inactive',
            created: new Date(c.created_at).toLocaleDateString(),
        }));

        exportToCSV({
            filename: 'companies',
            columns: [
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.COMPANY_NAME' }), key: 'name' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.EMAIL' }), key: 'email' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.PHONE' }), key: 'phone' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.ADDRESS' }), key: 'address' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.DOMAIN' }), key: 'domain' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.STATUS' }), key: 'status' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.CREATED' }), key: 'created' },
            ],
            data: exportData,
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
                            placeholder={intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.SEARCH_PLACEHOLDER' })}
                            value={search}
                            onChange={(e) => onSearch(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && router.get(companyRoutes.index().url, { search, status }, { preserveState: true, replace: true })}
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
                            <option value=''>{intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.ALL_STATUS' })}</option>
                            <option value='active'>{intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.ACTIVE' })}</option>
                            <option value='inactive'>{intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.INACTIVE' })}</option>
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
                                {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.EXPORT' })}
                            </button>
                            <ul className='dropdown-menu'>
                                <li>
                                    <a className='dropdown-item' href='#' onClick={(e) => { e.preventDefault(); handleExportPDF(); }}>
                                        <KTIcon iconName='file' className='fs-3 me-2' />
                                        {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.EXPORT_PDF' })}
                                    </a>
                                </li>
                                <li>
                                    <a className='dropdown-item' href='#' onClick={(e) => { e.preventDefault(); handleExportExcel(); }}>
                                        <KTIcon iconName='file-down' className='fs-3 me-2' />
                                        {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.EXPORT_EXCEL' })}
                                    </a>
                                </li>
                                <li>
                                    <a className='dropdown-item' href='#' onClick={(e) => { e.preventDefault(); handleExportCSV(); }}>
                                        <KTIcon iconName='abstract-26' className='fs-3 me-2' />
                                        {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.EXPORT_CSV' })}
                                    </a>
                                </li>
                            </ul>
                        </div>

                        {/* Add Company Button */}
                        <Link href={companyRoutes.create().url} className='btn btn-primary'>
                            <KTIcon iconName='plus' className='fs-2' />
                            {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.ADD_COMPANY' })}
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
                                            {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.NO_COMPANIES' })}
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
                                    { id: 'SUPERADMIN.COMPANIES.SHOWING_ENTRIES' },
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
                                                href={companyRoutes.index({ query: { page, search, status } }).url}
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

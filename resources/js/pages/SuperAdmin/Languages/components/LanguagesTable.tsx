import { useMemo, useEffect } from 'react';
import { useReactTable, getCoreRowModel, ColumnDef } from '@tanstack/react-table';
import { useIntl } from 'react-intl';
import { Link, router } from '@inertiajs/react';
import { KTCard, KTCardBody, KTIcon } from '@/_metronic/helpers';
import * as languageRoutes from '@/routes/super-admin/languages';
import { exportToCSV, exportToExcel, exportToPDF } from '@/utils/export';
import { logExport } from '@/utils/logExport';
import { MenuComponent } from '@/_metronic/assets/ts/components';

export interface Language {
    id: number;
    code: string;
    name: string;
    native_name: string;
    flag_code: string | null;
    direction: 'ltr' | 'rtl';
    is_active: boolean;
    is_default: boolean;
    sort_order: number;
}

interface Props {
    languages: Language[];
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
    onSetDefault: (id: number) => void;
    onDelete: (id: number, name: string) => void;
}

export const LanguagesTable: React.FC<Props> = ({
    languages,
    pagination,
    search,
    status,
    onSearch,
    onStatusChange,
    onToggleStatus,
    onSetDefault,
    onDelete,
}) => {
    const intl = useIntl();

    // Initialize Metronic dropdown menus
    useEffect(() => {
        MenuComponent.reinitialization();
    }, [languages]);

    const columns = useMemo<ColumnDef<Language>[]>(
        () => [
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.LANGUAGE' }),
                accessorKey: 'name',
                cell: (info) => {
                    const lang = info.row.original;
                    return (
                        <div className='d-flex align-items-center'>
                            {lang.flag_code && (
                                <span className={`fi fi-${lang.flag_code} fs-2 me-3`}></span>
                            )}
                            <div className='d-flex flex-column'>
                                <span className='text-gray-800 fw-bolder mb-1'>{lang.name}</span>
                                <span className='text-muted fs-7'>{lang.native_name}</span>
                            </div>
                        </div>
                    );
                },
            },
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.CODE' }),
                accessorKey: 'code',
                cell: (info) => {
                    const code = info.getValue() as string;
                    return (
                        <span className='badge badge-light-dark fw-bold'>{code.toUpperCase()}</span>
                    );
                },
            },
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.DIRECTION' }),
                accessorKey: 'direction',
                cell: (info) => {
                    const direction = info.getValue() as string;
                    return (
                        <span
                            className={`badge ${
                                direction === 'rtl' ? 'badge-light-warning' : 'badge-light-info'
                            }`}
                        >
                            {direction.toUpperCase()}
                        </span>
                    );
                },
            },
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.SORT_ORDER' }),
                accessorKey: 'sort_order',
                cell: (info) => <span className='text-gray-800'>{info.getValue() as number}</span>,
            },
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.STATUS' }),
                id: 'status',
                cell: (info) => {
                    const lang = info.row.original;
                    return (
                        <div className='d-flex align-items-center gap-2'>
                            {lang.is_default && (
                                <span className='badge badge-light-success me-2'>
                                    {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.DEFAULT' })}
                                </span>
                            )}
                            <span
                                className={`badge ${
                                    lang.is_active ? 'badge-light-success' : 'badge-light-danger'
                                }`}
                            >
                                {intl.formatMessage({
                                    id: lang.is_active
                                        ? 'SUPERADMIN.LANGUAGES.ACTIVE'
                                        : 'SUPERADMIN.LANGUAGES.INACTIVE',
                                })}
                            </span>
                            {!lang.is_default && (
                                <button
                                    className='btn btn-icon btn-sm btn-light btn-active-light-primary'
                                    onClick={() => onToggleStatus(lang.id)}
                                    title={intl.formatMessage({
                                        id: lang.is_active
                                            ? 'SUPERADMIN.LANGUAGES.DEACTIVATE'
                                            : 'SUPERADMIN.LANGUAGES.ACTIVATE',
                                    })}
                                >
                                    <KTIcon
                                        iconName={lang.is_active ? 'cross-circle' : 'check-circle'}
                                        className='fs-3'
                                    />
                                </button>
                            )}
                        </div>
                    );
                },
            },
            {
                header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.ACTIONS' }),
                id: 'actions',
                cell: (info) => {
                    const lang = info.row.original;
                    return (
                        <div className='text-end'>
                            {/* Set as Default */}
                            {!lang.is_default && (
                                <button
                                    onClick={() => onSetDefault(lang.id)}
                                    className='btn btn-icon btn-bg-light btn-active-color-success btn-sm me-1'
                                    title={intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.SET_DEFAULT' })}
                                >
                                    <KTIcon iconName='star' className='fs-3' />
                                </button>
                            )}

                            {/* Edit */}
                            <Link
                                href={languageRoutes.edit(lang.id).url}
                                className='btn btn-icon btn-bg-light btn-active-color-primary btn-sm me-1'
                                title={intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.EDIT' })}
                            >
                                <KTIcon iconName='pencil' className='fs-3' />
                            </Link>

                            {/* Delete */}
                            {!lang.is_default && (
                                <button
                                    onClick={() => onDelete(lang.id, lang.name)}
                                    className='btn btn-icon btn-bg-light btn-active-color-danger btn-sm'
                                    title={intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.DELETE' })}
                                >
                                    <KTIcon iconName='trash' className='fs-3' />
                                </button>
                            )}
                        </div>
                    );
                },
            },
        ],
        [intl, onToggleStatus, onSetDefault, onDelete]
    );

    const data = useMemo(() => languages, [languages]);
    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    const handleExportPDF = () => {
        const exportData = languages.map((lang) => ({
            name: lang.name,
            native_name: lang.native_name,
            code: lang.code.toUpperCase(),
            direction: lang.direction.toUpperCase(),
            status: lang.is_active ? 'Active' : 'Inactive',
            default: lang.is_default ? 'Yes' : 'No',
        }));

        exportToPDF({
            filename: 'languages',
            title: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.LIST' }),
            columns: [
                { header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.NAME' }), key: 'name' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.NATIVE_NAME' }), key: 'native_name' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.CODE' }), key: 'code' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.DIRECTION' }), key: 'direction' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.STATUS' }), key: 'status' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.DEFAULT' }), key: 'default' },
            ],
            data: exportData,
            orientation: 'landscape',
        });

        logExport({
            module: 'languages',
            format: 'pdf',
            recordCount: languages.length,
            filters: { search, status },
        });
    };

    const handleExportExcel = () => {
        const exportData = languages.map((lang) => ({
            name: lang.name,
            native_name: lang.native_name,
            code: lang.code.toUpperCase(),
            direction: lang.direction.toUpperCase(),
            sort_order: lang.sort_order,
            status: lang.is_active ? 'Active' : 'Inactive',
            default: lang.is_default ? 'Yes' : 'No',
        }));

        exportToExcel({
            filename: 'languages',
            title: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.LIST' }),
            columns: [
                { header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.NAME' }), key: 'name', width: 20 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.NATIVE_NAME' }), key: 'native_name', width: 20 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.CODE' }), key: 'code', width: 10 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.DIRECTION' }), key: 'direction', width: 12 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.SORT_ORDER' }), key: 'sort_order', width: 12 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.STATUS' }), key: 'status', width: 12 },
                { header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.DEFAULT' }), key: 'default', width: 12 },
            ],
            data: exportData,
        });

        logExport({
            module: 'languages',
            format: 'excel',
            recordCount: languages.length,
            filters: { search, status },
        });
    };

    const handleExportCSV = () => {
        const exportData = languages.map((lang) => ({
            name: lang.name,
            native_name: lang.native_name,
            code: lang.code.toUpperCase(),
            direction: lang.direction.toUpperCase(),
            sort_order: lang.sort_order,
            status: lang.is_active ? 'Active' : 'Inactive',
            default: lang.is_default ? 'Yes' : 'No',
        }));

        exportToCSV({
            filename: 'languages',
            columns: [
                { header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.NAME' }), key: 'name' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.NATIVE_NAME' }), key: 'native_name' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.CODE' }), key: 'code' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.DIRECTION' }), key: 'direction' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.SORT_ORDER' }), key: 'sort_order' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.STATUS' }), key: 'status' },
                { header: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.DEFAULT' }), key: 'default' },
            ],
            data: exportData,
        });

        logExport({
            module: 'languages',
            format: 'csv',
            recordCount: languages.length,
            filters: { search, status },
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
                            placeholder={intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.SEARCH_PLACEHOLDER' })}
                            value={search}
                            onChange={(e) => onSearch(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && router.get(languageRoutes.index().url, { search, status }, { preserveState: true, replace: true })}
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
                            <option value=''>{intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.ALL_STATUS' })}</option>
                            <option value='active'>{intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.ACTIVE' })}</option>
                            <option value='inactive'>{intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.INACTIVE' })}</option>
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
                                {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.EXPORT' })}
                            </button>
                            <ul className='dropdown-menu'>
                                <li>
                                    <a className='dropdown-item' href='#' onClick={(e) => { e.preventDefault(); handleExportPDF(); }}>
                                        <KTIcon iconName='file' className='fs-3 me-2' />
                                        {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.EXPORT_PDF' })}
                                    </a>
                                </li>
                                <li>
                                    <a className='dropdown-item' href='#' onClick={(e) => { e.preventDefault(); handleExportExcel(); }}>
                                        <KTIcon iconName='file-down' className='fs-3 me-2' />
                                        {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.EXPORT_EXCEL' })}
                                    </a>
                                </li>
                                <li>
                                    <a className='dropdown-item' href='#' onClick={(e) => { e.preventDefault(); handleExportCSV(); }}>
                                        <KTIcon iconName='abstract-26' className='fs-3 me-2' />
                                        {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.EXPORT_CSV' })}
                                    </a>
                                </li>
                            </ul>
                        </div>

                        {/* Add Language Button */}
                        <Link href={languageRoutes.create().url} className='btn btn-primary'>
                            <KTIcon iconName='plus' className='fs-2' />
                            {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.ADD_LANGUAGE' })}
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
                                            {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.NO_LANGUAGES' })}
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
                                    { id: 'SUPERADMIN.LANGUAGES.SHOWING_ENTRIES' },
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
                                                href={languageRoutes.index({ query: { page, search, status } }).url}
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

import { useMemo } from 'react';
import { useReactTable, getCoreRowModel, ColumnDef } from '@tanstack/react-table';
import { useIntl } from 'react-intl';
import { Link, router } from '@inertiajs/react';
import { KTCard, KTCardBody, KTIcon } from '@/_metronic/helpers';
import * as categoryRoutes from '@/routes/tenant/categories';
import { exportToCSV, exportToExcel, exportToPDF } from '@/utils/export';

export interface Category {
    id: number;
    name: string; // Translatable field - will show current locale
    description?: string;
    slug: string;
    parent_id?: number;
    parent?: {
        id: number;
        name: string;
    };
    level: number;
    sort_order: number;
    is_active: boolean;
    is_featured: boolean;
    image?: string;
    children_count: number;
    created_at: string;
}

interface Props {
    categories: Category[];
    pagination: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
    };
    search: string;
    rootOnly: boolean;
    activeOnly: boolean;
    onSearch: (value: string) => void;
    onRootOnlyChange: (value: boolean) => void;
    onActiveOnlyChange: (value: boolean) => void;
    onToggleActive: (id: number) => void;
    onToggleFeatured: (id: number) => void;
    onDelete: (id: number, name: string) => void;
}

export const CategoriesTable: React.FC<Props> = ({
    categories,
    pagination,
    search,
    rootOnly,
    activeOnly,
    onSearch,
    onRootOnlyChange,
    onActiveOnlyChange,
    onToggleActive,
    onToggleFeatured,
    onDelete,
}) => {
    const intl = useIntl();

    const columns = useMemo<ColumnDef<Category>[]>(
        () => [
            {
                header: intl.formatMessage({ id: 'TENANT.CATEGORIES.NAME' }),
                accessorKey: 'name',
                cell: (info) => {
                    const category = info.row.original;
                    const indent = category.level * 20; // Indent based on level
                    return (
                        <div className='d-flex flex-column' style={{ paddingLeft: `${indent}px` }}>
                            <div className='d-flex align-items-center gap-2'>
                                {category.level > 0 && (
                                    <KTIcon iconName='arrow-right' className='fs-6 text-muted' />
                                )}
                                <Link
                                    href={categoryRoutes.show(category.id).url}
                                    className='text-gray-800 text-hover-primary mb-1 fw-bolder'
                                >
                                    {category.name}
                                </Link>
                                {category.children_count > 0 && (
                                    <span className='badge badge-light-info badge-sm'>
                                        {category.children_count}
                                    </span>
                                )}
                            </div>
                            {category.description && (
                                <span className='text-muted fs-7'>{category.description}</span>
                            )}
                        </div>
                    );
                },
            },
            {
                header: intl.formatMessage({ id: 'TENANT.CATEGORIES.SLUG' }),
                accessorKey: 'slug',
                cell: (info) => (
                    <code className='text-gray-700'>/{info.getValue() as string}</code>
                ),
            },
            {
                header: intl.formatMessage({ id: 'TENANT.CATEGORIES.PARENT' }),
                id: 'parent',
                cell: (info) => {
                    const category = info.row.original;
                    return category.parent ? (
                        <Link
                            href={categoryRoutes.show(category.parent.id).url}
                            className='text-gray-700 text-hover-primary'
                        >
                            {category.parent.name}
                        </Link>
                    ) : (
                        <span className='badge badge-light-primary'>
                            {intl.formatMessage({ id: 'TENANT.CATEGORIES.ROOT' })}
                        </span>
                    );
                },
            },
            {
                header: intl.formatMessage({ id: 'TENANT.CATEGORIES.LEVEL' }),
                accessorKey: 'level',
                cell: (info) => (
                    <span className='badge badge-light'>
                        {intl.formatMessage(
                            { id: 'TENANT.CATEGORIES.LEVEL_NUMBER' },
                            { level: info.getValue() }
                        )}
                    </span>
                ),
            },
            {
                header: intl.formatMessage({ id: 'TENANT.CATEGORIES.STATUS' }),
                id: 'status',
                cell: (info) => {
                    const category = info.row.original;
                    return (
                        <div className='d-flex flex-column gap-1'>
                            <div className='d-flex align-items-center gap-2'>
                                <span
                                    className={`badge ${
                                        category.is_active ? 'badge-light-success' : 'badge-light-danger'
                                    }`}
                                >
                                    {intl.formatMessage({
                                        id: category.is_active
                                            ? 'TENANT.CATEGORIES.ACTIVE'
                                            : 'TENANT.CATEGORIES.INACTIVE',
                                    })}
                                </span>
                                <button
                                    className='btn btn-icon btn-sm btn-light btn-active-light-primary'
                                    onClick={() => onToggleActive(category.id)}
                                    title={intl.formatMessage({
                                        id: category.is_active
                                            ? 'TENANT.CATEGORIES.DEACTIVATE'
                                            : 'TENANT.CATEGORIES.ACTIVATE',
                                    })}
                                >
                                    <KTIcon
                                        iconName={category.is_active ? 'cross-circle' : 'check-circle'}
                                        className='fs-3'
                                    />
                                </button>
                            </div>
                            {category.is_featured && (
                                <span className='badge badge-light-warning'>
                                    <KTIcon iconName='star' className='fs-7 me-1' />
                                    {intl.formatMessage({ id: 'TENANT.CATEGORIES.FEATURED' })}
                                </span>
                            )}
                        </div>
                    );
                },
            },
            {
                header: intl.formatMessage({ id: 'TENANT.CATEGORIES.ACTIONS' }),
                id: 'actions',
                cell: (info) => {
                    const category = info.row.original;
                    return (
                        <div className='d-flex gap-2'>
                            <Link
                                href={categoryRoutes.edit(category.id).url}
                                className='btn btn-icon btn-light btn-sm btn-active-light-primary'
                                title={intl.formatMessage({ id: 'TENANT.CATEGORIES.EDIT' })}
                            >
                                <KTIcon iconName='pencil' className='fs-3' />
                            </Link>
                            <button
                                className='btn btn-icon btn-light btn-sm btn-active-light-warning'
                                onClick={() => onToggleFeatured(category.id)}
                                title={intl.formatMessage({
                                    id: category.is_featured
                                        ? 'TENANT.CATEGORIES.UNFEATURE'
                                        : 'TENANT.CATEGORIES.FEATURE',
                                })}
                            >
                                <KTIcon
                                    iconName='star'
                                    className={`fs-3 ${category.is_featured ? 'text-warning' : ''}`}
                                />
                            </button>
                            <Link
                                href={categoryRoutes.create().url + `?parent_id=${category.id}`}
                                className='btn btn-icon btn-light btn-sm btn-active-light-success'
                                title={intl.formatMessage({ id: 'TENANT.CATEGORIES.ADD_CHILD' })}
                            >
                                <KTIcon iconName='plus' className='fs-3' />
                            </Link>
                            <button
                                className='btn btn-icon btn-light btn-sm btn-active-light-danger'
                                onClick={() => onDelete(category.id, category.name)}
                                title={intl.formatMessage({ id: 'TENANT.CATEGORIES.DELETE' })}
                                disabled={category.children_count > 0}
                            >
                                <KTIcon iconName='trash' className='fs-3' />
                            </button>
                        </div>
                    );
                },
            },
        ],
        [intl, onToggleActive, onToggleFeatured, onDelete]
    );

    const table = useReactTable({
        data: categories,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    const handleExport = (format: 'csv' | 'excel' | 'pdf') => {
        const exportData = categories.map((cat) => ({
            [intl.formatMessage({ id: 'TENANT.CATEGORIES.NAME' })]: cat.name,
            [intl.formatMessage({ id: 'TENANT.CATEGORIES.SLUG' })]: cat.slug,
            [intl.formatMessage({ id: 'TENANT.CATEGORIES.PARENT' })]: cat.parent?.name || intl.formatMessage({ id: 'TENANT.CATEGORIES.ROOT' }),
            [intl.formatMessage({ id: 'TENANT.CATEGORIES.LEVEL' })]: cat.level,
            [intl.formatMessage({ id: 'TENANT.CATEGORIES.STATUS' })]: cat.is_active
                ? intl.formatMessage({ id: 'TENANT.CATEGORIES.ACTIVE' })
                : intl.formatMessage({ id: 'TENANT.CATEGORIES.INACTIVE' }),
            [intl.formatMessage({ id: 'TENANT.CATEGORIES.FEATURED' })]: cat.is_featured
                ? intl.formatMessage({ id: 'COMMON.YES' })
                : intl.formatMessage({ id: 'COMMON.NO' }),
        }));

        const filename = `categories_${new Date().toISOString().split('T')[0]}`;

        switch (format) {
            case 'csv':
                exportToCSV(exportData, filename);
                break;
            case 'excel':
                exportToExcel(exportData, filename);
                break;
            case 'pdf':
                exportToPDF(
                    exportData,
                    filename,
                    intl.formatMessage({ id: 'TENANT.CATEGORIES.TITLE' })
                );
                break;
        }
    };

    return (
        <KTCard>
            <div className='card-header border-0 pt-6'>
                <div className='card-title'>
                    {/* Search input */}
                    <div className='d-flex align-items-center position-relative my-1'>
                        <KTIcon iconName='magnifier' className='fs-1 position-absolute ms-6' />
                        <input
                            type='text'
                            className='form-control form-control-solid w-250px ps-15'
                            placeholder={intl.formatMessage({ id: 'COMMON.SEARCH' })}
                            value={search}
                            onChange={(e) => onSearch(e.target.value)}
                        />
                    </div>
                </div>

                <div className='card-toolbar'>
                    <div className='d-flex justify-content-end gap-2' data-kt-user-table-toolbar='base'>
                        {/* Filters */}
                        <div className='form-check form-check-sm form-check-custom form-check-solid'>
                            <input
                                className='form-check-input'
                                type='checkbox'
                                checked={rootOnly}
                                onChange={(e) => onRootOnlyChange(e.target.checked)}
                                id='rootOnlyFilter'
                            />
                            <label className='form-check-label' htmlFor='rootOnlyFilter'>
                                {intl.formatMessage({ id: 'TENANT.CATEGORIES.ROOT_ONLY' })}
                            </label>
                        </div>

                        <div className='form-check form-check-sm form-check-custom form-check-solid'>
                            <input
                                className='form-check-input'
                                type='checkbox'
                                checked={activeOnly}
                                onChange={(e) => onActiveOnlyChange(e.target.checked)}
                                id='activeOnlyFilter'
                            />
                            <label className='form-check-label' htmlFor='activeOnlyFilter'>
                                {intl.formatMessage({ id: 'TENANT.CATEGORIES.ACTIVE_ONLY' })}
                            </label>
                        </div>

                        {/* Export dropdown */}
                        <div className='dropdown'>
                            <button
                                className='btn btn-light-primary btn-sm dropdown-toggle'
                                type='button'
                                data-bs-toggle='dropdown'
                            >
                                <KTIcon iconName='exit-up' className='fs-3' />
                                {intl.formatMessage({ id: 'COMMON.EXPORT' })}
                            </button>
                            <ul className='dropdown-menu'>
                                <li>
                                    <button className='dropdown-item' onClick={() => handleExport('csv')}>
                                        {intl.formatMessage({ id: 'COMMON.EXPORT_CSV' })}
                                    </button>
                                </li>
                                <li>
                                    <button className='dropdown-item' onClick={() => handleExport('excel')}>
                                        {intl.formatMessage({ id: 'COMMON.EXPORT_EXCEL' })}
                                    </button>
                                </li>
                                <li>
                                    <button className='dropdown-item' onClick={() => handleExport('pdf')}>
                                        {intl.formatMessage({ id: 'COMMON.EXPORT_PDF' })}
                                    </button>
                                </li>
                            </ul>
                        </div>

                        {/* Create button */}
                        <Link
                            href={categoryRoutes.create().url}
                            className='btn btn-primary btn-sm'
                        >
                            <KTIcon iconName='plus' className='fs-3' />
                            {intl.formatMessage({ id: 'TENANT.CATEGORIES.CREATE' })}
                        </Link>
                    </div>
                </div>
            </div>

            <KTCardBody className='py-4'>
                <div className='table-responsive'>
                    <table className='table align-middle table-row-dashed fs-6 gy-5 dataTable no-footer'>
                        <thead>
                            {table.getHeaderGroups().map((headerGroup) => (
                                <tr
                                    key={headerGroup.id}
                                    className='text-start text-muted fw-bolder fs-7 text-uppercase gs-0'
                                >
                                    {headerGroup.headers.map((header) => (
                                        <th key={header.id} className='min-w-125px'>
                                            {header.isPlaceholder
                                                ? null
                                                : header.column.columnDef.header?.toString()}
                                        </th>
                                    ))}
                                </tr>
                            ))}
                        </thead>
                        <tbody className='text-gray-600 fw-bold'>
                            {table.getRowModel().rows.map((row) => (
                                <tr key={row.id}>
                                    {row.getVisibleCells().map((cell) => (
                                        <td key={cell.id}>
                                            {typeof cell.column.columnDef.cell === 'function'
                                                ? cell.column.columnDef.cell(cell.getContext())
                                                : cell.renderValue() as string}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className='d-flex justify-content-between align-items-center flex-wrap pt-5'>
                    <div className='fs-6 fw-bold text-gray-700'>
                        {intl.formatMessage(
                            { id: 'COMMON.SHOWING_ENTRIES' },
                            {
                                from: pagination.from,
                                to: pagination.to,
                                total: pagination.total,
                            }
                        )}
                    </div>

                    {pagination.last_page > 1 && (
                        <div className='d-flex gap-2'>
                            <button
                                className='btn btn-sm btn-light'
                                disabled={pagination.current_page === 1}
                                onClick={() =>
                                    router.get(categoryRoutes.index().url, {
                                        page: pagination.current_page - 1,
                                        search,
                                    })
                                }
                            >
                                {intl.formatMessage({ id: 'COMMON.PREVIOUS' })}
                            </button>

                            {Array.from({ length: pagination.last_page }, (_, i) => i + 1).map((page) => (
                                <button
                                    key={page}
                                    className={`btn btn-sm ${
                                        page === pagination.current_page
                                            ? 'btn-primary'
                                            : 'btn-light'
                                    }`}
                                    onClick={() =>
                                        router.get(categoryRoutes.index().url, { page, search })
                                    }
                                >
                                    {page}
                                </button>
                            ))}

                            <button
                                className='btn btn-sm btn-light'
                                disabled={pagination.current_page === pagination.last_page}
                                onClick={() =>
                                    router.get(categoryRoutes.index().url, {
                                        page: pagination.current_page + 1,
                                        search,
                                    })
                                }
                            >
                                {intl.formatMessage({ id: 'COMMON.NEXT' })}
                            </button>
                        </div>
                    )}
                </div>
            </KTCardBody>
        </KTCard>
    );
};

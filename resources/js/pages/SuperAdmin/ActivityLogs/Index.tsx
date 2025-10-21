import { FC, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { useIntl } from 'react-intl';
import { KTCard, KTCardBody, KTIcon } from '@/_metronic/helpers';
import { Content } from '@/_metronic/layout/components/Content';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import * as activityLogRoutes from '@/routes/super-admin/activity-logs';

interface Activity {
    id: number;
    log_name: string;
    description: string;
    subject_type: string | null;
    subject_id: string | null;
    causer_type: string | null;
    causer_id: string | null;
    causer_name: string;
    causer_email: string | null;
    properties: any;
    created_at: string;
    created_at_human: string;
}

interface Filters {
    log_name?: string;
    description?: string;
    subject_type?: string;
    search?: string;
    date_from?: string;
    date_to?: string;
}

interface Props {
    activities: {
        data: Activity[];
        links: any[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
    };
    filters: Filters;
    logNames: string[];
    descriptions: string[];
    subjectTypes: Array<{ value: string; label: string }>;
}

const Index: FC<Props> = ({ activities, filters, logNames, descriptions, subjectTypes }) => {
    const intl = useIntl();
    const [localFilters, setLocalFilters] = useState<Filters>(filters);

    const handleFilterChange = (key: keyof Filters, value: string) => {
        const newFilters = { ...localFilters, [key]: value };
        setLocalFilters(newFilters);
        router.get(activityLogRoutes.index().url, newFilters, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const handleClearFilters = () => {
        setLocalFilters({});
        router.get(activityLogRoutes.index().url);
    };

    const getDescriptionBadge = (description: string) => {
        const badges: Record<string, string> = {
            created: 'badge-success',
            updated: 'badge-primary',
            deleted: 'badge-danger',
        };
        return badges[description] || 'badge-secondary';
    };

    return (
        <>
            <Head title={intl.formatMessage({ id: 'SUPERADMIN.ACTIVITY_LOGS.TITLE' })} />

            <Toolbar>
                <div className="d-flex align-items-center gap-2">
                    <h1 className="m-0">{intl.formatMessage({ id: 'SUPERADMIN.ACTIVITY_LOGS.TITLE' })}</h1>
                </div>
            </Toolbar>

            <Content>
                <KTCard>
                    {/* Filters */}
                    <div className="card-header border-0 pt-6">
                        <div className="card-title w-100">
                            <div className="d-flex flex-wrap gap-3 w-100">
                                {/* Search */}
                                <div className="position-relative flex-grow-1" style={{ maxWidth: '300px' }}>
                                    <KTIcon
                                        iconName="magnifier"
                                        className="fs-3 position-absolute ms-3 mt-3"
                                    />
                                    <input
                                        type="text"
                                        className="form-control form-control-solid ps-10"
                                        placeholder={intl.formatMessage({ id: 'COMMON.SEARCH' })}
                                        value={localFilters.search || ''}
                                        onChange={(e) => handleFilterChange('search', e.target.value)}
                                    />
                                </div>

                                {/* Log Name Filter */}
                                <select
                                    className="form-select form-select-solid"
                                    style={{ maxWidth: '200px' }}
                                    value={localFilters.log_name || ''}
                                    onChange={(e) => handleFilterChange('log_name', e.target.value)}
                                >
                                    <option value="">{intl.formatMessage({ id: 'SUPERADMIN.ACTIVITY_LOGS.ALL_LOG_TYPES' })}</option>
                                    {logNames.map((name) => (
                                        <option key={name} value={name}>
                                            {name}
                                        </option>
                                    ))}
                                </select>

                                {/* Description Filter */}
                                <select
                                    className="form-select form-select-solid"
                                    style={{ maxWidth: '200px' }}
                                    value={localFilters.description || ''}
                                    onChange={(e) => handleFilterChange('description', e.target.value)}
                                >
                                    <option value="">{intl.formatMessage({ id: 'SUPERADMIN.ACTIVITY_LOGS.ALL_EVENTS' })}</option>
                                    {descriptions.map((desc) => (
                                        <option key={desc} value={desc}>
                                            {desc}
                                        </option>
                                    ))}
                                </select>

                                {/* Subject Type Filter */}
                                <select
                                    className="form-select form-select-solid"
                                    style={{ maxWidth: '200px' }}
                                    value={localFilters.subject_type || ''}
                                    onChange={(e) => handleFilterChange('subject_type', e.target.value)}
                                >
                                    <option value="">{intl.formatMessage({ id: 'SUPERADMIN.ACTIVITY_LOGS.ALL_MODELS' })}</option>
                                    {subjectTypes.map((type) => (
                                        <option key={type.value} value={type.value}>
                                            {type.label}
                                        </option>
                                    ))}
                                </select>

                                {/* Clear Filters */}
                                {Object.values(localFilters).some(v => v) && (
                                    <button
                                        type="button"
                                        className="btn btn-light-primary btn-sm"
                                        onClick={handleClearFilters}
                                    >
                                        <KTIcon iconName="cross" className="fs-3" />
                                        {intl.formatMessage({ id: 'COMMON.CLEAR_FILTERS' })}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    <KTCardBody className="py-4">
                        {/* Activity Logs Table */}
                        <div className="table-responsive">
                            <table className="table align-middle table-row-dashed fs-6 gy-5">
                                <thead>
                                    <tr className="text-start text-muted fw-bold fs-7 text-uppercase gs-0">
                                        <th>{intl.formatMessage({ id: 'SUPERADMIN.ACTIVITY_LOGS.EVENT' })}</th>
                                        <th>{intl.formatMessage({ id: 'SUPERADMIN.ACTIVITY_LOGS.MODEL' })}</th>
                                        <th>{intl.formatMessage({ id: 'SUPERADMIN.ACTIVITY_LOGS.CAUSER' })}</th>
                                        <th>{intl.formatMessage({ id: 'SUPERADMIN.ACTIVITY_LOGS.LOG_NAME' })}</th>
                                        <th>{intl.formatMessage({ id: 'SUPERADMIN.ACTIVITY_LOGS.TIME' })}</th>
                                        <th className="text-end">{intl.formatMessage({ id: 'COMMON.ACTIONS' })}</th>
                                    </tr>
                                </thead>
                                <tbody className="text-gray-600 fw-semibold">
                                    {activities.data.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} className="text-center py-10">
                                                {intl.formatMessage({ id: 'SUPERADMIN.ACTIVITY_LOGS.NO_LOGS' })}
                                            </td>
                                        </tr>
                                    ) : (
                                        activities.data.map((activity) => (
                                            <tr key={activity.id}>
                                                <td>
                                                    <span className={`badge ${getDescriptionBadge(activity.description)}`}>
                                                        {activity.description}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="d-flex flex-column">
                                                        <span className="text-gray-800 fw-bold">
                                                            {activity.subject_type || 'N/A'}
                                                        </span>
                                                        {activity.subject_id && (
                                                            <span className="text-muted fs-7">
                                                                ID: {activity.subject_id}
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td>
                                                    <div className="d-flex flex-column">
                                                        <span className="text-gray-800">
                                                            {activity.causer_name}
                                                        </span>
                                                        {activity.causer_email && (
                                                            <span className="text-muted fs-7">
                                                                {activity.causer_email}
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="badge badge-light-info">
                                                        {activity.log_name}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="d-flex flex-column">
                                                        <span className="text-gray-800">
                                                            {activity.created_at}
                                                        </span>
                                                        <span className="text-muted fs-7">
                                                            {activity.created_at_human}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="text-end">
                                                    <a
                                                        href={activityLogRoutes.show(activity.id).url}
                                                        className="btn btn-sm btn-light btn-active-light-primary"
                                                    >
                                                        {intl.formatMessage({ id: 'COMMON.VIEW_DETAILS' })}
                                                    </a>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        {activities.last_page > 1 && (
                            <div className="d-flex justify-content-between align-items-center mt-5">
                                <div className="text-muted">
                                    {intl.formatMessage(
                                        { id: 'COMMON.SHOWING_ENTRIES' },
                                        {
                                            from: (activities.current_page - 1) * activities.per_page + 1,
                                            to: Math.min(activities.current_page * activities.per_page, activities.total),
                                            total: activities.total,
                                        }
                                    )}
                                </div>
                                <nav>
                                    <ul className="pagination">
                                        {activities.links.map((link, index) => (
                                            <li
                                                key={index}
                                                className={`page-item ${link.active ? 'active' : ''} ${!link.url ? 'disabled' : ''}`}
                                            >
                                                <button
                                                    className="page-link"
                                                    onClick={() => link.url && router.get(link.url)}
                                                    disabled={!link.url}
                                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                                />
                                            </li>
                                        ))}
                                    </ul>
                                </nav>
                            </div>
                        )}
                    </KTCardBody>
                </KTCard>
            </Content>
        </>
    );
};

Index.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>;

export default Index;

import { Head, router } from '@inertiajs/react';
import { FC, useState } from 'react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { Content } from '@/_metronic/layout/components/Content';
import { KTCard, KTCardBody, KTIcon } from '@/_metronic/helpers';
import * as activityLogRoutes from '@/routes/tenant/activity-logs';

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

const Index: FC<Props> = ({ activities, filters, logNames = [], descriptions = [], subjectTypes = [] }) => {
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
            <Head title={intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.TITLE' })} />

            <Toolbar />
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
                                    <option value="">{intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.ALL_LOGS' })}</option>
                                    {logNames.map((logName) => (
                                        <option key={logName} value={logName}>
                                            {logName}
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
                                    <option value="">{intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.ALL_EVENTS' })}</option>
                                    {descriptions.map((description) => (
                                        <option key={description} value={description}>
                                            {description}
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
                                    <option value="">{intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.ALL_MODELS' })}</option>
                                    {subjectTypes.map((type) => (
                                        <option key={type.value} value={type.value}>
                                            {type.label}
                                        </option>
                                    ))}
                                </select>

                                {/* Clear Filters Button */}
                                {Object.keys(localFilters).length > 0 && (
                                    <button
                                        type="button"
                                        className="btn btn-light-danger"
                                        onClick={handleClearFilters}
                                    >
                                        <KTIcon iconName="cross" className="fs-2" />
                                        {intl.formatMessage({ id: 'COMMON.CLEAR_FILTERS' })}
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    <KTCardBody className="py-4">
                        <div className="table-responsive">
                            <table className="table align-middle table-row-dashed fs-6 gy-5">
                                <thead>
                                    <tr className="text-start text-muted fw-bold fs-7 text-uppercase gs-0">
                                        <th className="min-w-125px">{intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.LOG_NAME' })}</th>
                                        <th className="min-w-100px">{intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.EVENT' })}</th>
                                        <th className="min-w-125px">{intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.MODEL' })}</th>
                                        <th className="min-w-125px">{intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.CAUSER' })}</th>
                                        <th className="min-w-175px">{intl.formatMessage({ id: 'COMMON.CREATED_AT' })}</th>
                                    </tr>
                                </thead>
                                <tbody className="text-gray-600 fw-semibold">
                                    {activities.data.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="text-center py-10">
                                                {intl.formatMessage({ id: 'COMMON.NO_DATA' })}
                                            </td>
                                        </tr>
                                    ) : (
                                        activities.data.map((activity) => (
                                            <tr key={activity.id}>
                                                <td>
                                                    <span className="badge badge-light-primary">
                                                        {activity.log_name}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className={`badge ${getDescriptionBadge(activity.description)}`}>
                                                        {activity.description}
                                                    </span>
                                                </td>
                                                <td>
                                                    {activity.subject_type ? (
                                                        <div>
                                                            <div className="fw-bold">{activity.subject_type}</div>
                                                            {activity.subject_id && (
                                                                <div className="text-muted fs-7">ID: {activity.subject_id}</div>
                                                            )}
                                                        </div>
                                                    ) : (
                                                        <span className="text-muted">-</span>
                                                    )}
                                                </td>
                                                <td>
                                                    <div>
                                                        <div className="fw-bold">{activity.causer_name}</div>
                                                        {activity.causer_email && (
                                                            <div className="text-muted fs-7">{activity.causer_email}</div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td>
                                                    <div>
                                                        <div>{activity.created_at}</div>
                                                        <div className="text-muted fs-7">{activity.created_at_human}</div>
                                                    </div>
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
                                <div className="d-flex">
                                    {activities.links.map((link, index) => (
                                        <button
                                            key={index}
                                            className={`btn btn-sm ${link.active ? 'btn-primary' : 'btn-light'} ${!link.url ? 'disabled' : ''} me-1`}
                                            disabled={!link.url}
                                            onClick={() => {
                                                if (link.url) {
                                                    router.get(link.url, localFilters, {
                                                        preserveState: true,
                                                        preserveScroll: true,
                                                    });
                                                }
                                            }}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                        />
                                    ))}
                                </div>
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

import { Head, Link } from '@inertiajs/react';
import { FC } from 'react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { KTCard, KTCardBody, KTIcon } from '@/_metronic/helpers';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { Content } from '@/_metronic/layout/components/Content';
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

interface Props {
    activity: Activity;
}

const Show: FC<Props> = ({ activity }) => {
    const intl = useIntl();

    const getDescriptionBadge = (description: string) => {
        const badges: Record<string, string> = {
            created: 'badge-light-success',
            updated: 'badge-light-primary',
            deleted: 'badge-light-danger',
        };
        return badges[description] || 'badge-light-secondary';
    };

    return (
        <>
            <Head title={intl.formatMessage({ id: 'SUPERADMIN.ACTIVITY_LOGS.TITLE' })} />

            <Toolbar />
            <Content>
                <div className='row g-5 g-xxl-8'>
                    <div className='col-xl-8'>
                        <KTCard>
                            <div className='card-header border-0 pt-6'>
                                <h3 className='card-title align-items-start flex-column'>
                                    <span className='card-label fw-bold fs-3 mb-1'>
                                        {intl.formatMessage({ id: 'SUPERADMIN.ACTIVITY_LOGS.DETAILS' })}
                                    </span>
                                    <span className='text-muted mt-1 fw-semibold fs-7'>
                                        Activity Log #{activity.id}
                                    </span>
                                </h3>
                                <div className='card-toolbar'>
                                    <Link
                                        href={activityLogRoutes.index().url}
                                        className='btn btn-sm btn-light'
                                    >
                                        <KTIcon iconName='arrow-left' className='fs-3' />
                                        {intl.formatMessage({ id: 'COMMON.BACK' })}
                                    </Link>
                                </div>
                            </div>

                            <KTCardBody className='py-4'>
                                <div className='row mb-7'>
                                    <label className='col-lg-4 fw-bold text-muted'>
                                        {intl.formatMessage({ id: 'SUPERADMIN.ACTIVITY_LOGS.EVENT' })}
                                    </label>
                                    <div className='col-lg-8'>
                                        <span className={`badge ${getDescriptionBadge(activity.description)}`}>
                                            {activity.description}
                                        </span>
                                    </div>
                                </div>

                                <div className='row mb-7'>
                                    <label className='col-lg-4 fw-bold text-muted'>
                                        {intl.formatMessage({ id: 'SUPERADMIN.ACTIVITY_LOGS.LOG_NAME' })}
                                    </label>
                                    <div className='col-lg-8'>
                                        <span className='badge badge-light-info'>{activity.log_name}</span>
                                    </div>
                                </div>

                                <div className='row mb-7'>
                                    <label className='col-lg-4 fw-bold text-muted'>
                                        {intl.formatMessage({ id: 'SUPERADMIN.ACTIVITY_LOGS.MODEL' })}
                                    </label>
                                    <div className='col-lg-8'>
                                        <span className='fw-bolder fs-6 text-gray-800'>
                                            {activity.subject_type || 'N/A'}
                                        </span>
                                        {activity.subject_id && (
                                            <span className='text-muted fs-7 ms-2'>
                                                (ID: {activity.subject_id})
                                            </span>
                                        )}
                                    </div>
                                </div>

                                <div className='row mb-7'>
                                    <label className='col-lg-4 fw-bold text-muted'>
                                        {intl.formatMessage({ id: 'SUPERADMIN.ACTIVITY_LOGS.CAUSER' })}
                                    </label>
                                    <div className='col-lg-8'>
                                        <div className='d-flex flex-column'>
                                            <span className='fw-bold fs-6 text-gray-800'>
                                                {activity.causer_name}
                                            </span>
                                            {activity.causer_email && (
                                                <span className='text-muted fs-7'>
                                                    {activity.causer_email}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className='row mb-7'>
                                    <label className='col-lg-4 fw-bold text-muted'>
                                        {intl.formatMessage({ id: 'SUPERADMIN.ACTIVITY_LOGS.TIME' })}
                                    </label>
                                    <div className='col-lg-8'>
                                        <div className='d-flex flex-column'>
                                            <span className='fw-bold fs-6 text-gray-800'>
                                                {activity.created_at}
                                            </span>
                                            <span className='text-muted fs-7'>
                                                {activity.created_at_human}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {activity.properties && Object.keys(activity.properties).length > 0 && (
                                    <div className='row mb-7'>
                                        <label className='col-lg-4 fw-bold text-muted'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.ACTIVITY_LOGS.PROPERTIES' })}
                                        </label>
                                        <div className='col-lg-8'>
                                            <div className='card card-bordered'>
                                                <div className='card-body p-5'>
                                                    {Object.entries(activity.properties).map(([key, value]) => {
                                                        // Skip empty or null values
                                                        if (value === null || value === undefined || value === '') {
                                                            return null;
                                                        }

                                                        return (
                                                            <div key={key} className='row mb-4'>
                                                                <div className='col-md-4'>
                                                                    <span className='fw-bold text-gray-700 text-capitalize'>
                                                                        {key.replace(/_/g, ' ')}:
                                                                    </span>
                                                                </div>
                                                                <div className='col-md-8'>
                                                                    {typeof value === 'object' && value !== null ? (
                                                                        <div className='bg-light-info p-3 rounded'>
                                                                            <pre className='mb-0' style={{ fontSize: '11px' }}>
                                                                                {JSON.stringify(value, null, 2)}
                                                                            </pre>
                                                                        </div>
                                                                    ) : typeof value === 'boolean' ? (
                                                                        <span className={`badge ${value ? 'badge-light-success' : 'badge-light-danger'}`}>
                                                                            {value ? 'Yes' : 'No'}
                                                                        </span>
                                                                    ) : (
                                                                        <span className='text-gray-800'>{String(value)}</span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </KTCardBody>
                        </KTCard>
                    </div>

                    <div className='col-xl-4'>
                        <KTCard>
                            <div className='card-header border-0 pt-6'>
                                <h3 className='card-title align-items-start flex-column'>
                                    <span className='card-label fw-bold fs-3 mb-1'>
                                        {intl.formatMessage({ id: 'COMMON.ACTIONS' })}
                                    </span>
                                </h3>
                            </div>
                            <KTCardBody className='py-4'>
                                <div className='d-flex flex-column gap-3'>
                                    <Link
                                        href={activityLogRoutes.index().url}
                                        className='btn btn-light-primary'
                                    >
                                        <KTIcon iconName='menu' className='fs-3' />
                                        {intl.formatMessage({ id: 'SUPERADMIN.ACTIVITY_LOGS.VIEW_ALL' })}
                                    </Link>
                                </div>
                            </KTCardBody>
                        </KTCard>
                    </div>
                </div>
            </Content>
        </>
    );
};

Show.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>;

export default Show;

import { FC } from 'react';
import { Head } from '@inertiajs/react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { Content } from '@/_metronic/layout/components/Content';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { KTCard, KTCardBody } from '@/_metronic/helpers';
import { KTIcon } from '@/_metronic/helpers';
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
  properties: {
    attributes?: Record<string, any>;
    old?: Record<string, any>;
  };
  event: string;
  batch_uuid: string | null;
  created_at: string;
  created_at_human: string;
  updated_at: string;
}

interface Props {
  activity: Activity;
}

const Show: FC<Props> = ({ activity }) => {
  const intl = useIntl();

  const renderProperties = (properties: Record<string, any> | undefined) => {
    if (!properties || Object.keys(properties).length === 0) {
      return <span className='text-muted'>{intl.formatMessage({ id: 'COMMON.NO_DATA' })}</span>;
    }

    return (
      <div className='bg-light-secondary rounded p-5'>
        <pre className='mb-0' style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
          {JSON.stringify(properties, null, 2)}
        </pre>
      </div>
    );
  };

  const getEventBadgeColor = (event: string) => {
    const colors: Record<string, string> = {
      created: 'success',
      updated: 'primary',
      deleted: 'danger',
      restored: 'info',
      default: 'secondary',
    };
    return colors[event.toLowerCase()] || colors.default;
  };

  return (
    <>
      <Head title={intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.DETAILS' })} />

      <Toolbar>
        <div className='d-flex align-items-center gap-2 gap-lg-3'>
          <h1 className='d-flex align-items-center text-gray-900 fw-bold my-1 fs-3'>
            {intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.DETAILS' })}
          </h1>
        </div>
        <div className='d-flex align-items-center gap-2 gap-lg-3'>
          <a href={activityLogRoutes.index().url} className='btn btn-sm btn-light'>
            <KTIcon iconName='arrow-left' className='fs-2' />
            {intl.formatMessage({ id: 'COMMON.BACK' })}
          </a>
        </div>
      </Toolbar>

      <Content>
        <div className='row g-5 g-xxl-8'>
          {/* Main Information Card */}
          <div className='col-xl-6'>
            <KTCard>
              <div className='card-header'>
                <div className='card-title'>
                  <h3>{intl.formatMessage({ id: 'COMMON.VIEW_DETAILS' })}</h3>
                </div>
              </div>
              <KTCardBody>
                <div className='mb-7'>
                  <label className='fw-bold text-muted mb-2'>
                    {intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.LOG_NAME' })}
                  </label>
                  <div>
                    <span className='badge badge-light-primary fs-7'>{activity.log_name}</span>
                  </div>
                </div>

                <div className='mb-7'>
                  <label className='fw-bold text-muted mb-2'>
                    {intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.EVENT' })}
                  </label>
                  <div>
                    <span className={`badge badge-light-${getEventBadgeColor(activity.event)} fs-7`}>
                      {activity.event || activity.description}
                    </span>
                  </div>
                </div>

                <div className='separator separator-dashed my-5'></div>

                <div className='mb-7'>
                  <label className='fw-bold text-muted mb-2'>
                    {intl.formatMessage({ id: 'COMMON.CREATED_AT' })}
                  </label>
                  <div>
                    <span className='text-gray-800 fw-semibold d-block'>{activity.created_at}</span>
                    <span className='text-muted fs-7'>{activity.created_at_human}</span>
                  </div>
                </div>

                <div className='mb-7'>
                  <label className='fw-bold text-muted mb-2'>
                    {intl.formatMessage({ id: 'COMMON.UPDATED_AT' })}
                  </label>
                  <div>
                    <span className='text-gray-800 fw-semibold'>{activity.updated_at}</span>
                  </div>
                </div>

                {activity.batch_uuid && (
                  <div className='mb-7'>
                    <label className='fw-bold text-muted mb-2'>
                      {intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.BATCH_UUID' })}
                    </label>
                    <div>
                      <code className='text-gray-800'>{activity.batch_uuid}</code>
                    </div>
                  </div>
                )}
              </KTCardBody>
            </KTCard>
          </div>

          {/* Causer & Subject Information Card */}
          <div className='col-xl-6'>
            <KTCard>
              <div className='card-header'>
                <div className='card-title'>
                  <h3>{intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.CAUSER' })} & {intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.SUBJECT' })}</h3>
                </div>
              </div>
              <KTCardBody>
                {/* Causer Information */}
                <div className='mb-7'>
                  <label className='fw-bold text-muted mb-3'>
                    {intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.CAUSER' })}
                  </label>
                  <div className='bg-light-info rounded p-4'>
                    <div className='d-flex align-items-center mb-3'>
                      <div className='symbol symbol-circle symbol-40px overflow-hidden me-3'>
                        <div className='symbol-label fs-5 bg-light-primary text-primary'>
                          {activity.causer_name.substring(0, 2).toUpperCase()}
                        </div>
                      </div>
                      <div className='flex-grow-1'>
                        <span className='text-gray-800 fw-bold d-block'>
                          {activity.causer_name}
                        </span>
                        {activity.causer_email && (
                          <span className='text-muted fs-7'>{activity.causer_email}</span>
                        )}
                      </div>
                    </div>
                    {activity.causer_type && (
                      <div>
                        <span className='text-muted fs-7'>
                          Type: <span className='badge badge-light-secondary fs-8'>{activity.causer_type}</span>
                        </span>
                        {activity.causer_id && (
                          <span className='text-muted fs-7 ms-2'>
                            ID: <code className='fs-8'>{activity.causer_id}</code>
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className='separator separator-dashed my-5'></div>

                {/* Subject Information */}
                <div>
                  <label className='fw-bold text-muted mb-3'>
                    {intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.SUBJECT' })}
                  </label>
                  {activity.subject_type ? (
                    <div className='bg-light-warning rounded p-4'>
                      <div className='mb-2'>
                        <span className='text-muted fs-7 me-2'>Type:</span>
                        <span className='badge badge-light-primary'>{activity.subject_type}</span>
                      </div>
                      {activity.subject_id && (
                        <div>
                          <span className='text-muted fs-7 me-2'>ID:</span>
                          <code className='text-gray-800'>{activity.subject_id}</code>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className='bg-light rounded p-4'>
                      <span className='text-muted'>{intl.formatMessage({ id: 'COMMON.NO_DATA' })}</span>
                    </div>
                  )}
                </div>
              </KTCardBody>
            </KTCard>
          </div>

          {/* Properties Card */}
          <div className='col-xl-12'>
            <KTCard>
              <div className='card-header'>
                <div className='card-title'>
                  <h3>{intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.PROPERTIES' })}</h3>
                </div>
              </div>
              <KTCardBody>
                {/* New Values / Attributes */}
                {activity.properties?.attributes && Object.keys(activity.properties.attributes).length > 0 && (
                  <div className='mb-10'>
                    <label className='fw-bold text-gray-800 mb-3 fs-6'>
                      {activity.event === 'updated'
                        ? intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.NEW_VALUES' })
                        : intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.ATTRIBUTES' })}
                    </label>
                    {renderProperties(activity.properties.attributes)}
                  </div>
                )}

                {/* Old Values */}
                {activity.properties?.old && Object.keys(activity.properties.old).length > 0 && (
                  <div>
                    <label className='fw-bold text-gray-800 mb-3 fs-6'>
                      {intl.formatMessage({ id: 'TENANT.ACTIVITY_LOGS.OLD_VALUES' })}
                    </label>
                    {renderProperties(activity.properties.old)}
                  </div>
                )}

                {/* No Properties */}
                {(!activity.properties ||
                  (!activity.properties.attributes && !activity.properties.old)) && (
                  <div className='text-center py-10'>
                    <span className='text-muted'>
                      {intl.formatMessage({ id: 'COMMON.NO_DATA' })}
                    </span>
                  </div>
                )}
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

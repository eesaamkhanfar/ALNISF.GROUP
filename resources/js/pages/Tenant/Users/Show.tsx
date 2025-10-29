import { FC } from 'react';
import { Head } from '@inertiajs/react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { Content } from '@/_metronic/layout/components/Content';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { KTCard, KTCardBody } from '@/_metronic/helpers';
import { KTIcon } from '@/_metronic/helpers';
import * as userRoutes from '@/routes/tenant/users';

interface Role {
  id: number;
  name: string;
  permissions: string[];
}

interface Status {
  name: string;
  reason: string | null;
  created_at: string;
}

interface User {
  id: number;
  name: string;
  email: string;
  created_at: string;
  updated_at: string;
  roles: Role[];
  permissions: string[];
  statuses: Status[];
}

interface Props {
  user: User;
}

const UserShow: FC<Props> = ({ user }) => {
  const intl = useIntl();

  return (
    <>
      <Head title={intl.formatMessage({ id: 'TENANT.USERS.VIEW' })} />

      <Toolbar>
        <div className='d-flex align-items-center gap-2 gap-lg-3'>
          <h1 className='d-flex align-items-center text-gray-900 fw-bold my-1 fs-3'>
            {intl.formatMessage({ id: 'TENANT.USERS.VIEW' })}
          </h1>
        </div>
        <div className='d-flex align-items-center gap-2 gap-lg-3'>
          <a href={userRoutes.index().url} className='btn btn-sm btn-light'>
            <KTIcon iconName='arrow-left' className='fs-2' />
            {intl.formatMessage({ id: 'COMMON.BACK' })}
          </a>
          <a
            href={userRoutes.edit(user.id).url}
            className='btn btn-sm btn-primary'
          >
            <KTIcon iconName='pencil' className='fs-2' />
            {intl.formatMessage({ id: 'COMMON.EDIT' })}
          </a>
        </div>
      </Toolbar>

      <Content>
        <div className='row g-5 g-xxl-8'>
          {/* User Details Card */}
          <div className='col-xl-6'>
            <KTCard>
              <div className='card-header'>
                <div className='card-title'>
                  <h3>{intl.formatMessage({ id: 'TENANT.USERS.DETAILS' })}</h3>
                </div>
              </div>
              <KTCardBody>
                <div className='mb-7'>
                  <div className='d-flex align-items-center mb-5'>
                    <div className='symbol symbol-circle symbol-75px overflow-hidden me-5'>
                      <div className='symbol-label fs-2x bg-light-primary text-primary'>
                        {user.name.substring(0, 2).toUpperCase()}
                      </div>
                    </div>
                    <div className='flex-grow-1'>
                      <span className='text-gray-800 fw-bold fs-2 d-block mb-1'>
                        {user.name}
                      </span>
                      <span className='text-muted fw-semibold d-block'>
                        {user.email}
                      </span>
                    </div>
                  </div>
                </div>

                <div className='separator separator-dashed my-5'></div>

                <div className='row mb-7'>
                  <label className='col-lg-4 fw-bold text-muted'>
                    {intl.formatMessage({ id: 'COMMON.CREATED_AT' })}
                  </label>
                  <div className='col-lg-8'>
                    <span className='fw-semibold fs-6 text-gray-800'>
                      {user.created_at}
                    </span>
                  </div>
                </div>

                <div className='row mb-7'>
                  <label className='col-lg-4 fw-bold text-muted'>
                    {intl.formatMessage({ id: 'COMMON.UPDATED_AT' })}
                  </label>
                  <div className='col-lg-8'>
                    <span className='fw-semibold fs-6 text-gray-800'>
                      {user.updated_at}
                    </span>
                  </div>
                </div>
              </KTCardBody>
            </KTCard>
          </div>

          {/* Roles & Permissions Card */}
          <div className='col-xl-6'>
            <KTCard>
              <div className='card-header'>
                <div className='card-title'>
                  <h3>{intl.formatMessage({ id: 'TENANT.USERS.ROLES_AND_PERMISSIONS' })}</h3>
                </div>
              </div>
              <KTCardBody>
                {/* Roles */}
                <div className='mb-7'>
                  <label className='fw-bold text-muted mb-3'>
                    {intl.formatMessage({ id: 'TENANT.USERS.ROLES' })}
                  </label>
                  <div className='d-flex flex-wrap gap-2'>
                    {user.roles.length === 0 ? (
                      <span className='text-muted'>
                        {intl.formatMessage({ id: 'TENANT.USERS.NO_ROLES' })}
                      </span>
                    ) : (
                      user.roles.map((role) => (
                        <span key={role.id} className='badge badge-light-primary fs-7'>
                          {role.name}
                        </span>
                      ))
                    )}
                  </div>
                </div>

                <div className='separator separator-dashed my-5'></div>

                {/* Permissions */}
                <div>
                  <label className='fw-bold text-muted mb-3'>
                    {intl.formatMessage({ id: 'TENANT.USERS.PERMISSIONS' })}
                  </label>
                  <div className='d-flex flex-wrap gap-2'>
                    {user.permissions.length === 0 ? (
                      <span className='text-muted'>
                        {intl.formatMessage({ id: 'TENANT.USERS.NO_PERMISSIONS' })}
                      </span>
                    ) : (
                      user.permissions.map((permission, index) => (
                        <span key={index} className='badge badge-light-info fs-8'>
                          {permission}
                        </span>
                      ))
                    )}
                  </div>
                </div>
              </KTCardBody>
            </KTCard>
          </div>

          {/* Status History Card */}
          {user.statuses.length > 0 && (
            <div className='col-xl-12'>
              <KTCard>
                <div className='card-header'>
                  <div className='card-title'>
                    <h3>{intl.formatMessage({ id: 'TENANT.USERS.STATUS_HISTORY' })}</h3>
                  </div>
                </div>
                <KTCardBody>
                  <div className='table-responsive'>
                    <table className='table table-row-bordered align-middle gy-4'>
                      <thead>
                        <tr className='fw-bold text-muted bg-light'>
                          <th className='ps-4 min-w-200px'>
                            {intl.formatMessage({ id: 'TENANT.USERS.STATUS' })}
                          </th>
                          <th className='min-w-300px'>
                            {intl.formatMessage({ id: 'TENANT.USERS.REASON' })}
                          </th>
                          <th className='min-w-150px'>
                            {intl.formatMessage({ id: 'COMMON.DATE' })}
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {user.statuses.map((status, index) => (
                          <tr key={index}>
                            <td className='ps-4'>
                              <span className='badge badge-light-success'>
                                {status.name}
                              </span>
                            </td>
                            <td>
                              <span className='text-gray-800'>
                                {status.reason || '-'}
                              </span>
                            </td>
                            <td>
                              <span className='text-gray-600'>
                                {status.created_at}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </KTCardBody>
              </KTCard>
            </div>
          )}
        </div>
      </Content>
    </>
  );
};

UserShow.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>;

export default UserShow;

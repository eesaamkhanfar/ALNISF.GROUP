import { FC, useState } from 'react';
import { Head } from '@inertiajs/react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { Content } from '@/_metronic/layout/components/Content';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { KTCard, KTCardBody } from '@/_metronic/helpers';
import { KTIcon } from '@/_metronic/helpers';

interface Permission {
  id: number;
  name: string;
  guard_name: string;
  roles_count: number;
  users_count: number;
  created_at: string;
}

interface Props {
  permissions: Permission[];
  groupedPermissions: Record<string, Permission[]>;
}

const PermissionsIndex: FC<Props> = ({ permissions, groupedPermissions }) => {
  const intl = useIntl();
  const [search, setSearch] = useState('');
  const [groupBy, setGroupBy] = useState<'all' | 'module'>('module');

  const filteredPermissions = permissions.filter((permission) =>
    permission.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <Head title={intl.formatMessage({ id: 'TENANT.PERMISSIONS.TITLE' })} />

      <Toolbar>
        <div className='d-flex align-items-center gap-2 gap-lg-3'>
          <h1 className='d-flex align-items-center text-gray-900 fw-bold my-1 fs-3'>
            {intl.formatMessage({ id: 'TENANT.PERMISSIONS.TITLE' })}
            <span className='text-gray-600 fs-6 fw-semibold ms-2'>
              ({filteredPermissions.length})
            </span>
          </h1>
        </div>
      </Toolbar>

      <Content>
        <KTCard>
          <div className='card-header border-0 pt-6'>
            <div className='card-title'>
              <div className='d-flex align-items-center position-relative my-1'>
                <KTIcon
                  iconName='magnifier'
                  className='fs-1 position-absolute ms-6'
                />
                <input
                  type='text'
                  className='form-control form-control-solid w-250px ps-15'
                  placeholder={intl.formatMessage({ id: 'COMMON.SEARCH' })}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className='card-toolbar'>
              <div className='btn-group' role='group'>
                <button
                  type='button'
                  className={`btn btn-sm ${groupBy === 'all' ? 'btn-primary' : 'btn-light'}`}
                  onClick={() => setGroupBy('all')}
                >
                  {intl.formatMessage({ id: 'COMMON.ALL' })}
                </button>
                <button
                  type='button'
                  className={`btn btn-sm ${groupBy === 'module' ? 'btn-primary' : 'btn-light'}`}
                  onClick={() => setGroupBy('module')}
                >
                  {intl.formatMessage({ id: 'TENANT.PERMISSIONS.GROUP_BY_MODULE' })}
                </button>
              </div>
            </div>
          </div>

          <KTCardBody className='py-4'>
            {groupBy === 'all' ? (
              <div className='table-responsive'>
                <table className='table align-middle table-row-dashed fs-6 gy-5'>
                  <thead>
                    <tr className='text-start text-muted fw-bold fs-7 text-uppercase gs-0'>
                      <th>{intl.formatMessage({ id: 'TENANT.PERMISSIONS.NAME' })}</th>
                      <th>{intl.formatMessage({ id: 'TENANT.PERMISSIONS.ROLES_COUNT' })}</th>
                      <th>{intl.formatMessage({ id: 'TENANT.PERMISSIONS.USERS_COUNT' })}</th>
                      <th>{intl.formatMessage({ id: 'COMMON.CREATED_AT' })}</th>
                    </tr>
                  </thead>
                  <tbody className='text-gray-600 fw-semibold'>
                    {filteredPermissions.length === 0 ? (
                      <tr>
                        <td colSpan={4} className='text-center py-10'>
                          {intl.formatMessage({ id: 'COMMON.NO_DATA' })}
                        </td>
                      </tr>
                    ) : (
                      filteredPermissions.map((permission) => (
                        <tr key={permission.id}>
                          <td>
                            <span className='text-gray-800 fw-bold'>
                              {permission.name}
                            </span>
                          </td>
                          <td>
                            <span className='badge badge-light-info'>
                              {permission.roles_count}
                            </span>
                          </td>
                          <td>
                            <span className='badge badge-light-primary'>
                              {permission.users_count}
                            </span>
                          </td>
                          <td>{permission.created_at}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className='row g-5'>
                {Object.entries(groupedPermissions).map(([module, perms]) => (
                  <div key={module} className='col-md-6 col-lg-4'>
                    <div className='card card-flush h-100'>
                      <div className='card-header'>
                        <div className='card-title'>
                          <h3 className='text-uppercase'>{module}</h3>
                        </div>
                      </div>
                      <div className='card-body pt-1'>
                        {perms.map((permission) => (
                          <div key={permission.id} className='d-flex align-items-center mb-3'>
                            <span className='bullet bullet-vertical h-40px bg-primary me-3'></span>
                            <div className='flex-grow-1'>
                              <span className='text-gray-800 fw-semibold d-block'>
                                {permission.name}
                              </span>
                              <span className='text-muted fs-7'>
                                {permission.roles_count} {intl.formatMessage({ id: 'TENANT.PERMISSIONS.ROLES' })},
                                {' '}
                                {permission.users_count} {intl.formatMessage({ id: 'TENANT.PERMISSIONS.USERS' })}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </KTCardBody>
        </KTCard>
      </Content>
    </>
  );
};

PermissionsIndex.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>;

export default PermissionsIndex;

import { FC, useState, useEffect } from 'react';
import { Head, router, Link } from '@inertiajs/react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { Content } from '@/_metronic/layout/components/Content';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { KTCard, KTCardBody } from '@/_metronic/helpers';
import { KTIcon } from '@/_metronic/helpers';
import * as roleRoutes from '@/routes/tenant/roles';
import Swal from 'sweetalert2';
import { MenuComponent } from '@/_metronic/assets/ts/components';

interface Role {
  id: number;
  name: string;
  guard_name: string;
  permissions_count: number;
  permissions: string[];
  users_count: number;
  created_at: string;
}

interface Permission {
  id: number;
  name: string;
}

interface Props {
  roles: Role[];
  permissions: Permission[];
}

const RolesIndex: FC<Props> = ({ roles, permissions }) => {
  const intl = useIntl();
  const [search, setSearch] = useState('');

  // Initialize Metronic dropdowns after component mounts
  useEffect(() => {
    MenuComponent.reinitialization();
  }, [roles]);

  const filteredRoles = roles.filter((role) =>
    role.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (role: Role) => {
    Swal.fire({
      title: intl.formatMessage({ id: 'COMMON.CONFIRM_DELETE' }),
      text: intl.formatMessage(
        { id: 'TENANT.ROLES.DELETE_CONFIRM_MESSAGE' },
        { name: role.name }
      ),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: intl.formatMessage({ id: 'COMMON.DELETE' }),
      cancelButtonText: intl.formatMessage({ id: 'COMMON.CANCEL' }),
    }).then((result) => {
      if (result.isConfirmed) {
        router.delete(roleRoutes.destroy(role.id).url, {
          preserveScroll: true,
        });
      }
    });
  };

  return (
    <>
      <Head title={intl.formatMessage({ id: 'TENANT.ROLES.TITLE' })} />

      <Toolbar />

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
              <div className='d-flex justify-content-end'>
                <Link
                  href={roleRoutes.create().url}
                  className='btn btn-primary'
                >
                  <KTIcon iconName='plus' className='fs-2' />
                  {intl.formatMessage({ id: 'TENANT.ROLES.CREATE' })}
                </Link>
              </div>
            </div>
          </div>

          <KTCardBody className='py-4'>
            <div className='table-responsive'>
              <table className='table align-middle table-row-dashed fs-6 gy-5'>
                <thead>
                  <tr className='text-start text-muted fw-bold fs-7 text-uppercase gs-0'>
                    <th>{intl.formatMessage({ id: 'TENANT.ROLES.NAME' })}</th>
                    <th>{intl.formatMessage({ id: 'TENANT.ROLES.PERMISSIONS_COUNT' })}</th>
                    <th>{intl.formatMessage({ id: 'TENANT.ROLES.USERS_COUNT' })}</th>
                    <th>{intl.formatMessage({ id: 'COMMON.CREATED_AT' })}</th>
                    <th className='text-end min-w-100px'>
                      {intl.formatMessage({ id: 'COMMON.ACTIONS' })}
                    </th>
                  </tr>
                </thead>
                <tbody className='text-gray-600 fw-semibold'>
                  {filteredRoles.length === 0 ? (
                    <tr>
                      <td colSpan={5} className='text-center py-10'>
                        {intl.formatMessage({ id: 'COMMON.NO_DATA' })}
                      </td>
                    </tr>
                  ) : (
                    filteredRoles.map((role) => (
                      <tr key={role.id}>
                        <td>
                          <span className='text-gray-800 fw-bold'>
                            {role.name}
                          </span>
                        </td>
                        <td>
                          <span className='badge badge-light-info'>
                            {role.permissions_count}
                          </span>
                        </td>
                        <td>
                          <span className='badge badge-light-primary'>
                            {role.users_count}
                          </span>
                        </td>
                        <td>{role.created_at}</td>
                        <td className='text-end'>
                          <a
                            href='#'
                            className='btn btn-light btn-active-light-primary btn-sm'
                            data-kt-menu-trigger='click'
                            data-kt-menu-placement='bottom-end'
                          >
                            {intl.formatMessage({ id: 'COMMON.ACTIONS' })}
                            <KTIcon iconName='down' className='fs-5 ms-1' />
                          </a>
                          <div
                            className='menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-600 menu-state-bg-light-primary fw-semibold fs-7 w-125px py-4'
                            data-kt-menu='true'
                          >
                            <div className='menu-item px-3'>
                              <Link
                                href={roleRoutes.edit(role.id).url}
                                className='menu-link px-3'
                              >
                                {intl.formatMessage({ id: 'COMMON.EDIT' })}
                              </Link>
                            </div>
                            <div className='menu-item px-3'>
                              <a
                                onClick={() => handleDelete(role)}
                                className='menu-link px-3'
                                style={{ cursor: 'pointer' }}
                              >
                                {intl.formatMessage({ id: 'COMMON.DELETE' })}
                              </a>
                            </div>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </KTCardBody>
        </KTCard>
      </Content>
    </>
  );
};

RolesIndex.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>;

export default RolesIndex;

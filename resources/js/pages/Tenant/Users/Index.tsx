import { FC, useState, useEffect } from 'react';
import { Head, router, Link } from '@inertiajs/react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { Content } from '@/_metronic/layout/components/Content';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { KTCard, KTCardBody } from '@/_metronic/helpers';
import { KTIcon } from '@/_metronic/helpers';
import * as userRoutes from '@/routes/tenant/users';
import Swal from 'sweetalert2';
import { MenuComponent } from '@/_metronic/assets/ts/components';

interface User {
  id: number;
  name: string;
  email: string;
  roles: string[];
  created_at: string;
}

interface Role {
  id: number;
  name: string;
}

interface Props {
  users: User[];
  roles: Role[];
}

const UsersIndex: FC<Props> = ({ users, roles }) => {
  const intl = useIntl();
  const [search, setSearch] = useState('');

  // Initialize Metronic dropdowns after component mounts
  useEffect(() => {
    MenuComponent.reinitialization();
  }, [users]);

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleDelete = (user: User) => {
    Swal.fire({
      title: intl.formatMessage({ id: 'COMMON.CONFIRM_DELETE' }),
      text: intl.formatMessage(
        { id: 'TENANT.USERS.DELETE_CONFIRM_MESSAGE' },
        { name: user.name }
      ),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: intl.formatMessage({ id: 'COMMON.DELETE' }),
      cancelButtonText: intl.formatMessage({ id: 'COMMON.CANCEL' }),
    }).then((result) => {
      if (result.isConfirmed) {
        router.delete(userRoutes.destroy(user.id).url, {
          preserveScroll: true,
        });
      }
    });
  };

  const handleToggleStatus = (user: User) => {
    router.post(userRoutes.toggleStatus(user.id).url, {}, {
      preserveScroll: true,
    });
  };

  return (
    <>
      <Head title={intl.formatMessage({ id: 'TENANT.USERS.TITLE' })} />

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
                  href={userRoutes.create().url}
                  className='btn btn-primary'
                >
                  <KTIcon iconName='plus' className='fs-2' />
                  {intl.formatMessage({ id: 'TENANT.USERS.CREATE' })}
                </Link>
              </div>
            </div>
          </div>

          <KTCardBody className='py-4'>
            <div className='table-responsive'>
              <table className='table align-middle table-row-dashed fs-6 gy-5'>
                <thead>
                  <tr className='text-start text-muted fw-bold fs-7 text-uppercase gs-0'>
                    <th>{intl.formatMessage({ id: 'TENANT.USERS.NAME' })}</th>
                    <th>{intl.formatMessage({ id: 'TENANT.USERS.EMAIL' })}</th>
                    <th>{intl.formatMessage({ id: 'TENANT.USERS.ROLES' })}</th>
                    <th>{intl.formatMessage({ id: 'COMMON.CREATED_AT' })}</th>
                    <th className='text-end min-w-100px'>
                      {intl.formatMessage({ id: 'COMMON.ACTIONS' })}
                    </th>
                  </tr>
                </thead>
                <tbody className='text-gray-600 fw-semibold'>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={5} className='text-center py-10'>
                        {intl.formatMessage({ id: 'COMMON.NO_DATA' })}
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => (
                      <tr key={user.id}>
                        <td>
                          <div className='d-flex align-items-center'>
                            <div className='symbol symbol-circle symbol-50px overflow-hidden me-3'>
                              <div className='symbol-label fs-3 bg-light-primary text-primary'>
                                {user.name.substring(0, 2).toUpperCase()}
                              </div>
                            </div>
                            <div className='d-flex flex-column'>
                              <span className='text-gray-800 fw-bold mb-1'>
                                {user.name}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td>{user.email}</td>
                        <td>
                          {user.roles.map((role, index) => (
                            <span
                              key={index}
                              className='badge badge-light-primary me-1'
                            >
                              {role}
                            </span>
                          ))}
                        </td>
                        <td>{user.created_at}</td>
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
                                href={userRoutes.edit(user.id).url}
                                className='menu-link px-3'
                              >
                                {intl.formatMessage({ id: 'COMMON.EDIT' })}
                              </Link>
                            </div>
                            <div className='menu-item px-3'>
                              <a
                                onClick={() => handleDelete(user)}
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

UsersIndex.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>;

export default UsersIndex;

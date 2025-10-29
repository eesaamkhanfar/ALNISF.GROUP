import { FC } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { Content } from '@/_metronic/layout/components/Content';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { KTCard, KTCardBody } from '@/_metronic/helpers';
import * as userRoutes from '@/routes/tenant/users';

interface Role {
  id: number;
  name: string;
}

interface Props {
  roles: Role[];
}

const UserCreate: FC<Props> = ({ roles }) => {
  const intl = useIntl();

  const { data, setData, post, processing, errors } = useForm({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    roles: [] as string[],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    post(userRoutes.store().url);
  };

  return (
    <>
      <Head title={intl.formatMessage({ id: 'TENANT.USERS.CREATE' })} />

      <Toolbar>
        <div className='d-flex align-items-center gap-2 gap-lg-3'>
          <h1 className='d-flex align-items-center text-gray-900 fw-bold my-1 fs-3'>
            {intl.formatMessage({ id: 'TENANT.USERS.CREATE' })}
          </h1>
        </div>
        <div className='d-flex align-items-center gap-2 gap-lg-3'>
          <a
            href={userRoutes.index().url}
            className='btn btn-sm btn-light'
          >
            {intl.formatMessage({ id: 'COMMON.BACK' })}
          </a>
        </div>
      </Toolbar>

      <Content>
        <KTCard>
          <KTCardBody>
            <form onSubmit={handleSubmit}>
              <div className='mb-5'>
                <label className='required form-label'>
                  {intl.formatMessage({ id: 'TENANT.USERS.NAME' })}
                </label>
                <input
                  type='text'
                  className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                  value={data.name}
                  onChange={(e) => setData('name', e.target.value)}
                />
                {errors.name && (
                  <div className='invalid-feedback'>{errors.name}</div>
                )}
              </div>

              <div className='mb-5'>
                <label className='required form-label'>
                  {intl.formatMessage({ id: 'TENANT.USERS.EMAIL' })}
                </label>
                <input
                  type='email'
                  className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                  value={data.email}
                  onChange={(e) => setData('email', e.target.value)}
                />
                {errors.email && (
                  <div className='invalid-feedback'>{errors.email}</div>
                )}
              </div>

              <div className='mb-5'>
                <label className='required form-label'>
                  {intl.formatMessage({ id: 'TENANT.USERS.PASSWORD' })}
                </label>
                <input
                  type='password'
                  className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                  value={data.password}
                  onChange={(e) => setData('password', e.target.value)}
                />
                {errors.password && (
                  <div className='invalid-feedback'>{errors.password}</div>
                )}
              </div>

              <div className='mb-5'>
                <label className='required form-label'>
                  {intl.formatMessage({ id: 'TENANT.USERS.PASSWORD_CONFIRMATION' })}
                </label>
                <input
                  type='password'
                  className={`form-control ${errors.password_confirmation ? 'is-invalid' : ''}`}
                  value={data.password_confirmation}
                  onChange={(e) => setData('password_confirmation', e.target.value)}
                />
                {errors.password_confirmation && (
                  <div className='invalid-feedback'>{errors.password_confirmation}</div>
                )}
              </div>

              <div className='mb-5'>
                <label className='form-label'>
                  {intl.formatMessage({ id: 'TENANT.USERS.ROLES' })}
                </label>
                <div className='d-flex flex-column gap-3'>
                  {roles.map((role) => (
                    <div key={role.id} className='form-check'>
                      <input
                        className='form-check-input'
                        type='checkbox'
                        value={role.name}
                        checked={data.roles.includes(role.name)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setData('roles', [...data.roles, role.name]);
                          } else {
                            setData('roles', data.roles.filter((r) => r !== role.name));
                          }
                        }}
                      />
                      <label className='form-check-label'>{role.name}</label>
                    </div>
                  ))}
                </div>
                {errors.roles && (
                  <div className='text-danger mt-2'>{errors.roles}</div>
                )}
              </div>

              <div className='d-flex justify-content-end gap-3'>
                <a
                  href={userRoutes.index().url}
                  className='btn btn-light'
                >
                  {intl.formatMessage({ id: 'COMMON.CANCEL' })}
                </a>
                <button
                  type='submit'
                  className='btn btn-primary'
                  disabled={processing}
                >
                  {processing
                    ? intl.formatMessage({ id: 'COMMON.SAVING' })
                    : intl.formatMessage({ id: 'COMMON.SAVE' })}
                </button>
              </div>
            </form>
          </KTCardBody>
        </KTCard>
      </Content>
    </>
  );
};

UserCreate.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>;

export default UserCreate;

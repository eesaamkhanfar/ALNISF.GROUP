import { FC } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { Content } from '@/_metronic/layout/components/Content';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { KTCard, KTCardBody } from '@/_metronic/helpers';
import * as roleRoutes from '@/routes/tenant/roles';

interface Permission {
  id: number;
  name: string;
}

interface Role {
  id: number;
  name: string;
  permissions: string[];
}

interface Props {
  role: Role;
  permissions: Permission[];
  groupedPermissions: Record<string, Permission[]>;
}

const RoleEdit: FC<Props> = ({ role, permissions, groupedPermissions }) => {
  const intl = useIntl();

  const { data, setData, put, processing, errors } = useForm({
    name: role.name,
    permissions: role.permissions,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    put(roleRoutes.update(role.id).url);
  };

  const handlePermissionToggle = (permissionName: string) => {
    if (data.permissions.includes(permissionName)) {
      setData('permissions', data.permissions.filter((p) => p !== permissionName));
    } else {
      setData('permissions', [...data.permissions, permissionName]);
    }
  };

  const handleModuleToggle = (module: string) => {
    const modulePermissions = groupedPermissions[module].map((p) => p.name);
    const allSelected = modulePermissions.every((p) => data.permissions.includes(p));

    if (allSelected) {
      // Deselect all module permissions
      setData(
        'permissions',
        data.permissions.filter((p) => !modulePermissions.includes(p))
      );
    } else {
      // Select all module permissions
      const newPermissions = [...data.permissions];
      modulePermissions.forEach((p) => {
        if (!newPermissions.includes(p)) {
          newPermissions.push(p);
        }
      });
      setData('permissions', newPermissions);
    }
  };

  return (
    <>
      <Head title={intl.formatMessage({ id: 'TENANT.ROLES.EDIT' })} />

      <Toolbar>
        <div className='d-flex align-items-center gap-2 gap-lg-3'>
          <h1 className='d-flex align-items-center text-gray-900 fw-bold my-1 fs-3'>
            {intl.formatMessage({ id: 'TENANT.ROLES.EDIT' })}
          </h1>
        </div>
        <div className='d-flex align-items-center gap-2 gap-lg-3'>
          <a href={roleRoutes.index().url} className='btn btn-sm btn-light'>
            {intl.formatMessage({ id: 'COMMON.BACK' })}
          </a>
        </div>
      </Toolbar>

      <Content>
        <KTCard>
          <KTCardBody>
            <form onSubmit={handleSubmit}>
              {/* Role Name */}
              <div className='mb-10'>
                <label className='required form-label'>
                  {intl.formatMessage({ id: 'TENANT.ROLES.NAME' })}
                </label>
                <input
                  type='text'
                  className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                  value={data.name}
                  onChange={(e) => setData('name', e.target.value)}
                  placeholder={intl.formatMessage({
                    id: 'TENANT.ROLES.NAME_PLACEHOLDER',
                  })}
                />
                {errors.name && <div className='invalid-feedback'>{errors.name}</div>}
              </div>

              {/* Permissions */}
              <div className='mb-10'>
                <label className='form-label fw-bold fs-5 mb-5'>
                  {intl.formatMessage({ id: 'TENANT.ROLES.PERMISSIONS' })}
                  <span className='text-muted ms-2 fs-7'>
                    ({data.permissions.length} {intl.formatMessage({ id: 'COMMON.SELECTED' })})
                  </span>
                </label>

                <div className='row g-5'>
                  {Object.entries(groupedPermissions).map(([module, perms]) => {
                    const modulePermissions = perms.map((p) => p.name);
                    const allSelected = modulePermissions.every((p) =>
                      data.permissions.includes(p)
                    );
                    const someSelected = modulePermissions.some((p) =>
                      data.permissions.includes(p)
                    );

                    return (
                      <div key={module} className='col-md-6 col-lg-4'>
                        <div className='card card-flush h-100'>
                          <div className='card-header'>
                            <div className='card-title'>
                              <div className='form-check form-check-custom form-check-solid'>
                                <input
                                  className='form-check-input'
                                  type='checkbox'
                                  checked={allSelected}
                                  onChange={() => handleModuleToggle(module)}
                                  style={{
                                    opacity: someSelected && !allSelected ? 0.5 : 1,
                                  }}
                                />
                                <label className='form-check-label fw-bold text-uppercase ms-2'>
                                  {module}
                                </label>
                              </div>
                            </div>
                          </div>
                          <div className='card-body pt-1'>
                            {perms.map((permission) => (
                              <div
                                key={permission.id}
                                className='form-check form-check-custom form-check-solid mb-3'
                              >
                                <input
                                  className='form-check-input'
                                  type='checkbox'
                                  value={permission.name}
                                  checked={data.permissions.includes(permission.name)}
                                  onChange={() => handlePermissionToggle(permission.name)}
                                />
                                <label className='form-check-label text-gray-700'>
                                  {permission.name}
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {errors.permissions && (
                  <div className='text-danger mt-3'>{errors.permissions}</div>
                )}
              </div>

              {/* Actions */}
              <div className='d-flex justify-content-end gap-3'>
                <a href={roleRoutes.index().url} className='btn btn-light'>
                  {intl.formatMessage({ id: 'COMMON.CANCEL' })}
                </a>
                <button type='submit' className='btn btn-primary' disabled={processing}>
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

RoleEdit.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>;

export default RoleEdit;

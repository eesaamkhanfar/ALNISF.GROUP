import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FC, FormEventHandler } from 'react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { KTCard, KTCardBody, KTIcon } from '@/_metronic/helpers';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { Content } from '@/_metronic/layout/components/Content';
import * as roleRoutes from '@/routes/super-admin/roles';

interface Permission {
    id: number;
    name: string;
}

interface PermissionGroup {
    [resource: string]: Permission[];
}

interface Role {
    id: number;
    name: string;
    permissions: number[];
}

interface Props {
    role: Role;
    permissions: PermissionGroup;
}

const Edit: FC<Props> = ({ role, permissions }) => {
    const intl = useIntl();

    const { data, setData, put, processing, errors } = useForm({
        name: role.name,
        permissions: role.permissions || [],
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(roleRoutes.update(role.id).url);
    };

    const handlePermissionToggle = (permissionId: number) => {
        if (data.permissions.includes(permissionId)) {
            setData('permissions', data.permissions.filter((id) => id !== permissionId));
        } else {
            setData('permissions', [...data.permissions, permissionId]);
        }
    };

    const handleSelectAllInGroup = (groupPermissions: Permission[]) => {
        const groupIds = groupPermissions.map((p) => p.id);
        const allSelected = groupIds.every((id) => data.permissions.includes(id));

        if (allSelected) {
            setData('permissions', data.permissions.filter((id) => !groupIds.includes(id)));
        } else {
            const newPermissions = [...data.permissions];
            groupIds.forEach((id) => {
                if (!newPermissions.includes(id)) {
                    newPermissions.push(id);
                }
            });
            setData('permissions', newPermissions);
        }
    };

    return (
        <>
            <Head title={intl.formatMessage({ id: 'SUPERADMIN.ROLES.EDIT' })} />

            <Toolbar />
            <Content>
                <KTCard>
                    {/* begin::Header */}
                    <div className='card-header'>
                        <h3 className='card-title'>
                            {intl.formatMessage({ id: 'SUPERADMIN.ROLES.EDIT' })}: {role.name}
                        </h3>
                        <div className='card-toolbar'>
                            <Link
                                href={roleRoutes.index().url}
                                className='btn btn-sm btn-light'
                            >
                                <KTIcon iconName='arrow-left' className='fs-3' />
                                {intl.formatMessage({ id: 'SUPERADMIN.ROLES.BACK_TO_LIST' })}
                            </Link>
                        </div>
                    </div>
                    {/* end::Header */}

                    {/* begin::Body */}
                    <KTCardBody className='py-4'>
                        <form onSubmit={submit} className='form'>
                            {/* Role Name */}
                            <div className='fv-row mb-7'>
                                <label className='required fw-bold fs-6 mb-2'>
                                    {intl.formatMessage({ id: 'SUPERADMIN.ROLES.ROLE_NAME' })}
                                </label>
                                <input
                                    type='text'
                                    className={`form-control form-control-solid ${errors.name ? 'is-invalid' : ''}`}
                                    placeholder={intl.formatMessage({ id: 'SUPERADMIN.ROLES.PLACEHOLDER_NAME' })}
                                    value={data.name}
                                    onChange={(e) => setData('name', e.target.value)}
                                />
                                {errors.name && (
                                    <div className='invalid-feedback d-block'>{errors.name}</div>
                                )}
                            </div>

                            {/* Permissions */}
                            <div className='fv-row mb-7'>
                                <label className='fw-bold fs-6 mb-4'>
                                    {intl.formatMessage({ id: 'SUPERADMIN.ROLES.PERMISSIONS' })}
                                </label>
                                <div className='row'>
                                    {Object.entries(permissions).map(([resource, perms]) => (
                                        <div key={resource} className='col-md-6 mb-5'>
                                            <div className='border border-gray-300 rounded p-4'>
                                                <div className='d-flex justify-content-between align-items-center mb-3'>
                                                    <h5 className='mb-0 text-capitalize'>{resource}</h5>
                                                    <button
                                                        type='button'
                                                        className='btn btn-sm btn-light-primary'
                                                        onClick={() => handleSelectAllInGroup(perms)}
                                                    >
                                                        {perms.every((p) => data.permissions.includes(p.id))
                                                            ? intl.formatMessage({ id: 'SUPERADMIN.ROLES.DESELECT_ALL' })
                                                            : intl.formatMessage({ id: 'SUPERADMIN.ROLES.SELECT_ALL' })}
                                                    </button>
                                                </div>
                                                {perms.map((permission) => (
                                                    <label
                                                        key={permission.id}
                                                        className='form-check form-check-custom form-check-solid mb-2'
                                                    >
                                                        <input
                                                            className='form-check-input'
                                                            type='checkbox'
                                                            checked={data.permissions.includes(permission.id)}
                                                            onChange={() => handlePermissionToggle(permission.id)}
                                                        />
                                                        <span className='form-check-label text-gray-800'>
                                                            {permission.name}
                                                        </span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                {errors.permissions && (
                                    <div className='invalid-feedback d-block'>{errors.permissions}</div>
                                )}
                            </div>

                            {/* Actions */}
                            <div className='text-center pt-15'>
                                <Link
                                    href={roleRoutes.index().url}
                                    className='btn btn-light me-3'
                                >
                                    {intl.formatMessage({ id: 'SUPERADMIN.ROLES.CANCEL' })}
                                </Link>

                                <button
                                    type='submit'
                                    className='btn btn-primary'
                                    disabled={processing}
                                >
                                    {processing ? (
                                        <>
                                            <span className='spinner-border spinner-border-sm me-2' />
                                            {intl.formatMessage({ id: 'SUPERADMIN.ROLES.UPDATING' })}
                                        </>
                                    ) : (
                                        <>
                                            <KTIcon iconName='check' className='fs-3' />
                                            {intl.formatMessage({ id: 'SUPERADMIN.ROLES.UPDATE_BUTTON' })}
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </KTCardBody>
                    {/* end::Body */}
                </KTCard>
            </Content>
        </>
    );
};

Edit.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>;

export default Edit;

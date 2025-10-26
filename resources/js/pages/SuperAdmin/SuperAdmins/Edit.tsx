import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FC, FormEventHandler } from 'react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { KTCard, KTCardBody, KTIcon } from '@/_metronic/helpers';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { Content } from '@/_metronic/layout/components/Content';
import * as superAdminRoutes from '@/routes/super-admin/super-admins';

interface Role {
    id: number;
    name: string;
}

interface Tenant {
    id: string;
    name: string;
    domains: string[];
}

interface SuperAdmin {
    id: number;
    name: string;
    email: string;
    is_active: boolean;
    role_type: 'all_companies' | 'specific_companies';
    roles: number[];
    tenants: string[];
}

interface Props {
    superAdmin: SuperAdmin;
    roles: Role[];
    tenants: Tenant[];
}

const Edit: FC<Props> = ({ superAdmin, roles, tenants }) => {
    const intl = useIntl();

    const { data, setData, put, processing, errors } = useForm({
        name: superAdmin.name,
        email: superAdmin.email,
        password: '',
        password_confirmation: '',
        is_active: superAdmin.is_active,
        role_type: superAdmin.role_type,
        roles: superAdmin.roles || [],
        tenants: superAdmin.tenants || [],
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(superAdminRoutes.update(superAdmin.id).url);
    };

    const handleRoleToggle = (roleId: number) => {
        if (data.roles.includes(roleId)) {
            setData('roles', data.roles.filter((id) => id !== roleId));
        } else {
            setData('roles', [...data.roles, roleId]);
        }
    };

    const handleTenantToggle = (tenantId: string) => {
        if (data.tenants.includes(tenantId)) {
            setData('tenants', data.tenants.filter((id) => id !== tenantId));
        } else {
            setData('tenants', [...data.tenants, tenantId]);
        }
    };

    return (
        <>
            <Head title={intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.EDIT' })} />

            <Toolbar />
            <Content>
                <KTCard>
                    {/* begin::Header */}
                    <div className='card-header'>
                        <h3 className='card-title'>
                            {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.EDIT' })}: {superAdmin.name}
                        </h3>
                        <div className='card-toolbar'>
                            <Link
                                href={superAdminRoutes.index().url}
                                className='btn btn-sm btn-light me-3'
                            >
                                <KTIcon iconName='arrow-left' className='fs-3' />
                                {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.BACK_TO_LIST' })}
                            </Link>
                            <Link
                                href={superAdminRoutes.show(superAdmin.id).url}
                                className='btn btn-sm btn-primary'
                            >
                                <KTIcon iconName='eye' className='fs-3' />
                                {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.VIEW_DETAILS' })}
                            </Link>
                        </div>
                    </div>
                    {/* end::Header */}

                    {/* begin::Body */}
                    <KTCardBody className='py-4'>
                        <form onSubmit={submit} className='form'>
                            <div className='row'>
                                {/* Left Column */}
                                <div className='col-md-6'>
                                    {/* Name */}
                                    <div className='fv-row mb-7'>
                                        <label className='required fw-bold fs-6 mb-2'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.NAME' })}
                                        </label>
                                        <input
                                            type='text'
                                            className={`form-control form-control-solid ${errors.name ? 'is-invalid' : ''}`}
                                            placeholder={intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.PLACEHOLDER_NAME' })}
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                        />
                                        {errors.name && (
                                            <div className='invalid-feedback d-block'>{errors.name}</div>
                                        )}
                                    </div>

                                    {/* Email */}
                                    <div className='fv-row mb-7'>
                                        <label className='required fw-bold fs-6 mb-2'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.EMAIL' })}
                                        </label>
                                        <input
                                            type='email'
                                            className={`form-control form-control-solid ${errors.email ? 'is-invalid' : ''}`}
                                            placeholder={intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.PLACEHOLDER_EMAIL' })}
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                        />
                                        {errors.email && (
                                            <div className='invalid-feedback d-block'>{errors.email}</div>
                                        )}
                                    </div>

                                    {/* Password (Optional) */}
                                    <div className='fv-row mb-7'>
                                        <label className='fw-bold fs-6 mb-2'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.PASSWORD' })}
                                        </label>
                                        <input
                                            type='password'
                                            className={`form-control form-control-solid ${errors.password ? 'is-invalid' : ''}`}
                                            placeholder={intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.PLACEHOLDER_PASSWORD_OPTIONAL' })}
                                            value={data.password}
                                            onChange={(e) => setData('password', e.target.value)}
                                        />
                                        {errors.password && (
                                            <div className='invalid-feedback d-block'>{errors.password}</div>
                                        )}
                                        <div className='form-text'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.PASSWORD_HELP_EDIT' })}
                                        </div>
                                    </div>

                                    {/* Password Confirmation */}
                                    {data.password && (
                                        <div className='fv-row mb-7'>
                                            <label className='required fw-bold fs-6 mb-2'>
                                                {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.PASSWORD_CONFIRM' })}
                                            </label>
                                            <input
                                                type='password'
                                                className={`form-control form-control-solid ${errors.password_confirmation ? 'is-invalid' : ''}`}
                                                placeholder={intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.PLACEHOLDER_PASSWORD_CONFIRM' })}
                                                value={data.password_confirmation}
                                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                            />
                                            {errors.password_confirmation && (
                                                <div className='invalid-feedback d-block'>{errors.password_confirmation}</div>
                                            )}
                                        </div>
                                    )}

                                    {/* Active Status */}
                                    <div className='fv-row mb-7'>
                                        <label className='form-check form-switch form-check-custom form-check-solid'>
                                            <input
                                                className='form-check-input'
                                                type='checkbox'
                                                checked={data.is_active}
                                                onChange={(e) => setData('is_active', e.target.checked)}
                                            />
                                            <span className='form-check-label fw-bold'>
                                                {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.IS_ACTIVE' })}
                                            </span>
                                        </label>
                                    </div>
                                </div>

                                {/* Right Column */}
                                <div className='col-md-6'>
                                    {/* Role Type */}
                                    <div className='fv-row mb-7'>
                                        <label className='required fw-bold fs-6 mb-2'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ROLE_TYPE_LABEL' })}
                                        </label>
                                        <select
                                            className={`form-select form-select-solid ${errors.role_type ? 'is-invalid' : ''}`}
                                            value={data.role_type}
                                            onChange={(e) => setData('role_type', e.target.value as 'all_companies' | 'specific_companies')}
                                        >
                                            <option value='all_companies'>
                                                {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ALL_COMPANIES' })}
                                            </option>
                                            <option value='specific_companies'>
                                                {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.SPECIFIC_COMPANIES' })}
                                            </option>
                                        </select>
                                        {errors.role_type && (
                                            <div className='invalid-feedback d-block'>{errors.role_type}</div>
                                        )}
                                        <div className='form-text'>
                                            {data.role_type === 'all_companies'
                                                ? intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ALL_COMPANIES_HELP' })
                                                : intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.SPECIFIC_COMPANIES_HELP' })}
                                        </div>
                                    </div>

                                    {/* Roles Selection */}
                                    <div className='fv-row mb-7'>
                                        <label className='fw-bold fs-6 mb-2'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ROLES' })}
                                        </label>
                                        <div className='border border-gray-300 rounded p-4'>
                                            {roles.length > 0 ? (
                                                roles.map((role) => (
                                                    <label key={role.id} className='form-check form-check-custom form-check-solid mb-3'>
                                                        <input
                                                            className='form-check-input'
                                                            type='checkbox'
                                                            checked={data.roles.includes(role.id)}
                                                            onChange={() => handleRoleToggle(role.id)}
                                                        />
                                                        <span className='form-check-label'>{role.name}</span>
                                                    </label>
                                                ))
                                            ) : (
                                                <span className='text-muted'>
                                                    {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.NO_ROLES_AVAILABLE' })}
                                                </span>
                                            )}
                                        </div>
                                        {errors.roles && (
                                            <div className='invalid-feedback d-block'>{errors.roles}</div>
                                        )}
                                    </div>

                                    {/* Companies Assignment (only for specific_companies) */}
                                    {data.role_type === 'specific_companies' && (
                                        <div className='fv-row mb-7'>
                                            <label className='fw-bold fs-6 mb-2'>
                                                {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ASSIGNED_COMPANIES' })}
                                            </label>
                                            <div className='border border-gray-300 rounded p-4' style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                                {tenants.length > 0 ? (
                                                    tenants.map((tenant) => (
                                                        <label key={tenant.id} className='form-check form-check-custom form-check-solid mb-3'>
                                                            <input
                                                                className='form-check-input'
                                                                type='checkbox'
                                                                checked={data.tenants.includes(tenant.id)}
                                                                onChange={() => handleTenantToggle(tenant.id)}
                                                            />
                                                            <span className='form-check-label'>
                                                                {tenant.name}
                                                                {tenant.domains.length > 0 && (
                                                                    <span className='text-muted d-block fs-7'>
                                                                        {tenant.domains[0]}
                                                                    </span>
                                                                )}
                                                            </span>
                                                        </label>
                                                    ))
                                                ) : (
                                                    <span className='text-muted'>
                                                        {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.NO_COMPANIES_AVAILABLE' })}
                                                    </span>
                                                )}
                                            </div>
                                            {errors.tenants && (
                                                <div className='invalid-feedback d-block'>{errors.tenants}</div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Actions */}
                            <div className='text-center pt-15'>
                                <Link
                                    href={superAdminRoutes.index().url}
                                    className='btn btn-light me-3'
                                >
                                    {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.CANCEL' })}
                                </Link>

                                <button
                                    type='submit'
                                    className='btn btn-primary'
                                    disabled={processing}
                                >
                                    {processing ? (
                                        <>
                                            <span className='spinner-border spinner-border-sm me-2' />
                                            {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.UPDATING' })}
                                        </>
                                    ) : (
                                        <>
                                            <KTIcon iconName='check' className='fs-3' />
                                            {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.UPDATE_BUTTON' })}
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

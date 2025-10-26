import { Head, Link } from '@inertiajs/react';
import { FC } from 'react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { KTCard, KTCardBody, KTIcon } from '@/_metronic/helpers';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { Content } from '@/_metronic/layout/components/Content';
import * as superAdminRoutes from '@/routes/super-admin/super-admins';

interface Role {
    id: number;
    name: string;
    permissions_count: number;
}

interface TenantDomain {
    id: number;
    domain: string;
}

interface Tenant {
    id: string;
    name: string;
    domains: TenantDomain[];
}

interface SuperAdmin {
    id: number;
    name: string;
    email: string;
    is_active: boolean;
    role_type: 'all_companies' | 'specific_companies';
    email_verified_at?: string;
    created_at: string;
    updated_at: string;
    roles: Role[];
    tenants: Tenant[];
}

interface Props {
    superAdmin: SuperAdmin;
}

const Show: FC<Props> = ({ superAdmin }) => {
    const intl = useIntl();

    const formatDate = (dateString?: string) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString();
    };

    const formatDateTime = (dateString: string) => {
        return new Date(dateString).toLocaleString();
    };

    return (
        <>
            <Head title={superAdmin.name} />

            <Toolbar />
            <Content>
                {/* begin::Super Admin Details */}
                <div className='row g-5 g-xxl-8'>
                    {/* begin::Col */}
                    <div className='col-xl-8'>
                        <KTCard>
                            {/* begin::Header */}
                            <div className='card-header border-0 pt-6'>
                                <h3 className='card-title align-items-start flex-column'>
                                    <span className='card-label fw-bold fs-3 mb-1'>
                                        {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ADMIN_INFORMATION' })}
                                    </span>
                                    <span className='text-muted mt-1 fw-semibold fs-7'>
                                        {superAdmin.name} {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.DETAILS' })}
                                    </span>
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
                                        href={superAdminRoutes.edit(superAdmin.id).url}
                                        className='btn btn-sm btn-primary'
                                    >
                                        <KTIcon iconName='pencil' className='fs-3' />
                                        {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.EDIT_ADMIN' })}
                                    </Link>
                                </div>
                            </div>
                            {/* end::Header */}

                            {/* begin::Body */}
                            <KTCardBody className='py-4'>
                                <div className='row mb-7'>
                                    <label className='col-lg-4 fw-bold text-muted'>
                                        {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.NAME' })}
                                    </label>
                                    <div className='col-lg-8'>
                                        <span className='fw-bolder fs-6 text-gray-800'>{superAdmin.name}</span>
                                    </div>
                                </div>

                                <div className='row mb-7'>
                                    <label className='col-lg-4 fw-bold text-muted'>
                                        {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.EMAIL' })}
                                    </label>
                                    <div className='col-lg-8'>
                                        <a href={`mailto:${superAdmin.email}`} className='fw-bold fs-6 text-gray-800 text-hover-primary'>
                                            {superAdmin.email}
                                        </a>
                                    </div>
                                </div>

                                <div className='row mb-7'>
                                    <label className='col-lg-4 fw-bold text-muted'>
                                        {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.STATUS' })}
                                    </label>
                                    <div className='col-lg-8'>
                                        <span
                                            className={`badge ${
                                                superAdmin.is_active
                                                    ? 'badge-light-success'
                                                    : 'badge-light-danger'
                                            }`}
                                        >
                                            {superAdmin.is_active
                                                ? intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ACTIVE' })
                                                : intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.INACTIVE' })}
                                        </span>
                                    </div>
                                </div>

                                <div className='row mb-7'>
                                    <label className='col-lg-4 fw-bold text-muted'>
                                        {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ROLE_TYPE' })}
                                    </label>
                                    <div className='col-lg-8'>
                                        <span
                                            className={`badge ${
                                                superAdmin.role_type === 'all_companies'
                                                    ? 'badge-light-success'
                                                    : 'badge-light-info'
                                            }`}
                                        >
                                            {superAdmin.role_type === 'all_companies'
                                                ? intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ALL_COMPANIES' })
                                                : intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.SPECIFIC_COMPANIES' })}
                                        </span>
                                    </div>
                                </div>

                                <div className='row mb-7'>
                                    <label className='col-lg-4 fw-bold text-muted'>
                                        {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.EMAIL_VERIFIED' })}
                                    </label>
                                    <div className='col-lg-8'>
                                        <span className='fw-bold fs-6 text-gray-800'>
                                            {superAdmin.email_verified_at
                                                ? formatDateTime(superAdmin.email_verified_at)
                                                : intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.NOT_VERIFIED' })}
                                        </span>
                                    </div>
                                </div>

                                <div className='row mb-7'>
                                    <label className='col-lg-4 fw-bold text-muted'>
                                        {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.CREATED_AT' })}
                                    </label>
                                    <div className='col-lg-8'>
                                        <span className='fw-bold fs-6 text-gray-800'>
                                            {formatDateTime(superAdmin.created_at)}
                                        </span>
                                    </div>
                                </div>

                                <div className='row mb-7'>
                                    <label className='col-lg-4 fw-bold text-muted'>
                                        {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.UPDATED_AT' })}
                                    </label>
                                    <div className='col-lg-8'>
                                        <span className='fw-bold fs-6 text-gray-800'>
                                            {formatDateTime(superAdmin.updated_at)}
                                        </span>
                                    </div>
                                </div>
                            </KTCardBody>
                            {/* end::Body */}
                        </KTCard>
                    </div>
                    {/* end::Col */}

                    {/* begin::Col */}
                    <div className='col-xl-4'>
                        {/* begin::Quick Actions */}
                        <KTCard className='mb-5 mb-xxl-8'>
                            <div className='card-header border-0 pt-6'>
                                <h3 className='card-title align-items-start flex-column'>
                                    <span className='card-label fw-bold fs-3 mb-1'>
                                        {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.QUICK_ACTIONS' })}
                                    </span>
                                </h3>
                            </div>
                            <KTCardBody className='py-4'>
                                <div className='d-flex flex-column gap-3'>
                                    <Link
                                        href={superAdminRoutes.edit(superAdmin.id).url}
                                        className='btn btn-light-primary'
                                    >
                                        <KTIcon iconName='pencil' className='fs-3' />
                                        {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.EDIT_ADMIN' })}
                                    </Link>
                                </div>
                            </KTCardBody>
                        </KTCard>
                        {/* end::Quick Actions */}

                        {/* begin::Roles */}
                        <KTCard className='mb-5 mb-xxl-8'>
                            <div className='card-header border-0 pt-6'>
                                <h3 className='card-title align-items-start flex-column'>
                                    <span className='card-label fw-bold fs-3 mb-1'>
                                        {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ASSIGNED_ROLES' })}
                                    </span>
                                    <span className='text-muted mt-1 fw-semibold fs-7'>
                                        {intl.formatMessage(
                                            { id: 'SUPERADMIN.SUPER_ADMINS.ROLES_COUNT' },
                                            { count: superAdmin.roles.length }
                                        )}
                                    </span>
                                </h3>
                            </div>
                            <KTCardBody className='py-4'>
                                {superAdmin.roles.length > 0 ? (
                                    superAdmin.roles.map((role) => (
                                        <div key={role.id} className='d-flex align-items-center mb-5'>
                                            <div className='symbol symbol-40px me-4'>
                                                <div className='symbol-label fs-6 fw-bold bg-light-primary text-primary'>
                                                    <KTIcon iconName='shield-tick' className='fs-2' />
                                                </div>
                                            </div>
                                            <div className='d-flex flex-column'>
                                                <span className='text-gray-800 fw-bold fs-6'>
                                                    {role.name}
                                                </span>
                                                <span className='text-muted fw-semibold fs-7'>
                                                    {intl.formatMessage(
                                                        { id: 'SUPERADMIN.SUPER_ADMINS.PERMISSIONS_COUNT' },
                                                        { count: role.permissions_count }
                                                    )}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <span className='text-muted'>
                                        {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.NO_ROLES' })}
                                    </span>
                                )}
                            </KTCardBody>
                        </KTCard>
                        {/* end::Roles */}

                        {/* begin::Assigned Companies (only for specific_companies) */}
                        {superAdmin.role_type === 'specific_companies' && (
                            <KTCard>
                                <div className='card-header border-0 pt-6'>
                                    <h3 className='card-title align-items-start flex-column'>
                                        <span className='card-label fw-bold fs-3 mb-1'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.ASSIGNED_COMPANIES' })}
                                        </span>
                                        <span className='text-muted mt-1 fw-semibold fs-7'>
                                            {intl.formatMessage(
                                                { id: 'SUPERADMIN.SUPER_ADMINS.COMPANIES_ASSIGNED_COUNT' },
                                                { count: superAdmin.tenants.length }
                                            )}
                                        </span>
                                    </h3>
                                </div>
                                <KTCardBody className='py-4'>
                                    {superAdmin.tenants.length > 0 ? (
                                        superAdmin.tenants.map((tenant) => (
                                            <div key={tenant.id} className='d-flex align-items-center mb-5'>
                                                <div className='symbol symbol-40px me-4'>
                                                    <div className='symbol-label fs-6 fw-bold bg-light-success text-success'>
                                                        {tenant.name.charAt(0).toUpperCase()}
                                                    </div>
                                                </div>
                                                <div className='d-flex flex-column'>
                                                    <span className='text-gray-800 fw-bold fs-6'>
                                                        {tenant.name}
                                                    </span>
                                                    {tenant.domains.length > 0 && (
                                                        <a
                                                            href={`https://${tenant.domains[0].domain}.alnisf.group`}
                                                            target='_blank'
                                                            rel='noopener noreferrer'
                                                            className='text-muted fw-semibold fs-7 text-hover-primary'
                                                        >
                                                            {tenant.domains[0].domain}.alnisf.group
                                                            <KTIcon iconName='arrow-up-right' className='fs-7 ms-1' />
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <span className='text-muted'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.NO_COMPANIES_ASSIGNED' })}
                                        </span>
                                    )}
                                </KTCardBody>
                            </KTCard>
                        )}
                        {/* end::Assigned Companies */}
                    </div>
                    {/* end::Col */}
                </div>
                {/* end::Super Admin Details */}
            </Content>
        </>
    );
};

Show.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>;

export default Show;

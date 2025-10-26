import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FC, FormEvent, useState } from 'react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { KTCard, KTCardBody, KTIcon } from '@/_metronic/helpers';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { Content } from '@/_metronic/layout/components/Content';
import * as companyRoutes from '@/routes/super-admin/companies';
import { confirm } from '@/utils/confirm';

interface Domain {
    id: number;
    domain: string;
}

interface SuperAdmin {
    id: number;
    name: string;
    email: string;
}

interface Company {
    id: number;
    name: string;
    email: string;
    phone?: string;
    address?: string;
    is_active: boolean;
    trial_ends_at?: string;
    subscription_ends_at?: string;
    created_at: string;
    updated_at: string;
    domains: Domain[];
    superAdmins?: SuperAdmin[];
}

interface Props {
    company: Company;
}

const Show: FC<Props> = ({ company }) => {
    const intl = useIntl();
    const { auth } = usePage<{ auth: { permissions: string[] } }>().props;
    const [showPasswordForm, setShowPasswordForm] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        new_password: '',
        new_password_confirmation: '',
    });

    const formatDate = (dateString?: string) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString();
    };

    const formatDateTime = (dateString: string) => {
        return new Date(dateString).toLocaleString();
    };

    const handlePasswordReset = async (e: FormEvent) => {
        e.preventDefault();

        const confirmed = await confirm({
            title: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.RESET_PASSWORD_TITLE' }),
            text: intl.formatMessage(
                { id: 'SUPERADMIN.COMPANIES.RESET_PASSWORD_DESC' },
                { email: company.email }
            ),
            icon: 'warning',
            confirmButtonText: intl.formatMessage({ id: 'COMMON.RESET_PASSWORD' }),
            cancelButtonText: intl.formatMessage({ id: 'COMMON.CANCEL' }),
        });

        if (confirmed) {
            post(companyRoutes.resetAdminPassword(company.id).url, {
                onSuccess: () => {
                    reset();
                    setShowPasswordForm(false);
                },
            });
        }
    };

    return (
        <>
            <Head title={company.name} />

            <Toolbar />
            <Content>
                {/* begin::Company Details */}
                <div className='row g-5 g-xxl-8'>
                    {/* begin::Col */}
                    <div className='col-xl-8'>
                        <KTCard>
                            {/* begin::Header */}
                            <div className='card-header border-0 pt-6'>
                                <h3 className='card-title align-items-start flex-column'>
                                    <span className='card-label fw-bold fs-3 mb-1'>Company Information</span>
                                    <span className='text-muted mt-1 fw-semibold fs-7'>
                                        {company.name} Details
                                    </span>
                                </h3>
                                <div className='card-toolbar'>
                                    <Link
                                        href={companyRoutes.index().url}
                                        className='btn btn-sm btn-light me-3'
                                    >
                                        <KTIcon iconName='arrow-left' className='fs-3' />
                                        Back to List
                                    </Link>
                                    <Link
                                        href={companyRoutes.edit(company.id).url}
                                        className='btn btn-sm btn-primary'
                                    >
                                        <KTIcon iconName='pencil' className='fs-3' />
                                        Edit Company
                                    </Link>
                                </div>
                            </div>
                            {/* end::Header */}

                            {/* begin::Body */}
                            <KTCardBody className='py-4'>
                                <div className='row mb-7'>
                                    <label className='col-lg-4 fw-bold text-muted'>Company Name</label>
                                    <div className='col-lg-8'>
                                        <span className='fw-bolder fs-6 text-gray-800'>{company.name}</span>
                                    </div>
                                </div>

                                <div className='row mb-7'>
                                    <label className='col-lg-4 fw-bold text-muted'>Email</label>
                                    <div className='col-lg-8'>
                                        <a href={`mailto:${company.email}`} className='fw-bold fs-6 text-gray-800 text-hover-primary'>
                                            {company.email}
                                        </a>
                                    </div>
                                </div>

                                <div className='row mb-7'>
                                    <label className='col-lg-4 fw-bold text-muted'>Phone</label>
                                    <div className='col-lg-8'>
                                        <span className='fw-bold fs-6 text-gray-800'>
                                            {company.phone || '-'}
                                        </span>
                                    </div>
                                </div>

                                <div className='row mb-7'>
                                    <label className='col-lg-4 fw-bold text-muted'>Address</label>
                                    <div className='col-lg-8'>
                                        <span className='fw-bold fs-6 text-gray-800'>
                                            {company.address || '-'}
                                        </span>
                                    </div>
                                </div>

                                <div className='row mb-7'>
                                    <label className='col-lg-4 fw-bold text-muted'>Status</label>
                                    <div className='col-lg-8'>
                                        <span
                                            className={`badge ${
                                                company.is_active
                                                    ? 'badge-light-success'
                                                    : 'badge-light-danger'
                                            }`}
                                        >
                                            {company.is_active ? 'Active' : 'Inactive'}
                                        </span>
                                    </div>
                                </div>

                                <div className='row mb-7'>
                                    <label className='col-lg-4 fw-bold text-muted'>Domain</label>
                                    <div className='col-lg-8'>
                                        {company.domains.length > 0 ? (
                                            (() => {
                                                const domain = company.domains[0].domain;
                                                const fullDomain = domain.includes('.alnisf.group') ? domain : `${domain}.alnisf.group`;
                                                return (
                                                    <a
                                                        href={`https://${fullDomain}`}
                                                        target='_blank'
                                                        rel='noopener noreferrer'
                                                        className='fw-bold fs-6 text-primary text-hover-success'
                                                    >
                                                        {fullDomain}
                                                        <KTIcon iconName='arrow-up-right' className='fs-6 ms-1' />
                                                    </a>
                                                );
                                            })()
                                        ) : (
                                            <span className='fw-bold fs-6 text-gray-400'>No domain</span>
                                        )}
                                    </div>
                                </div>

                                <div className='row mb-7'>
                                    <label className='col-lg-4 fw-bold text-muted'>Created At</label>
                                    <div className='col-lg-8'>
                                        <span className='fw-bold fs-6 text-gray-800'>
                                            {formatDateTime(company.created_at)}
                                        </span>
                                    </div>
                                </div>

                                <div className='row mb-7'>
                                    <label className='col-lg-4 fw-bold text-muted'>Last Updated</label>
                                    <div className='col-lg-8'>
                                        <span className='fw-bold fs-6 text-gray-800'>
                                            {formatDateTime(company.updated_at)}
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
                                    <span className='card-label fw-bold fs-3 mb-1'>Quick Actions</span>
                                </h3>
                            </div>
                            <KTCardBody className='py-4'>
                                <div className='d-flex flex-column gap-3'>
                                    <Link
                                        href={companyRoutes.edit(company.id).url}
                                        className='btn btn-light-primary'
                                    >
                                        <KTIcon iconName='pencil' className='fs-3' />
                                        Edit Company
                                    </Link>

                                    {company.domains.length > 0 && (
                                        (() => {
                                            const domain = company.domains[0].domain;
                                            const fullDomain = domain.includes('.alnisf.group') ? domain : `${domain}.alnisf.group`;
                                            return (
                                                <a
                                                    href={`https://${fullDomain}`}
                                                    target='_blank'
                                                    rel='noopener noreferrer'
                                                    className='btn btn-light-success'
                                                >
                                                    <KTIcon iconName='rocket' className='fs-3' />
                                                    Visit Tenant Site
                                                </a>
                                            );
                                        })()
                                    )}
                                </div>
                            </KTCardBody>
                        </KTCard>
                        {/* end::Quick Actions */}

                        {/* begin::Reset Admin Password */}
                        {auth.permissions.includes('companies.reset-admin-password') && (
                            <KTCard className='mb-5 mb-xxl-8'>
                                <div className='card-header border-0 pt-6'>
                                    <h3 className='card-title align-items-start flex-column'>
                                        <span className='card-label fw-bold fs-3 mb-1'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.RESET_ADMIN_PASSWORD' })}
                                        </span>
                                        <span className='text-muted mt-1 fw-semibold fs-7'>
                                            {intl.formatMessage(
                                                { id: 'SUPERADMIN.COMPANIES.DEFAULT_PASSWORD_INFO' },
                                                { email: company.email }
                                            )}
                                        </span>
                                    </h3>
                                </div>
                                <KTCardBody className='py-4'>
                                    {!showPasswordForm ? (
                                        <button
                                            type='button'
                                            className='btn btn-light-warning w-100'
                                            onClick={() => setShowPasswordForm(true)}
                                        >
                                            <KTIcon iconName='lock' className='fs-3' />
                                            {intl.formatMessage({ id: 'COMMON.RESET_PASSWORD' })}
                                        </button>
                                    ) : (
                                        <form onSubmit={handlePasswordReset}>
                                            <div className='mb-5'>
                                                <label className='form-label required fw-bold'>
                                                    {intl.formatMessage({ id: 'COMMON.NEW_PASSWORD' })}
                                                </label>
                                                <input
                                                    type='password'
                                                    className={`form-control ${errors.new_password ? 'is-invalid' : ''}`}
                                                    value={data.new_password}
                                                    onChange={(e) => setData('new_password', e.target.value)}
                                                    required
                                                    minLength={8}
                                                    autoComplete='new-password'
                                                />
                                                {errors.new_password && (
                                                    <div className='invalid-feedback'>{errors.new_password}</div>
                                                )}
                                            </div>

                                            <div className='mb-7'>
                                                <label className='form-label required fw-bold'>
                                                    {intl.formatMessage({ id: 'COMMON.CONFIRM_PASSWORD' })}
                                                </label>
                                                <input
                                                    type='password'
                                                    className='form-control'
                                                    value={data.new_password_confirmation}
                                                    onChange={(e) => setData('new_password_confirmation', e.target.value)}
                                                    required
                                                    minLength={8}
                                                    autoComplete='new-password'
                                                />
                                            </div>

                                            <div className='d-flex gap-3'>
                                                <button
                                                    type='submit'
                                                    className='btn btn-warning flex-grow-1'
                                                    disabled={processing}
                                                >
                                                    {processing ? (
                                                        <span>{intl.formatMessage({ id: 'COMMON.PROCESSING' })}</span>
                                                    ) : (
                                                        <span>{intl.formatMessage({ id: 'COMMON.RESET_PASSWORD' })}</span>
                                                    )}
                                                </button>
                                                <button
                                                    type='button'
                                                    className='btn btn-light'
                                                    onClick={() => {
                                                        setShowPasswordForm(false);
                                                        reset();
                                                    }}
                                                    disabled={processing}
                                                >
                                                    {intl.formatMessage({ id: 'COMMON.CANCEL' })}
                                                </button>
                                            </div>
                                        </form>
                                    )}
                                </KTCardBody>
                            </KTCard>
                        )}
                        {/* end::Reset Admin Password */}

                        {/* begin::Super Admins */}
                        {company.superAdmins && company.superAdmins.length > 0 && (
                            <KTCard>
                                <div className='card-header border-0 pt-6'>
                                    <h3 className='card-title align-items-start flex-column'>
                                        <span className='card-label fw-bold fs-3 mb-1'>Super Admins</span>
                                        <span className='text-muted mt-1 fw-semibold fs-7'>
                                            {company.superAdmins.length} assigned
                                        </span>
                                    </h3>
                                </div>
                                <KTCardBody className='py-4'>
                                    {company.superAdmins.map((admin) => (
                                        <div key={admin.id} className='d-flex align-items-center mb-5'>
                                            <div className='symbol symbol-40px me-4'>
                                                <div className='symbol-label fs-6 fw-bold bg-light-primary text-primary'>
                                                    {admin.name.charAt(0).toUpperCase()}
                                                </div>
                                            </div>
                                            <div className='d-flex flex-column'>
                                                <span className='text-gray-800 fw-bold fs-6'>
                                                    {admin.name}
                                                </span>
                                                <span className='text-muted fw-semibold fs-7'>
                                                    {admin.email}
                                                </span>
                                            </div>
                                        </div>
                                    ))}
                                </KTCardBody>
                            </KTCard>
                        )}
                        {/* end::Super Admins */}
                    </div>
                    {/* end::Col */}
                </div>
                {/* end::Company Details */}
            </Content>
        </>
    );
};

Show.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>;

export default Show;

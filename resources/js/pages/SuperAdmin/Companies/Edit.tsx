import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FC, FormEventHandler } from 'react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { KTCard, KTCardBody, KTIcon } from '@/_metronic/helpers';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { Content } from '@/_metronic/layout/components/Content';
import { LanguageTabsInput, Language } from '@/components/LanguageTabsInput';
import * as companyRoutes from '@/routes/super-admin/companies';

interface Domain {
    id: number;
    domain: string;
}

interface Company {
    id: number;
    name: Record<string, string> | string; // Can be object (translatable) or string (legacy)
    email: string;
    phone?: string;
    address?: Record<string, string> | string; // Can be object (translatable) or string (legacy)
    domains: Domain[];
}

interface Props {
    company: Company;
}

const Edit: FC<Props> = ({ company }) => {
    const intl = useIntl();
    const { languages } = usePage<{ languages: Language[] }>().props;

    // Helper function to ensure name and address are objects
    const ensureTranslatable = (value: any): Record<string, string> => {
        if (typeof value === 'object' && value !== null) {
            return value;
        }
        // If it's a string (legacy data), convert to object with default locale
        const obj: Record<string, string> = {};
        languages.forEach((lang) => {
            obj[lang.code] = lang.is_default ? (value || '') : '';
        });
        return obj;
    };

    const { data, setData, put, processing, errors } = useForm({
        name: ensureTranslatable(company.name),
        email: company.email || '',
        phone: company.phone || '',
        address: ensureTranslatable(company.address),
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(companyRoutes.update(company.id).url);
    };

    return (
        <>
            <Head title={intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.EDIT' })} />

            <Toolbar />
            <Content>
                <KTCard>
                    {/* begin::Header */}
                    <div className='card-header'>
                        <h3 className='card-title'>{intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.EDIT' })}</h3>
                        <div className='card-toolbar'>
                            <Link
                                href={companyRoutes.index().url}
                                className='btn btn-sm btn-light me-3'
                            >
                                <KTIcon iconName='arrow-left' className='fs-3' />
                                {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.BACK_TO_LIST' })}
                            </Link>
                            <Link
                                href={companyRoutes.show(company.id).url}
                                className='btn btn-sm btn-primary'
                            >
                                <KTIcon iconName='eye' className='fs-3' />
                                {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.VIEW_DETAILS' })}
                            </Link>
                        </div>
                    </div>
                    {/* end::Header */}

                    {/* begin::Body */}
                    <KTCardBody className='py-4'>
                        <form onSubmit={submit} className='form'>
                            <div className='row'>
                                <div className='col-md-6'>
                                    {/* Company Name - Translatable */}
                                    <LanguageTabsInput
                                        label={intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.COMPANY_NAME' })}
                                        required={true}
                                        value={data.name as Record<string, string>}
                                        onChange={(value) => setData('name', value)}
                                        error={errors}
                                        fieldName="name"
                                        placeholder={intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.PLACEHOLDER_NAME' })}
                                    />

                                    {/* Email */}
                                    <div className='fv-row mb-7'>
                                        <label className='required fw-bold fs-6 mb-2'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.EMAIL' })}
                                        </label>
                                        <input
                                            type='email'
                                            className={`form-control form-control-solid ${errors.email ? 'is-invalid' : ''}`}
                                            placeholder={intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.PLACEHOLDER_EMAIL' })}
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                        />
                                        {errors.email && (
                                            <div className='invalid-feedback d-block'>{errors.email}</div>
                                        )}
                                    </div>

                                    {/* Phone */}
                                    <div className='fv-row mb-7'>
                                        <label className='fw-bold fs-6 mb-2'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.PHONE' })}
                                        </label>
                                        <input
                                            type='text'
                                            className={`form-control form-control-solid ${errors.phone ? 'is-invalid' : ''}`}
                                            placeholder={intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.PLACEHOLDER_PHONE' })}
                                            value={data.phone}
                                            onChange={(e) => setData('phone', e.target.value)}
                                        />
                                        {errors.phone && (
                                            <div className='invalid-feedback d-block'>{errors.phone}</div>
                                        )}
                                    </div>

                                    {/* Address - Translatable */}
                                    <LanguageTabsInput
                                        label={intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.ADDRESS' })}
                                        required={false}
                                        value={data.address as Record<string, string>}
                                        onChange={(value) => setData('address', value)}
                                        error={errors}
                                        fieldName="address"
                                        type='textarea'
                                        rows={3}
                                        placeholder={intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.PLACEHOLDER_ADDRESS' })}
                                    />
                                </div>

                                <div className='col-md-6'>
                                    {/* Domain (Read-only) */}
                                    <div className='fv-row mb-7'>
                                        <label className='fw-bold fs-6 mb-2'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.SUBDOMAIN' })}
                                        </label>
                                        <input
                                            type='text'
                                            className='form-control form-control-solid'
                                            value={company.domains.length > 0 ? `${company.domains[0].domain}.alnisf.group` : intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.NO_DOMAIN' })}
                                            disabled
                                        />
                                        <div className='form-text'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.DOMAIN_READONLY' })}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className='text-center pt-15'>
                                <Link
                                    href={companyRoutes.index().url}
                                    className='btn btn-light me-3'
                                >
                                    {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.CANCEL' })}
                                </Link>

                                <button
                                    type='submit'
                                    className='btn btn-primary'
                                    disabled={processing}
                                >
                                    {processing ? (
                                        <>
                                            <span className='spinner-border spinner-border-sm me-2' />
                                            {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.UPDATING' })}
                                        </>
                                    ) : (
                                        <>
                                            <KTIcon iconName='check' className='fs-3' />
                                            {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.UPDATE_BUTTON' })}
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

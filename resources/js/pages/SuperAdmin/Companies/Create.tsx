import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FC, FormEventHandler } from 'react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { KTCard, KTCardBody, KTIcon } from '@/_metronic/helpers';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { Content } from '@/_metronic/layout/components/Content';
import { LanguageTabsInput, Language } from '@/components/LanguageTabsInput';
import * as companyRoutes from '@/routes/super-admin/companies';

const Create: FC = () => {
    const intl = useIntl();
    const { languages } = usePage<{ languages: Language[] }>().props;

    // Initialize translatable fields dynamically based on available languages
    const initializeTranslatableField = () => {
        const field: Record<string, string> = {};
        languages.forEach((lang) => {
            field[lang.code] = '';
        });
        return field;
    };

    const { data, setData, post, processing, errors } = useForm({
        name: initializeTranslatableField(),
        email: '',
        phone: '',
        address: initializeTranslatableField(),
        subdomain: '',
        trial_ends_at: '',
        subscription_ends_at: '',
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(companyRoutes.store().url);
    };

    return (
        <>
            <Head title={intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.CREATE' })} />

            <Toolbar />
            <Content>
                <KTCard>
                    {/* begin::Header */}
                    <div className='card-header'>
                        <h3 className='card-title'>{intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.CREATE' })}</h3>
                        <div className='card-toolbar'>
                            <Link
                                href={companyRoutes.index().url}
                                className='btn btn-sm btn-light'
                            >
                                <KTIcon iconName='arrow-left' className='fs-3' />
                                {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.BACK_TO_LIST' })}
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
                                        error={errors.name}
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
                                        error={errors.address}
                                        type='textarea'
                                        rows={3}
                                        placeholder={intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.PLACEHOLDER_ADDRESS' })}
                                    />
                                </div>

                                <div className='col-md-6'>
                                    {/* Subdomain */}
                                    <div className='fv-row mb-7'>
                                        <label className='required fw-bold fs-6 mb-2'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.SUBDOMAIN' })}
                                        </label>
                                        <div className='input-group input-group-solid'>
                                            <input
                                                type='text'
                                                className={`form-control ${errors.subdomain ? 'is-invalid' : ''}`}
                                                placeholder={intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.PLACEHOLDER_SUBDOMAIN' })}
                                                value={data.subdomain}
                                                onChange={(e) => setData('subdomain', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                                            />
                                            <span className='input-group-text'>.alnisf.group</span>
                                        </div>
                                        {errors.subdomain && (
                                            <div className='invalid-feedback d-block'>{errors.subdomain}</div>
                                        )}
                                        <div className='form-text'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.SUBDOMAIN_HELP' })}
                                        </div>
                                    </div>

                                    {/* Trial Ends At */}
                                    <div className='fv-row mb-7'>
                                        <label className='fw-bold fs-6 mb-2'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.TRIAL_ENDS_AT' })}
                                        </label>
                                        <input
                                            type='date'
                                            className={`form-control form-control-solid ${errors.trial_ends_at ? 'is-invalid' : ''}`}
                                            value={data.trial_ends_at}
                                            onChange={(e) => setData('trial_ends_at', e.target.value)}
                                        />
                                        {errors.trial_ends_at && (
                                            <div className='invalid-feedback d-block'>{errors.trial_ends_at}</div>
                                        )}
                                    </div>

                                    {/* Subscription Ends At */}
                                    <div className='fv-row mb-7'>
                                        <label className='fw-bold fs-6 mb-2'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.SUBSCRIPTION_ENDS_AT' })}
                                        </label>
                                        <input
                                            type='date'
                                            className={`form-control form-control-solid ${errors.subscription_ends_at ? 'is-invalid' : ''}`}
                                            value={data.subscription_ends_at}
                                            onChange={(e) => setData('subscription_ends_at', e.target.value)}
                                        />
                                        {errors.subscription_ends_at && (
                                            <div className='invalid-feedback d-block'>{errors.subscription_ends_at}</div>
                                        )}
                                    </div>

                                    <div className='alert alert-primary d-flex align-items-center p-5'>
                                        <KTIcon iconName='information-5' className='fs-2hx text-primary me-4' />
                                        <div className='d-flex flex-column'>
                                            <h4 className='mb-1 text-dark'>
                                                {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.CLOUDFLARE_INFO' })}
                                            </h4>
                                            <span>
                                                {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.CLOUDFLARE_DESC' })}
                                            </span>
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
                                            {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.CREATING' })}
                                        </>
                                    ) : (
                                        <>
                                            <KTIcon iconName='check' className='fs-3' />
                                            {intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.CREATE_BUTTON' })}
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

Create.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>;

export default Create;

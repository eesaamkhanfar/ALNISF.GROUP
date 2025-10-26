import { Head, useForm, usePage } from '@inertiajs/react';
import { FormEventHandler } from 'react';
import { useIntl } from 'react-intl';
import { StandaloneLanguageSwitcher } from '@/components/StandaloneLanguageSwitcher';

interface TenantLoginProps {
    tenant: {
        id: string;
        name: Record<string, string>;
    };
}

export default function Login() {
    const intl = useIntl();
    const { tenant } = usePage<TenantLoginProps>().props;

    // Get tenant name in current locale
    const tenantName = tenant?.name?.[intl.locale] || tenant?.name?.en || 'Company';

    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <>
            <Head title={intl.formatMessage({ id: 'TENANT.LOGIN.TITLE', defaultMessage: 'Company Login' })} />

            <div className="d-flex flex-column flex-root" id="kt_app_root">
                <div className="d-flex flex-column flex-lg-row flex-column-fluid" style={{ minHeight: '100vh' }}>
                    {/* Left side - Branding (hidden on mobile, visible on lg+) */}
                    <div className="d-none d-lg-flex flex-lg-row-fluid w-lg-50 bgi-size-cover bgi-position-center"
                         style={{ backgroundColor: '#1e1e2d' }}>
                        <div className="d-flex flex-column flex-center py-15 px-5 px-md-15 w-100">
                            {/* Logo */}
                            <a href="/" className="mb-12">
                                <img alt="Logo" src="/logo.svg" className="h-75px" />
                            </a>

                            {/* Title - Show company name */}
                            <h1 className="text-white fs-2qx fw-bolder text-center mb-7">
                                {tenantName}
                            </h1>

                            {/* Description */}
                            <div className="text-white fs-base text-center">
                                {intl.formatMessage({
                                    id: 'TENANT.LOGIN.PORTAL_DESC',
                                    defaultMessage: 'Manage your business with powerful tools and insights.'
                                })}
                                <br />
                                {intl.formatMessage({
                                    id: 'TENANT.LOGIN.PORTAL_DESC2',
                                    defaultMessage: 'Access your products, orders, and customer data.'
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Right side - Login Form */}
                    <div className="d-flex flex-center flex-column flex-lg-row-fluid">
                        <div className="w-100 p-10">
                            <div className="w-100 mw-lg-500px mx-auto">
                                {/* Mobile Logo (visible only on mobile) */}
                                <div className="d-flex d-lg-none justify-content-center mb-10">
                                    <a href="/">
                                        <img alt="Logo" src="/logo.svg" className="h-60px" />
                                    </a>
                                </div>

                                {/* Language Switcher */}
                                <div className="d-flex justify-content-end mb-10 mb-lg-5">
                                    <StandaloneLanguageSwitcher />
                                </div>

                                {/* Form Card */}
                                <div className="bg-body rounded shadow-sm p-10 p-lg-15">
                                    {/* Form title */}
                                    <form className="form w-100" onSubmit={submit}>
                                        <div className="text-center mb-11">
                                            <h1 className="text-gray-900 fw-bolder mb-3 fs-2x fs-lg-2qx">
                                                {intl.formatMessage({ id: 'SIGN_IN', defaultMessage: 'Sign In' })}
                                            </h1>
                                            <div className="text-gray-500 fw-semibold fs-6">
                                                {intl.formatMessage({
                                                    id: 'TENANT.LOGIN.SUBTITLE',
                                                    defaultMessage: 'Access Your Company Account'
                                                })}
                                            </div>
                                        </div>

                                        {/* Email */}
                                        <div className="fv-row mb-8">
                                            <label className="form-label fs-6 fw-bolder text-gray-900">
                                                {intl.formatMessage({ id: 'EMAIL', defaultMessage: 'Email' })}
                                            </label>
                                            <input
                                                type="email"
                                                placeholder={intl.formatMessage({ id: 'EMAIL', defaultMessage: 'Email' })}
                                                autoComplete="email"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                className={`form-control form-control-lg form-control-solid ${errors.email ? 'is-invalid' : ''}`}
                                            />
                                            {errors.email && (
                                                <div className="invalid-feedback d-block">
                                                    {errors.email}
                                                </div>
                                            )}
                                        </div>

                                        {/* Password */}
                                        <div className="fv-row mb-7">
                                            <label className="form-label fw-bolder text-gray-900 fs-6 mb-0">
                                                {intl.formatMessage({ id: 'PASSWORD', defaultMessage: 'Password' })}
                                            </label>
                                            <input
                                                type="password"
                                                placeholder={intl.formatMessage({ id: 'PASSWORD', defaultMessage: 'Password' })}
                                                autoComplete="current-password"
                                                value={data.password}
                                                onChange={(e) => setData('password', e.target.value)}
                                                className={`form-control form-control-lg form-control-solid ${errors.password ? 'is-invalid' : ''}`}
                                            />
                                            {errors.password && (
                                                <div className="invalid-feedback d-block">
                                                    {errors.password}
                                                </div>
                                            )}
                                        </div>

                                        {/* Remember Me */}
                                        <div className="d-flex flex-stack flex-wrap gap-3 fs-base fw-semibold mb-10">
                                            <div className="form-check form-check-custom form-check-solid">
                                                <input
                                                    className="form-check-input"
                                                    type="checkbox"
                                                    id="remember"
                                                    checked={data.remember}
                                                    onChange={(e) => setData('remember', e.target.checked)}
                                                />
                                                <label className="form-check-label text-gray-700" htmlFor="remember">
                                                    {intl.formatMessage({ id: 'REMEMBER_ME', defaultMessage: 'Remember Me' })}
                                                </label>
                                            </div>
                                        </div>

                                        {/* Submit Button */}
                                        <div className="d-grid mb-10">
                                            <button
                                                type="submit"
                                                disabled={processing}
                                                className="btn btn-primary btn-lg"
                                            >
                                                {processing ? (
                                                    <>
                                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                                        {intl.formatMessage({ id: 'SIGNING_IN', defaultMessage: 'Signing In...' })}
                                                    </>
                                                ) : (
                                                    intl.formatMessage({ id: 'SIGN_IN', defaultMessage: 'Sign In' })
                                                )}
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

import { Head, Link, useForm } from '@inertiajs/react';
import { FC, FormEventHandler } from 'react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { KTCard, KTCardBody, KTIcon } from '@/_metronic/helpers';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { Content } from '@/_metronic/layout/components/Content';
import * as languageRoutes from '@/routes/super-admin/languages';

const Create: FC = () => {
    const intl = useIntl();

    const { data, setData, post, processing, errors } = useForm({
        code: '',
        name: '',
        native_name: '',
        flag_code: '',
        direction: 'ltr' as 'ltr' | 'rtl',
        is_active: true,
        is_default: false,
        sort_order: 0,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(languageRoutes.store().url);
    };

    return (
        <>
            <Head title={intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.CREATE' })} />

            <Toolbar />
            <Content>
                <KTCard>
                    {/* begin::Header */}
                    <div className='card-header'>
                        <h3 className='card-title'>{intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.CREATE' })}</h3>
                        <div className='card-toolbar'>
                            <Link
                                href={languageRoutes.index().url}
                                className='btn btn-sm btn-light'
                            >
                                <KTIcon iconName='arrow-left' className='fs-3' />
                                {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.BACK_TO_LIST' })}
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
                                    {/* Language Code */}
                                    <div className='fv-row mb-7'>
                                        <label className='required fw-bold fs-6 mb-2'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.CODE' })}
                                        </label>
                                        <input
                                            type='text'
                                            className={`form-control form-control-solid ${errors.code ? 'is-invalid' : ''}`}
                                            placeholder={intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.PLACEHOLDER_CODE' })}
                                            value={data.code}
                                            onChange={(e) => setData('code', e.target.value.toLowerCase())}
                                            maxLength={10}
                                        />
                                        {errors.code && (
                                            <div className='invalid-feedback d-block'>{errors.code}</div>
                                        )}
                                        <div className='form-text'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.CODE_HELP' })}
                                        </div>
                                    </div>

                                    {/* English Name */}
                                    <div className='fv-row mb-7'>
                                        <label className='required fw-bold fs-6 mb-2'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.NAME' })}
                                        </label>
                                        <input
                                            type='text'
                                            className={`form-control form-control-solid ${errors.name ? 'is-invalid' : ''}`}
                                            placeholder={intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.PLACEHOLDER_NAME' })}
                                            value={data.name}
                                            onChange={(e) => setData('name', e.target.value)}
                                        />
                                        {errors.name && (
                                            <div className='invalid-feedback d-block'>{errors.name}</div>
                                        )}
                                    </div>

                                    {/* Native Name */}
                                    <div className='fv-row mb-7'>
                                        <label className='required fw-bold fs-6 mb-2'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.NATIVE_NAME' })}
                                        </label>
                                        <input
                                            type='text'
                                            className={`form-control form-control-solid ${errors.native_name ? 'is-invalid' : ''}`}
                                            placeholder={intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.PLACEHOLDER_NATIVE_NAME' })}
                                            value={data.native_name}
                                            onChange={(e) => setData('native_name', e.target.value)}
                                        />
                                        {errors.native_name && (
                                            <div className='invalid-feedback d-block'>{errors.native_name}</div>
                                        )}
                                        <div className='form-text'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.NATIVE_NAME_HELP' })}
                                        </div>
                                    </div>

                                    {/* Flag Code */}
                                    <div className='fv-row mb-7'>
                                        <label className='fw-bold fs-6 mb-2'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.FLAG_CODE' })}
                                        </label>
                                        <div className='input-group input-group-solid'>
                                            {data.flag_code && (
                                                <span className='input-group-text'>
                                                    <span className={`fi fi-${data.flag_code} fs-2`}></span>
                                                </span>
                                            )}
                                            <input
                                                type='text'
                                                className={`form-control ${errors.flag_code ? 'is-invalid' : ''}`}
                                                placeholder={intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.PLACEHOLDER_FLAG_CODE' })}
                                                value={data.flag_code}
                                                onChange={(e) => setData('flag_code', e.target.value.toLowerCase())}
                                                maxLength={2}
                                            />
                                        </div>
                                        {errors.flag_code && (
                                            <div className='invalid-feedback d-block'>{errors.flag_code}</div>
                                        )}
                                        <div className='form-text'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.FLAG_CODE_HELP' })}
                                        </div>
                                    </div>
                                </div>

                                {/* Right Column */}
                                <div className='col-md-6'>
                                    {/* Text Direction */}
                                    <div className='fv-row mb-7'>
                                        <label className='required fw-bold fs-6 mb-2'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.DIRECTION' })}
                                        </label>
                                        <select
                                            className={`form-select form-select-solid ${errors.direction ? 'is-invalid' : ''}`}
                                            value={data.direction}
                                            onChange={(e) => setData('direction', e.target.value as 'ltr' | 'rtl')}
                                        >
                                            <option value='ltr'>
                                                {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.LTR' })}
                                            </option>
                                            <option value='rtl'>
                                                {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.RTL' })}
                                            </option>
                                        </select>
                                        {errors.direction && (
                                            <div className='invalid-feedback d-block'>{errors.direction}</div>
                                        )}
                                    </div>

                                    {/* Sort Order */}
                                    <div className='fv-row mb-7'>
                                        <label className='required fw-bold fs-6 mb-2'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.SORT_ORDER' })}
                                        </label>
                                        <input
                                            type='number'
                                            className={`form-control form-control-solid ${errors.sort_order ? 'is-invalid' : ''}`}
                                            placeholder='0'
                                            value={data.sort_order}
                                            onChange={(e) => setData('sort_order', parseInt(e.target.value) || 0)}
                                            min='0'
                                        />
                                        {errors.sort_order && (
                                            <div className='invalid-feedback d-block'>{errors.sort_order}</div>
                                        )}
                                        <div className='form-text'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.SORT_ORDER_HELP' })}
                                        </div>
                                    </div>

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
                                                {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.IS_ACTIVE' })}
                                            </span>
                                        </label>
                                    </div>

                                    {/* Default Language */}
                                    <div className='fv-row mb-7'>
                                        <label className='form-check form-switch form-check-custom form-check-solid'>
                                            <input
                                                className='form-check-input'
                                                type='checkbox'
                                                checked={data.is_default}
                                                onChange={(e) => setData('is_default', e.target.checked)}
                                            />
                                            <span className='form-check-label fw-bold'>
                                                {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.IS_DEFAULT' })}
                                            </span>
                                        </label>
                                        <div className='form-text'>
                                            {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.IS_DEFAULT_HELP' })}
                                        </div>
                                    </div>

                                    <div className='alert alert-primary d-flex align-items-center p-5'>
                                        <KTIcon iconName='information-5' className='fs-2hx text-primary me-4' />
                                        <div className='d-flex flex-column'>
                                            <h4 className='mb-1 text-dark'>
                                                {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.INFO_TITLE' })}
                                            </h4>
                                            <span>
                                                {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.INFO_DESC' })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className='text-center pt-15'>
                                <Link
                                    href={languageRoutes.index().url}
                                    className='btn btn-light me-3'
                                >
                                    {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.CANCEL' })}
                                </Link>

                                <button
                                    type='submit'
                                    className='btn btn-primary'
                                    disabled={processing}
                                >
                                    {processing ? (
                                        <>
                                            <span className='spinner-border spinner-border-sm me-2' />
                                            {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.CREATING' })}
                                        </>
                                    ) : (
                                        <>
                                            <KTIcon iconName='check' className='fs-3' />
                                            {intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.CREATE_BUTTON' })}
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

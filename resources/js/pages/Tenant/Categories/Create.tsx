import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FC, FormEventHandler } from 'react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { KTCard, KTCardBody, KTIcon } from '@/_metronic/helpers';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { Content } from '@/_metronic/layout/components/Content';
import { LanguageTabsInput, Language } from '@/components/LanguageTabsInput';
import { ImageUpload } from '@/components/ImageUpload';
import * as categoryRoutes from '@/routes/tenant/categories';

interface Category {
    id: number;
    name: string;
    level: number;
}

interface Props {
    categories: Category[];
    parentId?: number;
}

const Create: FC<Props> = ({ categories, parentId }) => {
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
        description: initializeTranslatableField(),
        parent_id: parentId || '',
        image: null as File | null,
        gallery: [] as File[],
        banner: null as File | null,
        tags: '',
        sort_order: 0,
        is_active: true,
        is_featured: false,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post(categoryRoutes.store().url);
    };

    // Generate indented category names for hierarchy indication
    const getCategoryDisplayName = (category: Category) => {
        const indent = intl.formatMessage({ id: 'TENANT.CATEGORIES.HIERARCHY_INDICATOR' }).repeat(category.level);
        return `${indent}${category.name}`;
    };

    return (
        <>
            <Head title={intl.formatMessage({ id: 'TENANT.CATEGORIES.CREATE' })} />

            <Toolbar />
            <Content>
                <KTCard>
                    {/* begin::Header */}
                    <div className='card-header'>
                        <h3 className='card-title'>{intl.formatMessage({ id: 'TENANT.CATEGORIES.CREATE' })}</h3>
                        <div className='card-toolbar'>
                            <Link
                                href={categoryRoutes.index().url}
                                className='btn btn-sm btn-light'
                            >
                                <KTIcon iconName='arrow-left' className='fs-3' />
                                {intl.formatMessage({ id: 'TENANT.CATEGORIES.BACK_TO_LIST' })}
                            </Link>
                        </div>
                    </div>
                    {/* end::Header */}

                    {/* begin::Body */}
                    <KTCardBody className='py-4'>
                        <form onSubmit={submit} className='form'>
                            <div className='row'>
                                <div className='col-md-6'>
                                    {/* Category Name - Translatable */}
                                    <LanguageTabsInput
                                        label={intl.formatMessage({ id: 'TENANT.CATEGORIES.NAME' })}
                                        required={true}
                                        value={data.name as Record<string, string>}
                                        onChange={(value) => setData('name', value)}
                                        error={errors}
                                        fieldName="name"
                                        placeholder={intl.formatMessage({ id: 'TENANT.CATEGORIES.PLACEHOLDER_NAME' })}
                                    />

                                    {/* Description - Translatable */}
                                    <LanguageTabsInput
                                        label={intl.formatMessage({ id: 'TENANT.CATEGORIES.DESCRIPTION' })}
                                        required={false}
                                        value={data.description as Record<string, string>}
                                        onChange={(value) => setData('description', value)}
                                        error={errors}
                                        fieldName="description"
                                        type='textarea'
                                        rows={3}
                                        placeholder={intl.formatMessage({ id: 'TENANT.CATEGORIES.PLACEHOLDER_DESCRIPTION' })}
                                    />

                                    {/* Parent Category */}
                                    <div className='fv-row mb-7'>
                                        <label className='fw-bold fs-6 mb-2'>
                                            {intl.formatMessage({ id: 'TENANT.CATEGORIES.PARENT' })}
                                        </label>
                                        <select
                                            className={`form-select form-select-solid ${errors.parent_id ? 'is-invalid' : ''}`}
                                            value={data.parent_id}
                                            onChange={(e) => setData('parent_id', e.target.value)}
                                        >
                                            <option value=''>
                                                {intl.formatMessage({ id: 'TENANT.CATEGORIES.NO_PARENT' })}
                                            </option>
                                            {categories.map((category) => (
                                                <option key={category.id} value={category.id}>
                                                    {getCategoryDisplayName(category)}
                                                </option>
                                            ))}
                                        </select>
                                        {errors.parent_id && (
                                            <div className='invalid-feedback d-block'>{errors.parent_id}</div>
                                        )}
                                        <div className='form-text'>
                                            {intl.formatMessage({ id: 'TENANT.CATEGORIES.PARENT_HELP' })}
                                        </div>
                                    </div>

                                    {/* Tags */}
                                    <div className='fv-row mb-7'>
                                        <label className='fw-bold fs-6 mb-2'>
                                            {intl.formatMessage({ id: 'TENANT.CATEGORIES.TAGS' })}
                                        </label>
                                        <input
                                            type='text'
                                            className={`form-control form-control-solid ${errors.tags ? 'is-invalid' : ''}`}
                                            placeholder={intl.formatMessage({ id: 'TENANT.CATEGORIES.PLACEHOLDER_TAGS' })}
                                            value={data.tags}
                                            onChange={(e) => setData('tags', e.target.value)}
                                        />
                                        {errors.tags && (
                                            <div className='invalid-feedback d-block'>{errors.tags}</div>
                                        )}
                                        <div className='form-text'>
                                            {intl.formatMessage({ id: 'TENANT.CATEGORIES.TAGS_HELP' })}
                                        </div>
                                    </div>
                                </div>

                                <div className='col-md-6'>
                                    {/* Category Image */}
                                    <ImageUpload
                                        label={intl.formatMessage({ id: 'TENANT.CATEGORIES.IMAGE' })}
                                        required={false}
                                        value={data.image}
                                        onChange={(file) => setData('image', file)}
                                        error={errors.image}
                                        helpText={intl.formatMessage({ id: 'TENANT.CATEGORIES.IMAGE_HELP' })}
                                        maxSize={5}
                                    />

                                    {/* Banner Image */}
                                    <ImageUpload
                                        label={intl.formatMessage({ id: 'TENANT.CATEGORIES.BANNER' })}
                                        required={false}
                                        value={data.banner}
                                        onChange={(file) => setData('banner', file)}
                                        error={errors.banner}
                                        helpText={intl.formatMessage({ id: 'TENANT.CATEGORIES.BANNER_HELP' })}
                                        maxSize={10}
                                    />

                                    {/* Sort Order */}
                                    <div className='fv-row mb-7'>
                                        <label className='fw-bold fs-6 mb-2'>
                                            {intl.formatMessage({ id: 'TENANT.CATEGORIES.SORT_ORDER' })}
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
                                            {intl.formatMessage({ id: 'TENANT.CATEGORIES.SORT_ORDER_HELP' })}
                                        </div>
                                    </div>

                                    {/* Is Active */}
                                    <div className='fv-row mb-7'>
                                        <div className='form-check form-switch form-check-custom form-check-solid'>
                                            <input
                                                className='form-check-input'
                                                type='checkbox'
                                                id='is_active'
                                                checked={data.is_active}
                                                onChange={(e) => setData('is_active', e.target.checked)}
                                            />
                                            <label className='form-check-label fw-bold' htmlFor='is_active'>
                                                {intl.formatMessage({ id: 'TENANT.CATEGORIES.IS_ACTIVE' })}
                                            </label>
                                        </div>
                                        <div className='form-text'>
                                            {intl.formatMessage({ id: 'TENANT.CATEGORIES.IS_ACTIVE_HELP' })}
                                        </div>
                                    </div>

                                    {/* Is Featured */}
                                    <div className='fv-row mb-7'>
                                        <div className='form-check form-switch form-check-custom form-check-solid'>
                                            <input
                                                className='form-check-input'
                                                type='checkbox'
                                                id='is_featured'
                                                checked={data.is_featured}
                                                onChange={(e) => setData('is_featured', e.target.checked)}
                                            />
                                            <label className='form-check-label fw-bold' htmlFor='is_featured'>
                                                {intl.formatMessage({ id: 'TENANT.CATEGORIES.IS_FEATURED' })}
                                            </label>
                                        </div>
                                        <div className='form-text'>
                                            {intl.formatMessage({ id: 'TENANT.CATEGORIES.IS_FEATURED_HELP' })}
                                        </div>
                                    </div>

                                    <div className='alert alert-primary d-flex align-items-center p-5'>
                                        <KTIcon iconName='information-5' className='fs-2hx text-primary me-4' />
                                        <div className='d-flex flex-column'>
                                            <h4 className='mb-1 text-dark'>
                                                {intl.formatMessage({ id: 'TENANT.CATEGORIES.SLUG_INFO' })}
                                            </h4>
                                            <span>
                                                {intl.formatMessage({ id: 'TENANT.CATEGORIES.SLUG_DESC' })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className='text-center pt-15'>
                                <Link
                                    href={categoryRoutes.index().url}
                                    className='btn btn-light me-3'
                                >
                                    {intl.formatMessage({ id: 'TENANT.CATEGORIES.CANCEL' })}
                                </Link>

                                <button
                                    type='submit'
                                    className='btn btn-primary'
                                    disabled={processing}
                                >
                                    {processing ? (
                                        <>
                                            <span className='spinner-border spinner-border-sm me-2' />
                                            {intl.formatMessage({ id: 'TENANT.CATEGORIES.CREATING' })}
                                        </>
                                    ) : (
                                        <>
                                            <KTIcon iconName='check' className='fs-3' />
                                            {intl.formatMessage({ id: 'TENANT.CATEGORIES.CREATE_BUTTON' })}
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

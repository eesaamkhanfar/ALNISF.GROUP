import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { FC, FormEventHandler } from 'react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { KTCard, KTCardBody, KTIcon } from '@/_metronic/helpers';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { Content } from '@/_metronic/layout/components/Content';
import { LanguageTabsInput, Language } from '@/components/LanguageTabsInput';
import * as categoryRoutes from '@/routes/tenant/categories';

interface ParentCategory {
    id: number;
    name: string;
}

interface Category {
    id: number;
    name: Record<string, string> | string; // Can be object (translatable) or string (legacy)
    description?: Record<string, string> | string; // Can be object (translatable) or string (legacy)
    parent_id?: number;
    slug: string;
    sort_order: number;
    is_active: boolean;
    is_featured: boolean;
}

interface Props {
    category: Category;
    categories: ParentCategory[];
}

const Edit: FC<Props> = ({ category, categories }) => {
    const intl = useIntl();
    const { languages } = usePage<{ languages: Language[] }>().props;

    // Helper function to ensure name and description are objects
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
        name: ensureTranslatable(category.name),
        description: ensureTranslatable(category.description),
        parent_id: category.parent_id || '',
        sort_order: category.sort_order || 0,
        is_active: category.is_active,
        is_featured: category.is_featured,
    });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        put(categoryRoutes.update(category.id).url);
    };

    return (
        <>
            <Head title={`Edit ${category.name}`} />

            <Toolbar />
            <Content>
                <KTCard>
                    {/* begin::Header */}
                    <div className='card-header'>
                        <h3 className='card-title'>Edit Category: {category.name}</h3>
                        <div className='card-toolbar'>
                            <Link
                                href={categoryRoutes.index().url}
                                className='btn btn-sm btn-light me-3'
                            >
                                <KTIcon iconName='arrow-left' className='fs-3' />
                                Back to List
                            </Link>
                            <Link
                                href={categoryRoutes.show(category.id).url}
                                className='btn btn-sm btn-primary'
                            >
                                <KTIcon iconName='eye' className='fs-3' />
                                View Details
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
                                        error={errors.name}
                                        placeholder={intl.formatMessage({ id: 'TENANT.CATEGORIES.PLACEHOLDER_NAME' })}
                                    />

                                    {/* Description - Translatable */}
                                    <LanguageTabsInput
                                        label={intl.formatMessage({ id: 'TENANT.CATEGORIES.DESCRIPTION' })}
                                        required={false}
                                        value={data.description as Record<string, string>}
                                        onChange={(value) => setData('description', value)}
                                        error={errors.description}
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
                                            {categories.map((cat) => (
                                                <option key={cat.id} value={cat.id}>
                                                    {cat.name}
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
                                </div>

                                <div className='col-md-6'>
                                    {/* Slug (Read-only) */}
                                    <div className='fv-row mb-7'>
                                        <label className='fw-bold fs-6 mb-2'>Slug</label>
                                        <input
                                            type='text'
                                            className='form-control form-control-solid'
                                            value={category.slug}
                                            disabled
                                        />
                                        <div className='form-text'>
                                            Slug is auto-generated and cannot be changed
                                        </div>
                                    </div>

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
                                </div>
                            </div>

                            {/* Actions */}
                            <div className='text-center pt-15'>
                                <Link
                                    href={categoryRoutes.index().url}
                                    className='btn btn-light me-3'
                                >
                                    Cancel
                                </Link>

                                <button
                                    type='submit'
                                    className='btn btn-primary'
                                    disabled={processing}
                                >
                                    {processing ? (
                                        <>
                                            <span className='spinner-border spinner-border-sm me-2' />
                                            Updating...
                                        </>
                                    ) : (
                                        <>
                                            <KTIcon iconName='check' className='fs-3' />
                                            Update Category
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

import { Head, router } from '@inertiajs/react';
import { FC, useState } from 'react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { Content } from '@/_metronic/layout/components/Content';
import * as categoryRoutes from '@/routes/tenant/categories';
import { CategoriesTable, Category } from './components/CategoriesTable';
import { confirmDelete } from '@/utils/confirmDelete';

interface PaginatedData {
    data: Category[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface Props {
    categories: PaginatedData;
    filters: {
        search?: string;
        root_only?: boolean;
        active_only?: boolean;
    };
}

const Index: FC<Props> = ({ categories, filters }) => {
    const intl = useIntl();
    const [search, setSearch] = useState(filters.search || '');
    const [rootOnly, setRootOnly] = useState(filters.root_only || false);
    const [activeOnly, setActiveOnly] = useState(filters.active_only || false);

    const handleRootOnlyChange = (value: boolean) => {
        setRootOnly(value);
        router.get(
            categoryRoutes.index().url,
            { search, root_only: value, active_only: activeOnly },
            { preserveState: true, replace: true }
        );
    };

    const handleActiveOnlyChange = (value: boolean) => {
        setActiveOnly(value);
        router.get(
            categoryRoutes.index().url,
            { search, root_only: rootOnly, active_only: value },
            { preserveState: true, replace: true }
        );
    };

    const handleToggleActive = (categoryId: number) => {
        router.post(
            `/categories/${categoryId}/toggle-active`,
            {},
            { preserveScroll: true }
        );
    };

    const handleToggleFeatured = (categoryId: number) => {
        router.post(
            `/categories/${categoryId}/toggle-featured`,
            {},
            { preserveScroll: true }
        );
    };

    const handleDelete = async (categoryId: number, categoryName: string) => {
        const confirmed = await confirmDelete({
            title: intl.formatMessage({ id: 'TENANT.CATEGORIES.DELETE_TITLE' }),
            text: intl.formatMessage(
                { id: 'TENANT.CATEGORIES.DELETE_CONFIRM' },
                { name: categoryName }
            ),
            confirmButtonText: intl.formatMessage({ id: 'COMMON.DELETE' }),
            cancelButtonText: intl.formatMessage({ id: 'COMMON.CANCEL' }),
        });

        if (confirmed) {
            router.delete(categoryRoutes.destroy(categoryId).url, {
                preserveScroll: true,
            });
        }
    };

    return (
        <>
            <Head title={intl.formatMessage({ id: 'TENANT.CATEGORIES.TITLE' })} />

            <Toolbar />
            <Content>
                <CategoriesTable
                    categories={categories.data}
                    pagination={{
                        current_page: categories.current_page,
                        last_page: categories.last_page,
                        per_page: categories.per_page,
                        total: categories.total,
                        from: categories.from,
                        to: categories.to,
                    }}
                    search={search}
                    rootOnly={rootOnly}
                    activeOnly={activeOnly}
                    onSearch={setSearch}
                    onRootOnlyChange={handleRootOnlyChange}
                    onActiveOnlyChange={handleActiveOnlyChange}
                    onToggleActive={handleToggleActive}
                    onToggleFeatured={handleToggleFeatured}
                    onDelete={handleDelete}
                />
            </Content>
        </>
    );
};

Index.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>;

export default Index;

import { Head, router } from '@inertiajs/react';
import { FC, useState } from 'react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { Content } from '@/_metronic/layout/components/Content';
import * as languageRoutes from '@/routes/super-admin/languages';
import { LanguagesTable, Language } from './components/LanguagesTable';
import { confirmDelete } from '@/utils/confirmDelete';

interface PaginatedData {
    data: Language[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface Props {
    languages: PaginatedData;
    filters: {
        search?: string;
        status?: string;
    };
}

const Index: FC<Props> = ({ languages, filters }) => {
    const intl = useIntl();
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');

    const handleStatusChange = (value: string) => {
        setStatus(value);
        router.get(
            languageRoutes.index().url,
            { search, status: value },
            { preserveState: true, replace: true }
        );
    };

    const handleToggleStatus = (languageId: number) => {
        router.post(
            languageRoutes.toggleStatus(languageId).url,
            {},
            { preserveScroll: true }
        );
    };

    const handleSetDefault = (languageId: number) => {
        router.post(
            languageRoutes.setDefault(languageId).url,
            {},
            { preserveScroll: true }
        );
    };

    const handleDelete = async (languageId: number, languageName: string) => {
        const confirmed = await confirmDelete({
            title: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.DELETE_TITLE' }),
            text: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.DELETE_CONFIRM' }, { name: languageName }),
            confirmButtonText: intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.DELETE_BUTTON' }),
            cancelButtonText: intl.formatMessage({ id: 'COMMON.CANCEL' }),
        });

        if (confirmed) {
            router.delete(languageRoutes.destroy(languageId).url, {
                preserveScroll: true,
            });
        }
    };

    return (
        <>
            <Head title={intl.formatMessage({ id: 'SUPERADMIN.LANGUAGES.TITLE' })} />

            <Toolbar />
            <Content>
                <LanguagesTable
                    languages={languages.data}
                    pagination={{
                        current_page: languages.current_page,
                        last_page: languages.last_page,
                        per_page: languages.per_page,
                        total: languages.total,
                        from: languages.from,
                        to: languages.to,
                    }}
                    search={search}
                    status={status}
                    onSearch={setSearch}
                    onStatusChange={handleStatusChange}
                    onToggleStatus={handleToggleStatus}
                    onSetDefault={handleSetDefault}
                    onDelete={handleDelete}
                />
            </Content>
        </>
    );
};

Index.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>;

export default Index;

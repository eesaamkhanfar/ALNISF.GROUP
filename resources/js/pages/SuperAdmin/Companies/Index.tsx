import { Head, router } from '@inertiajs/react';
import { FC, useState } from 'react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { Content } from '@/_metronic/layout/components/Content';
import * as companyRoutes from '@/routes/super-admin/companies';
import { CompaniesTable, Company } from './components/CompaniesTable';
import { confirmDelete } from '@/utils/confirmDelete';

interface PaginatedData {
    data: Company[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface Props {
    companies: PaginatedData;
    filters: {
        search?: string;
        status?: string;
    };
}

const Index: FC<Props> = ({ companies, filters }) => {
    const intl = useIntl();
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');

    const handleStatusChange = (value: string) => {
        setStatus(value);
        router.get(
            companyRoutes.index().url,
            { search, status: value },
            { preserveState: true, replace: true }
        );
    };

    const handleToggleStatus = (companyId: number) => {
        router.post(
            companyRoutes.toggleStatus(companyId).url,
            {},
            { preserveScroll: true }
        );
    };

    const handleDelete = async (companyId: number, companyName: string) => {
        const confirmed = await confirmDelete({
            title: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.DELETE_TITLE' }),
            text: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.DELETE_CONFIRM' }, { name: companyName }),
            confirmButtonText: intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.DELETE_BUTTON' }),
            cancelButtonText: intl.formatMessage({ id: 'COMMON.CANCEL' }),
        });

        if (confirmed) {
            router.delete(companyRoutes.destroy(companyId).url, {
                preserveScroll: true,
            });
        }
    };

    return (
        <>
            <Head title={intl.formatMessage({ id: 'SUPERADMIN.COMPANIES.TITLE' })} />

            <Toolbar />
            <Content>
                <CompaniesTable
                    companies={companies.data}
                    pagination={{
                        current_page: companies.current_page,
                        last_page: companies.last_page,
                        per_page: companies.per_page,
                        total: companies.total,
                        from: companies.from,
                        to: companies.to,
                    }}
                    search={search}
                    status={status}
                    onSearch={setSearch}
                    onStatusChange={handleStatusChange}
                    onToggleStatus={handleToggleStatus}
                    onDelete={handleDelete}
                />
            </Content>
        </>
    );
};

Index.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>;

export default Index;

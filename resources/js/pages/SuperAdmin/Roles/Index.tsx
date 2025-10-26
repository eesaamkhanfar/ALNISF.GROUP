import { Head, router } from '@inertiajs/react';
import { FC, useState } from 'react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { Content } from '@/_metronic/layout/components/Content';
import * as roleRoutes from '@/routes/super-admin/roles';
import { RolesTable, Role } from './components/RolesTable';
import { confirmDelete } from '@/utils/confirmDelete';

interface PaginatedData {
    data: Role[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface Props {
    roles: PaginatedData;
    filters: {
        search?: string;
    };
}

const Index: FC<Props> = ({ roles, filters }) => {
    const intl = useIntl();
    const [search, setSearch] = useState(filters.search || '');

    const handleDelete = async (roleId: number, roleName: string) => {
        const confirmed = await confirmDelete({
            title: intl.formatMessage({ id: 'SUPERADMIN.ROLES.DELETE_TITLE' }),
            text: intl.formatMessage({ id: 'SUPERADMIN.ROLES.DELETE_CONFIRM' }, { name: roleName }),
            confirmButtonText: intl.formatMessage({ id: 'SUPERADMIN.ROLES.DELETE_BUTTON' }),
            cancelButtonText: intl.formatMessage({ id: 'COMMON.CANCEL' }),
        });

        if (confirmed) {
            router.delete(roleRoutes.destroy(roleId).url, {
                preserveScroll: true,
            });
        }
    };

    return (
        <>
            <Head title={intl.formatMessage({ id: 'SUPERADMIN.ROLES.TITLE' })} />

            <Toolbar />
            <Content>
                <RolesTable
                    roles={roles.data}
                    pagination={{
                        current_page: roles.current_page,
                        last_page: roles.last_page,
                        per_page: roles.per_page,
                        total: roles.total,
                        from: roles.from,
                        to: roles.to,
                    }}
                    search={search}
                    onSearch={setSearch}
                    onDelete={handleDelete}
                />
            </Content>
        </>
    );
};

Index.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>;

export default Index;

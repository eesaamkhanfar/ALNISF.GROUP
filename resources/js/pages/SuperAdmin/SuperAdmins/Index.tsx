import { Head, router } from '@inertiajs/react';
import { FC, useState } from 'react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { Content } from '@/_metronic/layout/components/Content';
import * as superAdminRoutes from '@/routes/super-admin/super-admins';
import { SuperAdminsTable, SuperAdmin } from './components/SuperAdminsTable';
import { confirmDelete } from '@/utils/confirmDelete';

interface PaginatedData {
    data: SuperAdmin[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
}

interface Props {
    superAdmins: PaginatedData;
    filters: {
        search?: string;
        status?: string;
        role_type?: string;
    };
}

const Index: FC<Props> = ({ superAdmins, filters }) => {
    const intl = useIntl();
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [roleType, setRoleType] = useState(filters.role_type || '');

    const handleStatusChange = (value: string) => {
        setStatus(value);
        router.get(
            superAdminRoutes.index().url,
            { search, status: value, role_type: roleType },
            { preserveState: true, replace: true }
        );
    };

    const handleRoleTypeChange = (value: string) => {
        setRoleType(value);
        router.get(
            superAdminRoutes.index().url,
            { search, status, role_type: value },
            { preserveState: true, replace: true }
        );
    };

    const handleToggleStatus = (adminId: number) => {
        router.post(
            superAdminRoutes.toggleStatus(adminId).url,
            {},
            { preserveScroll: true }
        );
    };

    const handleDelete = async (adminId: number, adminName: string) => {
        const confirmed = await confirmDelete({
            title: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.DELETE_TITLE' }),
            text: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.DELETE_CONFIRM' }, { name: adminName }),
            confirmButtonText: intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.DELETE_BUTTON' }),
            cancelButtonText: intl.formatMessage({ id: 'COMMON.CANCEL' }),
        });

        if (confirmed) {
            router.delete(superAdminRoutes.destroy(adminId).url, {
                preserveScroll: true,
            });
        }
    };

    return (
        <>
            <Head title={intl.formatMessage({ id: 'SUPERADMIN.SUPER_ADMINS.TITLE' })} />

            <Toolbar />
            <Content>
                <SuperAdminsTable
                    superAdmins={superAdmins.data}
                    pagination={{
                        current_page: superAdmins.current_page,
                        last_page: superAdmins.last_page,
                        per_page: superAdmins.per_page,
                        total: superAdmins.total,
                        from: superAdmins.from,
                        to: superAdmins.to,
                    }}
                    search={search}
                    status={status}
                    roleType={roleType}
                    onSearch={setSearch}
                    onStatusChange={handleStatusChange}
                    onRoleTypeChange={handleRoleTypeChange}
                    onToggleStatus={handleToggleStatus}
                    onDelete={handleDelete}
                />
            </Content>
        </>
    );
};

Index.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>;

export default Index;

import { Head } from '@inertiajs/react';
import { FC } from 'react';
import { useIntl } from 'react-intl';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { KTCard, KTCardBody, KTIcon } from '@/_metronic/helpers';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { Content } from '@/_metronic/layout/components/Content';

interface Permission {
    id: number;
    name: string;
    roles_count: number;
    created_at: string;
}

interface PermissionGroup {
    resource: string;
    permissions: Permission[];
}

interface Props {
    permissions: PermissionGroup[];
    totalCount: number;
}

const Index: FC<Props> = ({ permissions, totalCount }) => {
    const intl = useIntl();

    return (
        <>
            <Head title={intl.formatMessage({ id: 'SUPERADMIN.PERMISSIONS.TITLE' })} />

            <Toolbar />
            <Content>
                <KTCard>
                    {/* begin::Header */}
                    <div className='card-header border-0 pt-6'>
                        <div className='card-title'>
                            <h3 className='fw-bold m-0'>
                                {intl.formatMessage({ id: 'SUPERADMIN.PERMISSIONS.TITLE' })}
                            </h3>
                        </div>
                        <div className='card-toolbar'>
                            <div className='badge badge-light-primary fs-5'>
                                {intl.formatMessage(
                                    { id: 'SUPERADMIN.PERMISSIONS.TOTAL_COUNT' },
                                    { count: totalCount }
                                )}
                            </div>
                        </div>
                    </div>
                    {/* end::Header */}

                    {/* begin::Body */}
                    <KTCardBody className='py-4'>
                        <div className='alert alert-info d-flex align-items-center p-5 mb-10'>
                            <KTIcon iconName='information-5' className='fs-2hx text-info me-4' />
                            <div className='d-flex flex-column'>
                                <h4 className='mb-1 text-dark'>
                                    {intl.formatMessage({ id: 'SUPERADMIN.PERMISSIONS.INFO_TITLE' })}
                                </h4>
                                <span>
                                    {intl.formatMessage({ id: 'SUPERADMIN.PERMISSIONS.INFO_DESC' })}
                                </span>
                            </div>
                        </div>

                        <div className='row g-6 g-xl-9'>
                            {permissions.map((group) => (
                                <div key={group.resource} className='col-md-6 col-xl-4'>
                                    <KTCard className='h-100'>
                                        <div className='card-header'>
                                            <h3 className='card-title text-capitalize fw-bolder'>
                                                {group.resource}
                                            </h3>
                                            <div className='card-toolbar'>
                                                <span className='badge badge-light-primary'>
                                                    {group.permissions.length} {intl.formatMessage({ id: 'SUPERADMIN.PERMISSIONS.PERMISSIONS' })}
                                                </span>
                                            </div>
                                        </div>
                                        <KTCardBody className='py-4'>
                                            <div className='table-responsive'>
                                                <table className='table table-row-dashed table-row-gray-300 align-middle gs-0 gy-4'>
                                                    <thead>
                                                        <tr className='fw-bolder text-muted'>
                                                            <th className='min-w-150px'>
                                                                {intl.formatMessage({ id: 'SUPERADMIN.PERMISSIONS.PERMISSION' })}
                                                            </th>
                                                            <th className='min-w-100px text-end'>
                                                                {intl.formatMessage({ id: 'SUPERADMIN.PERMISSIONS.ROLES' })}
                                                            </th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {group.permissions.map((permission) => (
                                                            <tr key={permission.id}>
                                                                <td>
                                                                    <div className='d-flex align-items-center'>
                                                                        <KTIcon iconName='shield-tick' className='fs-3 text-primary me-2' />
                                                                        <span className='text-dark fw-bold text-hover-primary fs-6'>
                                                                            {permission.name}
                                                                        </span>
                                                                    </div>
                                                                </td>
                                                                <td className='text-end'>
                                                                    <span className='badge badge-light-success'>
                                                                        {permission.roles_count}
                                                                    </span>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </KTCardBody>
                                    </KTCard>
                                </div>
                            ))}
                        </div>
                    </KTCardBody>
                    {/* end::Body */}
                </KTCard>
            </Content>
        </>
    );
};

Index.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>;

export default Index;

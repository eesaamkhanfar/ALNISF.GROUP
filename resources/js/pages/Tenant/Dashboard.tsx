import { Head, usePage } from '@inertiajs/react';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { useIntl } from 'react-intl';
import { PageTitle } from '@/_metronic/layout/core';
import {
  ListsWidget2,
  ListsWidget5,
  MixedWidget2,
  MixedWidget8,
  TablesWidget10,
  TilesWidget1,
  TilesWidget3,
  TilesWidget5,
} from '@/_metronic/partials/widgets';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { Content } from '@/_metronic/layout/components/Content';

interface User {
    id: number;
    name: string;
    email: string;
    roles?: any[];
    permissions?: any[];
}

interface Tenant {
    id: string;
    name: Record<string, string>;
}

interface Stats {
    total_users: number;
}

interface Props {
    user: User;
    tenant: Tenant;
    stats: Stats;
}

const DashboardPage = ({ tenant, stats }: { tenant: Tenant; stats: Stats }) => {
  const intl = useIntl();
  const tenantName = tenant?.name?.[intl.locale] || tenant?.name?.en || 'Company';

  return (
    <>
      <Toolbar />
      <Content>
        {/* Welcome Section */}
        <div className='row mb-5 mb-xl-10'>
          <div className='col-12'>
            <div className='card'>
              <div className='card-body p-9'>
                <h1 className='fw-bolder mb-3'>
                  {intl.formatMessage({ id: 'TENANT.DASHBOARD.WELCOME', defaultMessage: 'Welcome to' })} {tenantName}
                </h1>
                <p className='text-gray-600 fs-5'>
                  {intl.formatMessage({
                    id: 'TENANT.DASHBOARD.WELCOME_DESC',
                    defaultMessage: 'Manage your business operations, products, and orders from your dashboard.'
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className='row g-5 g-xl-8'>
          <div className='col-xl-4'>
            <MixedWidget8
              className='card-xxl-stretch mb-xl-3'
              chartColor='success'
              chartHeight='150px'
            />
          </div>

          <div className='col-xl-8'>
            <div className='row gx-5 gx-xl-8'>
              <div className='col-xl-4'>
                <TilesWidget1 className='card-xl-stretch mb-5 mb-xl-8' />
              </div>
              <div className='col-xl-8'>
                <TilesWidget3 className='card-xl-stretch mb-5 mb-xl-8' />
              </div>
            </div>

            <div className='row gx-5 gx-xl-8'>
              <div className='col-xl-6'>
                <TilesWidget5
                  className='card-xxl-stretch bg-primary'
                  svgIcon='element-11'
                  titleClass='text-white'
                  descriptionClass='text-white'
                  iconClass='text-white'
                  title={stats.total_users.toString()}
                  description={intl.formatMessage({ id: 'TENANT.DASHBOARD.TOTAL_USERS', defaultMessage: 'Total Users' })}
                />
              </div>
              <div className='col-xl-6'>
                <TilesWidget5
                  className='card-xxl-stretch bg-body'
                  svgIcon='rocket'
                  titleClass='text-gray-900'
                  descriptionClass='text-muted'
                  iconClass='text-success'
                  title='0'
                  description={intl.formatMessage({ id: 'TENANT.DASHBOARD.TOTAL_ORDERS', defaultMessage: 'Total Orders' })}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Activity Row */}
        <div className='row gy-5 g-xl-8 mt-5'>
          <div className='col-xxl-6'>
            <MixedWidget2
              className='card-xl-stretch mb-xl-8'
              chartColor='danger'
              chartHeight='200px'
              strokeColor='#cb1e46'
            />
          </div>
          <div className='col-xxl-6'>
            <ListsWidget5 className='card-xxl-stretch' />
          </div>
        </div>

        {/* Recent Activity */}
        <div className='row gy-5 g-xl-8 mt-5'>
          <div className='col-xl-6'>
            <ListsWidget2 className='card-xl-stretch mb-xl-8' />
          </div>
          <div className='col-xl-6'>
            <TablesWidget10 className='card-xxl-stretch mb-5 mb-xl-8' />
          </div>
        </div>
      </Content>
    </>
  );
};

export default function Dashboard() {
  const intl = useIntl();
  const { user, tenant, stats } = usePage<Props>().props;

  return (
    <MetronicLayout>
      <Head title={intl.formatMessage({ id: 'TENANT.DASHBOARD.TITLE', defaultMessage: 'Dashboard' })} />
      <PageTitle breadcrumbs={[]}>
        {intl.formatMessage({ id: 'MENU.DASHBOARD', defaultMessage: 'Dashboard' })}
      </PageTitle>
      <DashboardPage tenant={tenant} stats={stats} />
    </MetronicLayout>
  );
}

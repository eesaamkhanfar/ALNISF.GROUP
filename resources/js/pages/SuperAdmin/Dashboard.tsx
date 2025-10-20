import { Head } from '@inertiajs/react';
import { MetronicLayout } from '@/layouts/MetronicLayout';
import { useIntl } from 'react-intl';
import { PageTitle } from '@/_metronic/layout/core';
import {
  ListsWidget2,
  ListsWidget3,
  ListsWidget4,
  ListsWidget5,
  ListsWidget6,
  MixedWidget10,
  MixedWidget11,
  MixedWidget2,
  MixedWidget8,
  TablesWidget10,
  TilesWidget1,
  TilesWidget2,
  TilesWidget3,
  TilesWidget4,
  TilesWidget5,
} from '@/_metronic/partials/widgets';
import { Toolbar } from '@/_metronic/layout/components/toolbar/Toolbar';
import { Content } from '@/_metronic/layout/components/Content';

interface SuperAdmin {
    id: number;
    name: string;
    email: string;
}

interface Stats {
    total_tenants: number;
    active_tenants: number;
    total_super_admins: number;
}

interface Domain {
    id: number;
    domain: string;
}

interface Tenant {
    id: string;
    created_at: string;
    data: {
        company_name?: string;
    };
    domains: Domain[];
}

interface Props {
    superAdmin: SuperAdmin;
    stats: Stats;
    recent_tenants: Tenant[];
}

const DashboardPage = () => (
  <>
    <Toolbar />
    <Content>
      <div className='row g-5 g-xl-8'>
        <div className='col-xl-4'>
          <MixedWidget8
            className='card-xxl-stretch mb-xl-3'
            chartColor='success'
            chartHeight='150px'
          />
        </div>

        <div className='col-xl-8'>
          <div className='row gx-5 gx-xl-8 mb-5 mb-xl-8'>
            <div className='col-xl-3'>
              <TilesWidget1 className='card-xl-stretch' />
            </div>
            <div className='col-xl-9'>
              <TilesWidget4 className='card-xl-stretch' />
            </div>
          </div>

          <div className='row gx-5 gx-xl-8 mb-5 mb-xl-8'>
            <div className='col-xl-6'>
              <TilesWidget2 className='card-xl-stretch mb-5 mb-xl-8' />
              <div className='row gx-5 gx-xl-8'>
                <div className='col-xl-6'>
                  <TilesWidget5
                    className='card-xxl-stretch bg-primary'
                    svgIcon='element-11'
                    titleClass='text-white'
                    descriptionClass='text-white'
                    iconClass='text-white'
                    title='790'
                    description='New Products'
                  />
                </div>
                <div className='col-xl-6'>
                  <TilesWidget5
                    className='card-xxl-stretch bg-body'
                    svgIcon='rocket'
                    titleClass='text-gray-900'
                    descriptionClass='text-muted'
                    iconClass='text-success'
                    title='8,600'
                    description='New Customers'
                  />
                </div>
              </div>
            </div>
            <div className='col-xl-6'>
              <TilesWidget3 className='card-xl-stretch mb-5 mb-xl-8' />
            </div>
          </div>
        </div>
      </div>

      {/* begin::Row */}
      <div className='row gy-5 g-xl-8'>
        <div className='col-xxl-4'>
          <MixedWidget2
            className='card-xl-stretch mb-xl-8'
            chartColor='danger'
            chartHeight='200px'
            strokeColor='#cb1e46'
          />
        </div>
        <div className='col-xxl-4'>
          <ListsWidget5 className='card-xxl-stretch' />
        </div>
        <div className='col-xxl-4'>
          <MixedWidget10
            className='card-xxl-stretch-50 mb-5 mb-xl-8'
            chartColor='primary'
            chartHeight='150px'
          />
          <MixedWidget11
            className='card-xxl-stretch-50 mb-5 mb-xl-8'
            chartColor='primary'
            chartHeight='175px'
          />
        </div>
      </div>
      {/* end::Row */}

      {/* begin::Row */}
      <div className='row gy-5 gx-xl-8'>
        <div className='col-xxl-4'>
          <ListsWidget3 className='card-xxl-stretch mb-xl-3' />
        </div>
        <div className='col-xl-8'>
          <TablesWidget10 className='card-xxl-stretch mb-5 mb-xl-8' />
        </div>
      </div>
      {/* end::Row */}

      {/* begin::Row */}
      <div className='row gy-5 g-xl-8'>
        <div className='col-xl-4'>
          <ListsWidget2 className='card-xl-stretch mb-xl-8' />
        </div>
        <div className='col-xl-4'>
          <ListsWidget6 className='card-xl-stretch mb-xl-8' />
        </div>
        <div className='col-xl-4'>
          <ListsWidget4 className='card-xl-stretch mb-5 mb-xl-8' items={5} />
        </div>
      </div>
      {/* end::Row */}
    </Content>
  </>
)

export default function Dashboard({ superAdmin, stats, recent_tenants }: Props) {
  const intl = useIntl();

  return (
    <MetronicLayout>
      <Head title="Super Admin Dashboard" />
      <PageTitle breadcrumbs={[]}>{intl.formatMessage({id: 'MENU.DASHBOARD'})}</PageTitle>
      <DashboardPage />
    </MetronicLayout>
  );
}

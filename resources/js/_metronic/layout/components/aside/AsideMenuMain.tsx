
import React from 'react'
import {useIntl} from 'react-intl'
import {AsideMenuItemWithSub} from './AsideMenuItemWithSub'
import {AsideMenuItem} from './AsideMenuItem'

export function AsideMenuMain() {
  const intl = useIntl()

  return (
    <>
      {/* Dashboard */}
      <AsideMenuItem
        to='/dashboard'
        icon='element-11'
        title={intl.formatMessage({id: 'MENU.DASHBOARD'})}
        fontIcon='bi-house'
      />

      {/* Companies Management Section */}
      <div className='menu-item'>
        <div className='menu-content pt-8 pb-2'>
          <span className='menu-section text-muted text-uppercase fs-8 ls-1'>
            {intl.formatMessage({id: 'MENU.COMPANIES'})}
          </span>
        </div>
      </div>

      <AsideMenuItem
        to='/companies'
        icon='office-bag'
        title={intl.formatMessage({id: 'MENU.ALL_COMPANIES'})}
        fontIcon='bi-building'
      />

      <AsideMenuItem
        to='/companies/create'
        icon='plus-square'
        title={intl.formatMessage({id: 'MENU.CREATE_COMPANY'})}
        fontIcon='bi-plus-circle'
      />

      {/* Access Control Section */}
      <div className='menu-item'>
        <div className='menu-content pt-8 pb-2'>
          <span className='menu-section text-muted text-uppercase fs-8 ls-1'>
            {intl.formatMessage({id: 'MENU.ACCESS_CONTROL'})}
          </span>
        </div>
      </div>

      <AsideMenuItem
        to='/super-admins'
        icon='user-tick'
        title={intl.formatMessage({id: 'MENU.SUPER_ADMINS'})}
        fontIcon='bi-person-check'
      />

      <AsideMenuItemWithSub
        to='/roles'
        title={intl.formatMessage({id: 'MENU.ROLES_PERMISSIONS'})}
        icon='shield-tick'
        fontIcon='bi-shield-lock'
      >
        <AsideMenuItem
          to='/roles'
          title={intl.formatMessage({id: 'MENU.ROLES'})}
          hasBullet={true}
        />
        <AsideMenuItem
          to='/permissions'
          title={intl.formatMessage({id: 'MENU.PERMISSIONS'})}
          hasBullet={true}
        />
      </AsideMenuItemWithSub>

      <AsideMenuItem
        to='/languages'
        icon='message-text'
        title={intl.formatMessage({id: 'MENU.LANGUAGES'})}
        fontIcon='bi-translate'
      />

      {/* Monitoring Section */}
      <div className='menu-item'>
        <div className='menu-content pt-8 pb-2'>
          <span className='menu-section text-muted text-uppercase fs-8 ls-1'>
            {intl.formatMessage({id: 'MENU.MONITORING'})}
          </span>
        </div>
      </div>

      <AsideMenuItem
        to='/activity-logs'
        icon='menu'
        title={intl.formatMessage({id: 'MENU.AUDIT_LOGS'})}
        fontIcon='bi-list-ul'
      />

      <AsideMenuItem
        to='/health'
        icon='abstract-26'
        title={intl.formatMessage({id: 'MENU.SYSTEM_HEALTH'})}
        fontIcon='bi-heart-pulse'
      />

      {/* Settings Section */}
      <div className='menu-item'>
        <div className='menu-content pt-8 pb-2'>
          <span className='menu-section text-muted text-uppercase fs-8 ls-1'>
            {intl.formatMessage({id: 'MENU.SETTINGS'})}
          </span>
        </div>
      </div>

      <AsideMenuItemWithSub
        to='/settings'
        title={intl.formatMessage({id: 'MENU.SETTINGS'})}
        icon='setting-2'
        fontIcon='bi-gear'
      >
        <AsideMenuItem
          to='/settings/profile'
          title={intl.formatMessage({id: 'MENU.PROFILE'})}
          hasBullet={true}
        />
        <AsideMenuItem
          to='/settings/security'
          title={intl.formatMessage({id: 'MENU.SECURITY'})}
          hasBullet={true}
        />
        <AsideMenuItem
          to='/settings/preferences'
          title={intl.formatMessage({id: 'MENU.PREFERENCES'})}
          hasBullet={true}
        />
      </AsideMenuItemWithSub>
    </>
  )
}

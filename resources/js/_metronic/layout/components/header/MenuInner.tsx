import {MenuItem} from './MenuItem'
import {MenuInnerWithSub} from './MenuInnerWithSub'
import {useIntl} from 'react-intl'

export function MenuInner() {
  const intl = useIntl()
  return (
    <>
      {/* Dashboard */}
      <MenuItem
        title={intl.formatMessage({id: 'MENU.DASHBOARD'})}
        to='/dashboard'
      />

      {/* Companies */}
      <MenuInnerWithSub
        title={intl.formatMessage({id: 'MENU.COMPANIES'})}
        to='/companies'
        menuPlacement='bottom-start'
        menuTrigger='click'
      >
        <MenuItem
          icon='office-bag'
          to='/companies'
          title={intl.formatMessage({id: 'MENU.ALL_COMPANIES'})}
        />
        <MenuItem
          icon='plus-square'
          to='/companies/create'
          title={intl.formatMessage({id: 'MENU.CREATE_COMPANY'})}
        />
      </MenuInnerWithSub>

      {/* Access Control */}
      <MenuInnerWithSub
        title={intl.formatMessage({id: 'MENU.ACCESS_CONTROL'})}
        to='/access-control'
        menuPlacement='bottom-start'
        menuTrigger='click'
      >
        <MenuItem
          icon='shield-tick'
          to='/roles'
          title={intl.formatMessage({id: 'MENU.ROLES'})}
        />
        <MenuItem
          icon='security-user'
          to='/permissions'
          title={intl.formatMessage({id: 'MENU.PERMISSIONS'})}
        />
      </MenuInnerWithSub>

      {/* Monitoring */}
      <MenuItem
        icon='menu'
        title={intl.formatMessage({id: 'MENU.AUDIT_LOGS'})}
        to='/activity-logs'
      />

      {/* Settings */}
      <MenuInnerWithSub
        title={intl.formatMessage({id: 'MENU.SETTINGS'})}
        to='/settings'
        menuPlacement='bottom-start'
        menuTrigger='click'
      >
        <MenuItem
          icon='profile-circle'
          to='/settings/profile'
          title={intl.formatMessage({id: 'MENU.PROFILE'})}
        />
        <MenuItem
          icon='security-user'
          to='/settings/security'
          title={intl.formatMessage({id: 'MENU.SECURITY'})}
        />
        <MenuItem
          icon='setting-2'
          to='/settings/preferences'
          title={intl.formatMessage({id: 'MENU.PREFERENCES'})}
        />
      </MenuInnerWithSub>
    </>
  )
}

import {MenuItem} from './MenuItem'
import {MenuInnerWithSub} from './MenuInnerWithSub'
import {useIntl} from 'react-intl'
import {usePage} from '@inertiajs/react'

export function MenuInner() {
  const intl = useIntl()
  const {auth} = usePage<{auth: {permissions: string[]}}>().props
  const permissions = auth.permissions || []

  // Helper function to check if user has permission
  const can = (permission: string) => permissions.includes(permission)

  // Check if user has any permission from a list
  const canAny = (...perms: string[]) => perms.some(p => permissions.includes(p))

  return (
    <>
      {/* Dashboard - Always visible to authenticated users */}
      <MenuItem
        title={intl.formatMessage({id: 'MENU.DASHBOARD'})}
        to='/dashboard'
      />

      {/* Companies - Show if user has any companies permission */}
      {canAny('companies.view', 'companies.create', 'companies.edit', 'companies.delete') && (
        <MenuInnerWithSub
          title={intl.formatMessage({id: 'MENU.COMPANIES'})}
          to='/companies'
          menuPlacement='bottom-start'
          menuTrigger='click'
        >
          {can('companies.view') && (
            <MenuItem
              icon='office-bag'
              to='/companies'
              title={intl.formatMessage({id: 'MENU.ALL_COMPANIES'})}
            />
          )}
          {can('companies.create') && (
            <MenuItem
              icon='plus-square'
              to='/companies/create'
              title={intl.formatMessage({id: 'MENU.CREATE_COMPANY'})}
            />
          )}
        </MenuInnerWithSub>
      )}

      {/* Access Control - Show if user has any access control permission */}
      {canAny('super-admins.view', 'users.view', 'roles.view', 'permissions.view', 'languages.view') && (
        <MenuInnerWithSub
          title={intl.formatMessage({id: 'MENU.ACCESS_CONTROL'})}
          to='/access-control'
          menuPlacement='bottom-start'
          menuTrigger='click'
        >
          {can('super-admins.view') && (
            <MenuItem
              icon='user-tick'
              to='/super-admins'
              title={intl.formatMessage({id: 'MENU.SUPER_ADMINS'})}
            />
          )}
          {can('users.view') && (
            <MenuItem
              icon='people'
              to='/users'
              title={intl.formatMessage({id: 'MENU.USERS'})}
            />
          )}
          {can('roles.view') && (
            <MenuItem
              icon='shield-tick'
              to='/roles'
              title={intl.formatMessage({id: 'MENU.ROLES'})}
            />
          )}
          {can('permissions.view') && (
            <MenuItem
              icon='security-user'
              to='/permissions'
              title={intl.formatMessage({id: 'MENU.PERMISSIONS'})}
            />
          )}
          {can('languages.view') && (
            <MenuItem
              icon='message-text'
              to='/languages'
              title={intl.formatMessage({id: 'MENU.LANGUAGES'})}
            />
          )}
        </MenuInnerWithSub>
      )}

      {/* Content Management - Categories */}
      {can('categories.view') && (
        <MenuItem
          to='/categories'
          title={intl.formatMessage({id: 'MENU.CATEGORIES'})}
          icon='category'
        />
      )}

      {/* Monitoring - Show if user has monitoring permissions */}
      {canAny('global-activity-log.view', 'activity-log.view') && (
        <MenuInnerWithSub
          title={intl.formatMessage({id: 'MENU.MONITORING'})}
          to='/monitoring'
          menuPlacement='bottom-start'
          menuTrigger='click'
        >
          {canAny('global-activity-log.view', 'activity-log.view') && (
            <MenuItem
              icon='menu'
              to='/activity-logs'
              title={intl.formatMessage({id: 'MENU.AUDIT_LOGS'})}
            />
          )}
          {can('global-activity-log.view') && (
            <MenuItem
              icon='abstract-26'
              to='/health'
              title={intl.formatMessage({id: 'MENU.SYSTEM_HEALTH'})}
            />
          )}
        </MenuInnerWithSub>
      )}

      {/* Settings - Always visible to authenticated users */}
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

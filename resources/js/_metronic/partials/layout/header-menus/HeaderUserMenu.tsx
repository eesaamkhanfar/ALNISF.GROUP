import {FC, useMemo} from 'react'
import {Link, usePage, router} from '@inertiajs/react'
import {useIntl} from 'react-intl'
import {LanguageSwitcher} from '@/components/LanguageSwitcher'
import {KTIcon} from '../../../helpers'
import * as superAdminSettingsRoutes from '@/routes/super-admin/settings'
import * as superAdminRoutes from '@/routes/super-admin'
import * as tenantSettingsRoutes from '@/routes/tenant/settings'
import * as tenantRoutes from '@/routes/tenant'

const HeaderUserMenu: FC = () => {
  const intl = useIntl()
  const { auth } = usePage().props as any
  const currentUser = auth?.user

  // Detect if we're in Super Admin context or Tenant context
  const isSuperAdmin = useMemo(() => {
    return window.location.hostname === 'admin.alnisf.group'
  }, [])

  // Use appropriate routes based on context
  const settingsRoutes = useMemo(() => {
    if (isSuperAdmin) {
      return {
        profile: () => ({ url: superAdminSettingsRoutes.profile().url }),
        security: () => ({ url: superAdminSettingsRoutes.security().url }),
        preferences: () => ({ url: superAdminSettingsRoutes.preferences().url }),
      }
    }
    // For tenant context, use generated Wayfinder routes
    return {
      profile: () => ({ url: tenantSettingsRoutes.profile().url }),
      security: () => ({ url: tenantSettingsRoutes.security().url }),
      preferences: () => ({ url: tenantSettingsRoutes.preferences().url }),
    }
  }, [isSuperAdmin])

  const logout = () => {
    if (isSuperAdmin) {
      router.post(superAdminRoutes.logout().url)
    } else {
      router.post(tenantRoutes.logout().url)
    }
  }

  // Get user initials for avatar
  const getInitials = (name: string) => {
    if (!name) return '?'
    const parts = name.trim().split(' ')
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    }
    return name.substring(0, 2).toUpperCase()
  }

  return (
    <div
      className='menu menu-sub menu-sub-dropdown menu-column menu-rounded menu-gray-600 menu-state-bg menu-state-primary fw-semibold py-4 fs-6 w-275px'
      data-kt-menu='true'
    >
      {/* begin::Menu item - User Info */}
      <div className='menu-item px-3'>
        <div className='menu-content d-flex align-items-center px-3'>
          <div className='symbol symbol-50px me-5'>
            <div className='symbol-label fs-2 fw-bold bg-light-primary text-primary'>
              {getInitials(currentUser?.name || 'Guest')}
            </div>
          </div>

          <div className='d-flex flex-column'>
            <div className='fw-bold d-flex align-items-center fs-5'>
              {currentUser?.name || 'Guest'}
            </div>
            <span className='fw-semibold text-muted fs-7'>
              {currentUser?.email || ''}
            </span>
          </div>
        </div>
      </div>
      {/* end::Menu item */}

      <div className='separator my-2'></div>

      {/* begin::Menu item - Profile */}
      <div className='menu-item px-5'>
        <Link href={settingsRoutes.profile().url} className='menu-link px-5'>
          <span className='menu-icon'>
            <KTIcon iconName='profile-circle' className='fs-3' />
          </span>
          <span className='menu-title'>{intl.formatMessage({ id: 'MENU.PROFILE' })}</span>
        </Link>
      </div>
      {/* end::Menu item */}

      {/* begin::Menu item - Security */}
      <div className='menu-item px-5'>
        <Link href={settingsRoutes.security().url} className='menu-link px-5'>
          <span className='menu-icon'>
            <KTIcon iconName='security-user' className='fs-3' />
          </span>
          <span className='menu-title'>{intl.formatMessage({ id: 'MENU.SECURITY' })}</span>
        </Link>
      </div>
      {/* end::Menu item */}

      {/* begin::Menu item - Preferences */}
      <div className='menu-item px-5'>
        <Link href={settingsRoutes.preferences().url} className='menu-link px-5'>
          <span className='menu-icon'>
            <KTIcon iconName='setting-2' className='fs-3' />
          </span>
          <span className='menu-title'>{intl.formatMessage({ id: 'MENU.PREFERENCES' })}</span>
        </Link>
      </div>
      {/* end::Menu item */}

      <div className='separator my-2'></div>

      {/* begin::Language switcher */}
      <LanguageSwitcher />
      {/* end::Language switcher */}

      <div className='separator my-2'></div>

      {/* begin::Menu item - Sign Out */}
      <div className='menu-item px-5'>
        <a onClick={logout} className='menu-link px-5' style={{ cursor: 'pointer' }}>
          <span className='menu-icon'>
            <KTIcon iconName='exit-right' className='fs-3' />
          </span>
          <span className='menu-title'>{intl.formatMessage({ id: 'AUTH.GENERAL.SIGN_OUT' }) || 'Sign Out'}</span>
        </a>
      </div>
      {/* end::Menu item */}
    </div>
  )
}

export {HeaderUserMenu}

import { FC, FormEvent } from 'react'
import { Head, useForm } from '@inertiajs/react'
import { MetronicLayout } from '@/layouts/MetronicLayout'
import { useIntl } from 'react-intl'
import { KTCard, KTCardBody, KTIcon } from '@/_metronic/helpers'
import * as settingsRoutes from '@/routes/super-admin/settings'
import { confirm } from '@/utils/confirm'

interface Props {
  has_two_factor: boolean
  sessions: any[]
}

const Security: FC<Props> = ({ has_two_factor, sessions }) => {
  const intl = useIntl()

  // Password form
  const passwordForm = useForm({
    current_password: '',
    password: '',
    password_confirmation: '',
  })

  // Two-factor form
  const twoFactorDisableForm = useForm({
    password: '',
  })

  const handlePasswordSubmit = (e: FormEvent) => {
    e.preventDefault()
    passwordForm.put(settingsRoutes.security.password().url, {
      onSuccess: () => {
        passwordForm.reset()
      },
    })
  }

  const handleEnableTwoFactor = async () => {
    const confirmed = await confirm({
      title: intl.formatMessage({ id: 'SETTINGS.ENABLE_TWO_FACTOR' }),
      text: intl.formatMessage({ id: 'SETTINGS.CONFIRM_ENABLE_2FA' }),
      icon: 'question',
      confirmButtonText: intl.formatMessage({ id: 'COMMON.YES' }),
      cancelButtonText: intl.formatMessage({ id: 'COMMON.CANCEL' }),
    })

    if (confirmed) {
      passwordForm.post(settingsRoutes.security.twoFactor.enable().url)
    }
  }

  const handleDisableTwoFactor = (e: FormEvent) => {
    e.preventDefault()
    twoFactorDisableForm.delete(settingsRoutes.security.twoFactor.disable().url, {
      onSuccess: () => {
        twoFactorDisableForm.reset()
      },
    })
  }

  return (
    <>
      <Head title={intl.formatMessage({ id: 'MENU.SECURITY' })} />

      <div className="d-flex flex-column gap-7 gap-lg-10">
        {/* Page Header */}
        <div className="d-flex flex-wrap flex-stack gap-5 gap-lg-10">
          <h1 className="fw-bold my-2">
            {intl.formatMessage({ id: 'MENU.SECURITY' })}
          </h1>
        </div>

        {/* Password Change */}
        <KTCard>
          <KTCardBody>
            <form onSubmit={handlePasswordSubmit} className="form">
              <div className="mb-7">
                <h3 className="fw-bold mb-3">
                  {intl.formatMessage({ id: 'SETTINGS.CHANGE_PASSWORD' })}
                </h3>
                <p className="text-muted">
                  {intl.formatMessage({ id: 'SETTINGS.PASSWORD_REQUIREMENTS' })}
                </p>
              </div>

              {/* Current Password */}
              <div className="mb-7">
                <label className="form-label required fw-bold">
                  {intl.formatMessage({ id: 'SETTINGS.CURRENT_PASSWORD' })}
                </label>
                <input
                  type="password"
                  className={`form-control ${passwordForm.errors.current_password ? 'is-invalid' : ''}`}
                  value={passwordForm.data.current_password}
                  onChange={(e) => passwordForm.setData('current_password', e.target.value)}
                  required
                  autoComplete="current-password"
                />
                {passwordForm.errors.current_password && (
                  <div className="invalid-feedback">{passwordForm.errors.current_password}</div>
                )}
              </div>

              {/* New Password */}
              <div className="mb-7">
                <label className="form-label required fw-bold">
                  {intl.formatMessage({ id: 'SETTINGS.NEW_PASSWORD' })}
                </label>
                <input
                  type="password"
                  className={`form-control ${passwordForm.errors.password ? 'is-invalid' : ''}`}
                  value={passwordForm.data.password}
                  onChange={(e) => passwordForm.setData('password', e.target.value)}
                  required
                  autoComplete="new-password"
                />
                {passwordForm.errors.password && (
                  <div className="invalid-feedback">{passwordForm.errors.password}</div>
                )}
              </div>

              {/* Confirm Password */}
              <div className="mb-7">
                <label className="form-label required fw-bold">
                  {intl.formatMessage({ id: 'SETTINGS.CONFIRM_PASSWORD' })}
                </label>
                <input
                  type="password"
                  className="form-control"
                  value={passwordForm.data.password_confirmation}
                  onChange={(e) => passwordForm.setData('password_confirmation', e.target.value)}
                  required
                  autoComplete="new-password"
                />
              </div>

              {/* Submit Button */}
              <div className="d-flex justify-content-end">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={passwordForm.processing}
                >
                  {passwordForm.processing ? (
                    <span>{intl.formatMessage({ id: 'COMMON.SAVING' })}...</span>
                  ) : (
                    <span>{intl.formatMessage({ id: 'SETTINGS.UPDATE_PASSWORD' })}</span>
                  )}
                </button>
              </div>
            </form>
          </KTCardBody>
        </KTCard>

        {/* Two-Factor Authentication */}
        <KTCard>
          <KTCardBody>
            <div className="mb-7">
              <h3 className="fw-bold mb-3">
                {intl.formatMessage({ id: 'SETTINGS.TWO_FACTOR_AUTHENTICATION' })}
              </h3>
              <p className="text-muted">
                {intl.formatMessage({ id: 'SETTINGS.TWO_FACTOR_DESCRIPTION' })}
              </p>
            </div>

            {has_two_factor ? (
              <form onSubmit={handleDisableTwoFactor}>
                <div className="alert alert-success d-flex align-items-center mb-7">
                  <KTIcon iconName="shield-tick" className="fs-2x text-success me-4" />
                  <div>
                    <h4 className="mb-1">
                      {intl.formatMessage({ id: 'SETTINGS.TWO_FACTOR_ENABLED' })}
                    </h4>
                    <div className="fw-semibold">
                      {intl.formatMessage({ id: 'SETTINGS.TWO_FACTOR_ENABLED_DESC' })}
                    </div>
                  </div>
                </div>

                <div className="mb-7">
                  <label className="form-label required fw-bold">
                    {intl.formatMessage({ id: 'SETTINGS.PASSWORD' })}
                  </label>
                  <input
                    type="password"
                    className={`form-control ${twoFactorDisableForm.errors.password ? 'is-invalid' : ''}`}
                    value={twoFactorDisableForm.data.password}
                    onChange={(e) => twoFactorDisableForm.setData('password', e.target.value)}
                    required
                    placeholder={intl.formatMessage({ id: 'SETTINGS.ENTER_PASSWORD_TO_DISABLE' })}
                  />
                  {twoFactorDisableForm.errors.password && (
                    <div className="invalid-feedback">{twoFactorDisableForm.errors.password}</div>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-danger"
                  disabled={twoFactorDisableForm.processing}
                >
                  {twoFactorDisableForm.processing ? (
                    <span>{intl.formatMessage({ id: 'COMMON.PROCESSING' })}...</span>
                  ) : (
                    <span>{intl.formatMessage({ id: 'SETTINGS.DISABLE_TWO_FACTOR' })}</span>
                  )}
                </button>
              </form>
            ) : (
              <div>
                <div className="alert alert-warning d-flex align-items-center mb-7">
                  <KTIcon iconName="shield-cross" className="fs-2x text-warning me-4" />
                  <div>
                    <h4 className="mb-1">
                      {intl.formatMessage({ id: 'SETTINGS.TWO_FACTOR_DISABLED' })}
                    </h4>
                    <div className="fw-semibold">
                      {intl.formatMessage({ id: 'SETTINGS.TWO_FACTOR_DISABLED_DESC' })}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleEnableTwoFactor}
                  disabled={passwordForm.processing}
                >
                  <KTIcon iconName="shield-tick" className="fs-3 me-2" />
                  {intl.formatMessage({ id: 'SETTINGS.ENABLE_TWO_FACTOR' })}
                </button>
              </div>
            )}
          </KTCardBody>
        </KTCard>
      </div>
    </>
  )
}

Security.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>

export default Security

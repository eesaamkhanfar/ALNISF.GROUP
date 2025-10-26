import { FC, FormEvent } from 'react'
import { Head, useForm } from '@inertiajs/react'
import { MetronicLayout } from '@/layouts/MetronicLayout'
import { useIntl } from 'react-intl'
import { KTCard, KTCardBody } from '@/_metronic/helpers'
import * as settingsRoutes from '@/routes/super-admin/settings'

interface Preferences {
  locale: string
  timezone: string
  per_page: number
  email_notifications: boolean
  browser_notifications: boolean
}

interface Props {
  preferences: Preferences
  available_languages: Array<{ value: string; label: string }>
  available_timezones: Array<{ value: string; label: string }>
}

const Preferences: FC<Props> = ({ preferences, available_languages, available_timezones }) => {
  const intl = useIntl()

  const { data, setData, put, processing, errors } = useForm({
    locale: preferences.locale,
    timezone: preferences.timezone,
    per_page: preferences.per_page,
    email_notifications: preferences.email_notifications,
    browser_notifications: preferences.browser_notifications,
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    put(settingsRoutes.preferences().url)
  }

  return (
    <>
      <Head title={intl.formatMessage({ id: 'MENU.PREFERENCES' })} />

      <div className="d-flex flex-column gap-7 gap-lg-10">
        {/* Page Header */}
        <div className="d-flex flex-wrap flex-stack gap-5 gap-lg-10">
          <h1 className="fw-bold my-2">
            {intl.formatMessage({ id: 'MENU.PREFERENCES' })}
          </h1>
        </div>

        <KTCard>
          <KTCardBody>
            <form onSubmit={handleSubmit} className="form">
              {/* Localization Section */}
              <div className="mb-10">
                <h3 className="fw-bold mb-7">
                  {intl.formatMessage({ id: 'SETTINGS.LOCALIZATION' })}
                </h3>

                {/* Language */}
                <div className="mb-7">
                  <label className="form-label required fw-bold">
                    {intl.formatMessage({ id: 'SETTINGS.LANGUAGE' })}
                  </label>
                  <select
                    className={`form-select ${errors.locale ? 'is-invalid' : ''}`}
                    value={data.locale}
                    onChange={(e) => setData('locale', e.target.value)}
                    required
                  >
                    {available_languages.map((lang) => (
                      <option key={lang.value} value={lang.value}>
                        {lang.label}
                      </option>
                    ))}
                  </select>
                  {errors.locale && (
                    <div className="invalid-feedback">{errors.locale}</div>
                  )}
                  <div className="form-text">
                    {intl.formatMessage({ id: 'SETTINGS.LANGUAGE_DESC' })}
                  </div>
                </div>

                {/* Timezone */}
                <div className="mb-7">
                  <label className="form-label required fw-bold">
                    {intl.formatMessage({ id: 'SETTINGS.TIMEZONE' })}
                  </label>
                  <select
                    className={`form-select ${errors.timezone ? 'is-invalid' : ''}`}
                    value={data.timezone}
                    onChange={(e) => setData('timezone', e.target.value)}
                    required
                  >
                    {available_timezones.map((tz) => (
                      <option key={tz.value} value={tz.value}>
                        {tz.label}
                      </option>
                    ))}
                  </select>
                  {errors.timezone && (
                    <div className="invalid-feedback">{errors.timezone}</div>
                  )}
                  <div className="form-text">
                    {intl.formatMessage({ id: 'SETTINGS.TIMEZONE_DESC' })}
                  </div>
                </div>
              </div>

              {/* Display Section */}
              <div className="mb-10">
                <h3 className="fw-bold mb-7">
                  {intl.formatMessage({ id: 'SETTINGS.DISPLAY' })}
                </h3>

                {/* Items per page */}
                <div className="mb-7">
                  <label className="form-label required fw-bold">
                    {intl.formatMessage({ id: 'SETTINGS.ITEMS_PER_PAGE' })}
                  </label>
                  <select
                    className={`form-select ${errors.per_page ? 'is-invalid' : ''}`}
                    value={data.per_page}
                    onChange={(e) => setData('per_page', parseInt(e.target.value))}
                    required
                  >
                    <option value="10">10</option>
                    <option value="15">15</option>
                    <option value="25">25</option>
                    <option value="50">50</option>
                    <option value="100">100</option>
                  </select>
                  {errors.per_page && (
                    <div className="invalid-feedback">{errors.per_page}</div>
                  )}
                  <div className="form-text">
                    {intl.formatMessage({ id: 'SETTINGS.ITEMS_PER_PAGE_DESC' })}
                  </div>
                </div>
              </div>

              {/* Notifications Section */}
              <div className="mb-10">
                <h3 className="fw-bold mb-7">
                  {intl.formatMessage({ id: 'SETTINGS.NOTIFICATIONS' })}
                </h3>

                {/* Email Notifications */}
                <div className="mb-7">
                  <div className="form-check form-switch form-check-custom form-check-solid">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="email_notifications"
                      checked={data.email_notifications}
                      onChange={(e) => setData('email_notifications', e.target.checked)}
                    />
                    <label className="form-check-label fw-bold" htmlFor="email_notifications">
                      {intl.formatMessage({ id: 'SETTINGS.EMAIL_NOTIFICATIONS' })}
                    </label>
                  </div>
                  <div className="form-text ms-11">
                    {intl.formatMessage({ id: 'SETTINGS.EMAIL_NOTIFICATIONS_DESC' })}
                  </div>
                </div>

                {/* Browser Notifications */}
                <div className="mb-7">
                  <div className="form-check form-switch form-check-custom form-check-solid">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      id="browser_notifications"
                      checked={data.browser_notifications}
                      onChange={(e) => setData('browser_notifications', e.target.checked)}
                    />
                    <label className="form-check-label fw-bold" htmlFor="browser_notifications">
                      {intl.formatMessage({ id: 'SETTINGS.BROWSER_NOTIFICATIONS' })}
                    </label>
                  </div>
                  <div className="form-text ms-11">
                    {intl.formatMessage({ id: 'SETTINGS.BROWSER_NOTIFICATIONS_DESC' })}
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <div className="d-flex justify-content-end">
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={processing}
                >
                  {processing ? (
                    <span>{intl.formatMessage({ id: 'COMMON.SAVING' })}...</span>
                  ) : (
                    <span>{intl.formatMessage({ id: 'COMMON.SAVE_CHANGES' })}</span>
                  )}
                </button>
              </div>
            </form>
          </KTCardBody>
        </KTCard>
      </div>
    </>
  )
}

Preferences.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>

export default Preferences

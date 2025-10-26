import { FC, FormEvent, useState } from 'react'
import { Head, useForm } from '@inertiajs/react'
import { MetronicLayout } from '@/layouts/MetronicLayout'
import { useIntl } from 'react-intl'
import { KTCard, KTCardBody, KTIcon } from '@/_metronic/helpers'
import * as settingsRoutes from '@/routes/super-admin/settings'

interface Profile {
  id: number
  name: string
  email: string
  role_type: string
  is_active: boolean
  created_at: string
  roles: string[]
  permissions: string[]
}

interface Props {
  profile: Profile
}

const Profile: FC<Props> = ({ profile }) => {
  const intl = useIntl()
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null)

  const { data, setData, put, processing, errors } = useForm({
    name: profile.name,
    email: profile.email,
    avatar: null as File | null,
  })

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()

    const formData = new FormData()
    formData.append('name', data.name)
    formData.append('email', data.email)
    if (data.avatar) {
      formData.append('avatar', data.avatar)
    }
    formData.append('_method', 'PUT')

    put(settingsRoutes.profile().url, {
      data: formData,
      forceFormData: true,
    })
  }

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setData('avatar', file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <>
      <Head title={intl.formatMessage({ id: 'MENU.PROFILE' })} />

      <div className="d-flex flex-column gap-7 gap-lg-10">
        {/* Page Header */}
        <div className="d-flex flex-wrap flex-stack gap-5 gap-lg-10">
          <h1 className="fw-bold my-2">
            {intl.formatMessage({ id: 'MENU.PROFILE' })}
          </h1>
        </div>

        <div className="row g-7">
          {/* Profile Information */}
          <div className="col-lg-8">
            <KTCard>
              <KTCardBody>
                <form onSubmit={handleSubmit} className="form">
                  <div className="mb-7">
                    <h3 className="fw-bold mb-5">
                      {intl.formatMessage({ id: 'SETTINGS.PROFILE_INFORMATION' })}
                    </h3>
                    <p className="text-muted">
                      {intl.formatMessage({ id: 'SETTINGS.UPDATE_PROFILE_INFO' })}
                    </p>
                  </div>

                  {/* Avatar Upload */}
                  <div className="mb-7">
                    <label className="form-label fw-bold">
                      {intl.formatMessage({ id: 'SETTINGS.AVATAR' })}
                    </label>
                    <div className="d-flex align-items-center gap-5">
                      <div className="symbol symbol-100px">
                        {avatarPreview ? (
                          <img src={avatarPreview} alt={data.name} />
                        ) : (
                          <div className="symbol-label fs-2 fw-bold bg-light-primary text-primary">
                            {data.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <div>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAvatarChange}
                          className="form-control"
                        />
                        <div className="form-text">
                          {intl.formatMessage({ id: 'SETTINGS.ALLOWED_FILE_TYPES' })}: JPG, PNG, GIF. {intl.formatMessage({ id: 'SETTINGS.MAX_SIZE' })}: 2MB
                        </div>
                      </div>
                    </div>
                    {errors.avatar && (
                      <div className="text-danger mt-2">{errors.avatar}</div>
                    )}
                  </div>

                  {/* Name */}
                  <div className="mb-7">
                    <label className="form-label required fw-bold">
                      {intl.formatMessage({ id: 'COMMON.NAME' })}
                    </label>
                    <input
                      type="text"
                      className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                      value={data.name}
                      onChange={(e) => setData('name', e.target.value)}
                      required
                    />
                    {errors.name && (
                      <div className="invalid-feedback">{errors.name}</div>
                    )}
                  </div>

                  {/* Email */}
                  <div className="mb-7">
                    <label className="form-label required fw-bold">
                      {intl.formatMessage({ id: 'COMMON.EMAIL' })}
                    </label>
                    <input
                      type="email"
                      className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                      value={data.email}
                      onChange={(e) => setData('email', e.target.value)}
                      required
                    />
                    {errors.email && (
                      <div className="invalid-feedback">{errors.email}</div>
                    )}
                  </div>

                  {/* Submit Button */}
                  <div className="d-flex justify-content-end">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={processing}
                    >
                      {processing ? (
                        <span className="indicator-label">
                          {intl.formatMessage({ id: 'COMMON.SAVING' })}...
                        </span>
                      ) : (
                        <span className="indicator-label">
                          {intl.formatMessage({ id: 'COMMON.SAVE_CHANGES' })}
                        </span>
                      )}
                    </button>
                  </div>
                </form>
              </KTCardBody>
            </KTCard>
          </div>

          {/* Account Details Sidebar */}
          <div className="col-lg-4">
            <KTCard>
              <KTCardBody>
                <h3 className="fw-bold mb-7">
                  {intl.formatMessage({ id: 'SETTINGS.ACCOUNT_DETAILS' })}
                </h3>

                <div className="mb-7">
                  <div className="fw-bold text-gray-600 mb-2">
                    {intl.formatMessage({ id: 'SETTINGS.ACCOUNT_TYPE' })}
                  </div>
                  <div className="fw-bold fs-6">
                    {profile.role_type === 'all_companies'
                      ? intl.formatMessage({ id: 'SUPERADMIN.ALL_COMPANIES' })
                      : intl.formatMessage({ id: 'SUPERADMIN.SPECIFIC_COMPANIES' })}
                  </div>
                </div>

                <div className="mb-7">
                  <div className="fw-bold text-gray-600 mb-2">
                    {intl.formatMessage({ id: 'COMMON.STATUS' })}
                  </div>
                  <div>
                    <span className={`badge badge-light-${profile.is_active ? 'success' : 'danger'}`}>
                      {profile.is_active
                        ? intl.formatMessage({ id: 'COMMON.ACTIVE' })
                        : intl.formatMessage({ id: 'COMMON.INACTIVE' })}
                    </span>
                  </div>
                </div>

                <div className="mb-7">
                  <div className="fw-bold text-gray-600 mb-2">
                    {intl.formatMessage({ id: 'SETTINGS.MEMBER_SINCE' })}
                  </div>
                  <div className="fw-bold fs-6">{profile.created_at}</div>
                </div>

                <div className="mb-7">
                  <div className="fw-bold text-gray-600 mb-2">
                    {intl.formatMessage({ id: 'SETTINGS.ROLES' })}
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    {profile.roles.map((role) => (
                      <span key={role} className="badge badge-light-primary">
                        {role}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="fw-bold text-gray-600 mb-2">
                    {intl.formatMessage({ id: 'SETTINGS.PERMISSIONS' })}
                  </div>
                  <div className="text-muted">
                    {profile.permissions.length} {intl.formatMessage({ id: 'SETTINGS.PERMISSIONS_GRANTED' })}
                  </div>
                </div>
              </KTCardBody>
            </KTCard>
          </div>
        </div>
      </div>
    </>
  )
}

Profile.layout = (page: React.ReactElement) => <MetronicLayout>{page}</MetronicLayout>

export default Profile

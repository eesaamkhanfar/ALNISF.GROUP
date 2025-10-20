/* eslint-disable react-refresh/only-export-components */
import {FC, createContext, useContext, useEffect} from 'react'
import {WithChildren} from '../helpers'
import {router} from '@inertiajs/react'

const I18N_CONFIG_KEY = import.meta.env.VITE_APP_I18N_CONFIG_KEY || 'i18nConfig'

type SupportedLang = 'ar' | 'en'

type Props = {
  selectedLang: SupportedLang
}

// Get initial language from HTML lang attribute (set by Laravel)
const getInitialLang = (): SupportedLang => {
  const htmlLang = document.documentElement.lang
  return htmlLang === 'ar' ? 'ar' : 'en'
}

const initialState: Props = {
  selectedLang: getInitialLang(),
}

function getConfig(): Props {
  const ls = localStorage.getItem(I18N_CONFIG_KEY)
  if (ls) {
    try {
      const config = JSON.parse(ls) as Props
      // Validate the language
      if (config.selectedLang === 'ar' || config.selectedLang === 'en') {
        return config
      }
    } catch (er) {
      console.error(er)
    }
  }
  return initialState
}

// Switch language and update backend locale
export function setLanguage(lang: SupportedLang) {
  localStorage.setItem(I18N_CONFIG_KEY, JSON.stringify({selectedLang: lang}))

  // Update Laravel locale via Inertia
  router.post('/language', {
    locale: lang
  }, {
    preserveScroll: true,
    onSuccess: () => {
      // Update HTML attributes
      document.documentElement.lang = lang
      document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'

      // Reload to apply language changes
      window.location.reload()
    }
  })
}

const I18nContext = createContext<Props>(initialState)

const useLang = () => {
  return useContext(I18nContext).selectedLang
}

const useIsRTL = () => {
  const lang = useLang()
  return lang === 'ar'
}

const MetronicI18nProvider: FC<WithChildren> = ({children}) => {
  const lang = getConfig()

  // Sync direction with current language
  useEffect(() => {
    const dir = lang.selectedLang === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.dir = dir
  }, [lang.selectedLang])

  return <I18nContext.Provider value={lang}>{children}</I18nContext.Provider>
}

export {MetronicI18nProvider, useLang, useIsRTL, type SupportedLang}

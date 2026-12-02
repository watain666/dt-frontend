import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import HttpBackend from 'i18next-http-backend'
import 'moment/locale/ar'
import 'moment/locale/de'
import 'moment/locale/es'
import 'moment/locale/fr'
import 'moment/locale/ja'
import 'moment/locale/nl'
import 'moment/locale/pt'
import 'moment/locale/zh-cn'
import 'moment/locale/zh-tw'
import { initReactI18next } from 'react-i18next'
import {
  getSavedLanguage,
  normalizeLanguage,
  SUPPORTED_LANGUAGES,
} from './languages'

const languageDetector = new LanguageDetector()
languageDetector.addDetector({
  name: 'savedLanguage',
  lookup: getSavedLanguage,
})

i18n
  .use(HttpBackend)
  .use(languageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    supportedLngs: SUPPORTED_LANGUAGES,
    load: 'currentOnly',
    debug: import.meta.env.DEV,

    interpolation: {
      escapeValue: false,
    },

    backend: {
      loadPath: (languages, namespaces) => {
        const namespace = namespaces[0]
        const language =
          namespace === 'app' && !['en', 'zh-TW'].includes(languages[0])
            ? 'en'
            : languages[0]
        return `/locales/${language}/${namespace}.json`
      },
    },

    ns: ['common', 'settings', 'chores', 'app'],
    defaultNS: 'common',

    detection: {
      order: ['savedLanguage', 'localStorage', 'navigator'],
      convertDetectedLanguage: normalizeLanguage,
      caches: ['localStorage'],
      lookupLocalStorage: 'i18nextLng',
    },

    react: {
      useSuspense: true,
    },
  })

export default i18n

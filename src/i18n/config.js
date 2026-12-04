import 'moment/locale/zh-tw'
import 'moment/locale/zh-cn'
import 'moment/locale/de'
import 'moment/locale/fr'
import 'moment/locale/nl'
import 'moment/locale/pt'
import 'moment/locale/ar'
import 'moment/locale/cs'
import 'moment/locale/he'
import 'moment/locale/ru'
import 'moment/locale/ja'
import 'moment/locale/es'
import 'moment/locale/pl'
import 'moment/locale/it'

import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import HttpBackend from 'i18next-http-backend'
import { initReactI18next } from 'react-i18next'

import {
  getSavedLanguage,
  normalizeLanguage,
  SUPPORTED_LANGUAGES,
} from './languages'
const detector = new LanguageDetector()
detector.addDetector({ name: 'savedLanguage', lookup: getSavedLanguage })

i18n
  .use(HttpBackend)
  .use(detector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'en',
    supportedLngs: SUPPORTED_LANGUAGES,
    load: 'currentOnly',
    debug: import.meta.env.DEV,
    returnEmptyString: false,
    interpolation: {
      escapeValue: false,
    },

    backend: {
      loadPath: (languages, namespaces) => {
        const ns = namespaces[0]
        const language =
          ns === 'app' && !['en', 'zh-TW'].includes(languages[0])
            ? 'en'
            : languages[0]
        return `/locales/${language}/${ns}.json`
      },
    },

    ns: [
      'app',
      'auth',
      'common',
      'settings',
      'chores',
      'labels',
      'history',
      'filters',
      'things',
      'projects',
      'timer',
      'points',
      'rewards',
    ],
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

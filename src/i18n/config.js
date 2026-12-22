// One moment locale per language the app offers (see AVAILABLE_LANGUAGES in
// LocalizationContext). Without the import, moment.locale() falls back to
// English and every relative time and weekday stays untranslated.
import 'moment/locale/ar'
import 'moment/locale/cs'
import 'moment/locale/de'
import 'moment/locale/es'
import 'moment/locale/fr'
import 'moment/locale/he'
import 'moment/locale/it'
import 'moment/locale/ja'
import 'moment/locale/nl'
import 'moment/locale/pl'
import 'moment/locale/pt-br'
import 'moment/locale/ru'
import 'moment/locale/zh-cn'
import 'moment/locale/zh-tw'

import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import HttpBackend from 'i18next-http-backend'
import moment from 'moment'
import { initReactI18next } from 'react-i18next'

import { BASE_PATH } from '../utils/BasePath'
import {
  getSavedLanguage,
  normalizeLanguage,
  SUPPORTED_LANGUAGES,
} from './languages'

// moment's Arabic locale writes Eastern Arabic digits, while counts coming
// from i18next and every input field use Western ones. Keep a single digit
// system on screen.
moment.updateLocale('ar', { postformat: string => string })
// Importing or updating a locale also makes it the global one; the language
// itself is applied by LocalizationProvider.
moment.locale('en')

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
        return `${BASE_PATH}/locales/${language}/${ns}.json`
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

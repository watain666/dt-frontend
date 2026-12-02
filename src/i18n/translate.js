import englishMessages from '../../public/locales/en/app.json'
import i18n from './config'

// Shared UI text used by components, option getters, and asynchronous handlers.
// Getters resolve at access time so module-level options never freeze a language.
export const translate = (key, values = {}) =>
  i18n.t(key, {
    ns: 'app',
    defaultValue: key
      .split('.')
      .reduce((value, part) => value?.[part], englishMessages),
    ...values,
  })

export const getLocale = () => i18n.resolvedLanguage || i18n.language || 'en'

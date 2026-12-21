import moment from 'moment'
import { createContext, useContext, useEffect } from 'react'
import { useTranslation } from 'react-i18next'

import useStickyState from '@/hooks/useStickyState'

import { formatDate as localizedDate } from '../i18n/formatters'
import { AVAILABLE_LANGUAGES, normalizeLanguage } from '../i18n/languages'

const LocalizationContext = createContext()

export const DATE_FORMATS = {
  MDY: 'MM/DD/YYYY',
  DMY: 'DD/MM/YYYY',
  YMD: 'YYYY-MM-DD',
  LONG: 'MMMM D, YYYY',
  SHORT: 'MMM D, YYYY',
}

export const TIME_FORMATS = {
  HOUR_12: 'h:mm A',
  HOUR_24: 'HH:mm',
}

export const RTL_LANGUAGES = ['ar', 'he', 'fa', 'ur']

// Sensible regional defaults applied when the user switches language.
// These are only a starting point — the user can still override any of
// them individually afterwards.
export const LANGUAGE_DEFAULTS = {
  en: {
    dateFormat: DATE_FORMATS.MDY,
    timeFormat: TIME_FORMATS.HOUR_12,
    firstDayOfWeek: 0,
  },
  ar: {
    dateFormat: DATE_FORMATS.DMY,
    timeFormat: TIME_FORMATS.HOUR_12,
    firstDayOfWeek: 6,
  },
  cs: {
    dateFormat: DATE_FORMATS.DMY,
    timeFormat: TIME_FORMATS.HOUR_24,
    firstDayOfWeek: 1,
  },
  de: {
    dateFormat: DATE_FORMATS.DMY,
    timeFormat: TIME_FORMATS.HOUR_24,
    firstDayOfWeek: 1,
  },
  es: {
    dateFormat: DATE_FORMATS.DMY,
    timeFormat: TIME_FORMATS.HOUR_24,
    firstDayOfWeek: 1,
  },
  fr: {
    dateFormat: DATE_FORMATS.DMY,
    timeFormat: TIME_FORMATS.HOUR_24,
    firstDayOfWeek: 1,
  },
  he: {
    dateFormat: DATE_FORMATS.DMY,
    timeFormat: TIME_FORMATS.HOUR_24,
    firstDayOfWeek: 0,
  },
  it: {
    dateFormat: DATE_FORMATS.DMY,
    timeFormat: TIME_FORMATS.HOUR_24,
    firstDayOfWeek: 1,
  },
  nl: {
    dateFormat: DATE_FORMATS.DMY,
    timeFormat: TIME_FORMATS.HOUR_24,
    firstDayOfWeek: 1,
  },
  ja: {
    dateFormat: DATE_FORMATS.YMD,
    timeFormat: TIME_FORMATS.HOUR_24,
    firstDayOfWeek: 0,
  },
  pl: {
    dateFormat: DATE_FORMATS.DMY,
    timeFormat: TIME_FORMATS.HOUR_24,
    firstDayOfWeek: 1,
  },
  pt: {
    dateFormat: DATE_FORMATS.DMY,
    timeFormat: TIME_FORMATS.HOUR_24,
    firstDayOfWeek: 0,
  },
  ro: {
    dateFormat: DATE_FORMATS.DMY,
    timeFormat: TIME_FORMATS.HOUR_24,
    firstDayOfWeek: 1,
  },
  ru: {
    dateFormat: DATE_FORMATS.DMY,
    timeFormat: TIME_FORMATS.HOUR_24,
    firstDayOfWeek: 1,
  },
  'zh-TW': {
    dateFormat: DATE_FORMATS.YMD,
    timeFormat: TIME_FORMATS.HOUR_24,
    firstDayOfWeek: 1,
  },
  'zh-CN': {
    dateFormat: DATE_FORMATS.YMD,
    timeFormat: TIME_FORMATS.HOUR_24,
    firstDayOfWeek: 1,
  },
}

export { AVAILABLE_LANGUAGES } from '../i18n/languages'

// App language codes that moment names differently. 'pt' is offered as
// Portuguese (Brazil), and moment's plain 'pt' is the European variant.
const MOMENT_LOCALES = { pt: 'pt-br' }

export const LocalizationProvider = ({ children }) => {
  const { i18n } = useTranslation()
  const initialLanguage = normalizeLanguage(
    i18n.resolvedLanguage || i18n.language || 'en',
  )
  const defaults = LANGUAGE_DEFAULTS[initialLanguage] || LANGUAGE_DEFAULTS.en
  const [dateFormat, setDateFormat] = useStickyState(
    defaults.dateFormat,
    'dateFormat',
  )
  const [timeFormat, setTimeFormat] = useStickyState(
    defaults.timeFormat,
    'timeFormat',
  )
  const [firstDayOfWeek, setFirstDayOfWeek] = useStickyState(
    defaults.firstDayOfWeek,
    'firstDayOfWeek',
  ) // 0 = Sunday, 1 = Monday
  const [language, setLanguageRaw] = useStickyState(
    normalizeLanguage(i18n.resolvedLanguage || i18n.language || 'en'),
    'language',
  )

  const setLanguage = value => {
    const code = normalizeLanguage(value)
    setLanguageRaw(code)
  }

  useEffect(() => {
    i18n.changeLanguage(language)
    moment.locale(MOMENT_LOCALES[language] || language)
  }, [language, i18n])

  useEffect(() => {
    const isRTL = RTL_LANGUAGES.some(
      rtlLanguage =>
        language === rtlLanguage || language.startsWith(`${rtlLanguage}-`),
    )
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr'
    document.documentElement.lang = language
  }, [language])

  const formatDate = (date, format = dateFormat) => {
    if (!date) return ''
    return localizedDate(date, format)
  }

  const formatDateTime = (date, format) => {
    if (!date) return ''
    const dateTimeFormat = format || `${dateFormat} ${timeFormat}`
    return moment(date).format(dateTimeFormat)
  }

  const formatTime = (date, format = timeFormat) => {
    if (!date) return ''
    return localizedDate(date, format)
  }

  const formatRelative = date => {
    if (!date) return ''
    return moment(date).fromNow()
  }

  const formatCalendar = date => {
    if (!date) return ''
    // Translations go in as escaped literals so moment does not read their
    // letters as format tokens.
    const literal = text => `[${text.replace(/]/g, '')}] ${timeFormat}`
    return moment(date).calendar(null, {
      sameDay: literal(i18n.t('calendar.today')),
      nextDay: literal(i18n.t('calendar.tomorrow')),
      nextWeek: `dddd ${timeFormat}`,
      lastDay: literal(i18n.t('calendar.yesterday')),
      lastWeek: function () {
        return literal(
          i18n.t('calendar.lastWeekday', { day: this.format('dddd') }),
        )
      },
      sameElse: `${dateFormat} ${timeFormat}`,
    })
  }

  const isRTL = RTL_LANGUAGES.some(
    rtlLanguage =>
      language === rtlLanguage || language.startsWith(`${rtlLanguage}-`),
  )

  const fmt = {
    date: formatDate,
    dateTime: formatDateTime,
    time: formatTime,
    relative: formatRelative,
    calendar: formatCalendar,
  }

  const value = {
    dateFormat,
    setDateFormat,
    timeFormat,
    setTimeFormat,
    firstDayOfWeek,
    setFirstDayOfWeek,
    language,
    setLanguage,
    isRTL,
    fmt,
    availableLanguages: AVAILABLE_LANGUAGES,
  }

  return (
    <LocalizationContext.Provider value={value}>
      {children}
    </LocalizationContext.Provider>
  )
}

export const useLocalization = () => {
  const context = useContext(LocalizationContext)
  if (!context) {
    throw new Error('useLocalization must be used within LocalizationProvider')
  }
  return context
}

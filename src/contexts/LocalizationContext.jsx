import useStickyState from '@/hooks/useStickyState'
import moment from 'moment'
import { createContext, useContext, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { AVAILABLE_LANGUAGES, normalizeLanguage } from '../i18n/languages'

export { AVAILABLE_LANGUAGES } from '../i18n/languages'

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

export const LocalizationProvider = ({ children }) => {
  const { t, i18n } = useTranslation('common')
  const [storedLanguage, setStoredLanguage] = useStickyState(
    normalizeLanguage(i18n.resolvedLanguage || i18n.language || 'en'),
    'language',
  )
  const language = normalizeLanguage(storedLanguage)
  const setLanguage = value => {
    if (value) setStoredLanguage(normalizeLanguage(value))
  }
  const [dateFormat, setDateFormat] = useStickyState(
    language === 'zh-TW' ? DATE_FORMATS.YMD : DATE_FORMATS.MDY,
    'dateFormat',
  )
  const [timeFormat, setTimeFormat] = useStickyState(
    TIME_FORMATS.HOUR_12,
    'timeFormat',
  )
  const [firstDayOfWeek, setFirstDayOfWeek] = useStickyState(
    0,
    'firstDayOfWeek',
  ) // 0 = Sunday, 1 = Monday

  useEffect(() => {
    i18n.changeLanguage(language)
    moment.locale(language)
  }, [language, i18n])

  useEffect(() => {
    const isRTL = RTL_LANGUAGES.includes(language)
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr'
    document.documentElement.lang = language
  }, [language])

  const localizeDateFormat = format => {
    if (language !== 'zh-TW') return format
    return format
      .replace(DATE_FORMATS.LONG, 'YYYY年M月D日')
      .replace(DATE_FORMATS.SHORT, 'YYYY/M/D')
  }

  const formatDate = (date, format = dateFormat) => {
    if (!date) return ''
    return moment(date).locale(language).format(localizeDateFormat(format))
  }

  const formatDateTime = (date, format) => {
    if (!date) return ''
    const dateTimeFormat = format || `${dateFormat} ${timeFormat}`
    return moment(date)
      .locale(language)
      .format(localizeDateFormat(dateTimeFormat))
  }

  const formatTime = (date, format = timeFormat) => {
    if (!date) return ''
    return moment(date).locale(language).format(format)
  }

  const formatRelative = date => {
    if (!date) return ''
    return moment(date).locale(language).fromNow()
  }

  const formatCalendar = date => {
    if (!date) return ''
    return moment(date)
      .locale(language)
      .calendar(null, {
        sameDay: `[${t('calendar.today')}] ${timeFormat}`,
        nextDay: `[${t('calendar.tomorrow')}] ${timeFormat}`,
        nextWeek: `dddd ${timeFormat}`,
        lastDay: `[${t('calendar.yesterday')}] ${timeFormat}`,
        lastWeek: `[${t('calendar.last')}] dddd ${timeFormat}`,
        sameElse: `${localizeDateFormat(dateFormat)} ${timeFormat}`,
      })
  }

  const isRTL = RTL_LANGUAGES.includes(language)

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

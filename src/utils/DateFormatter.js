import moment from 'moment'

import { localizeDatePattern } from '../i18n/formatters'
import { getLocale } from '../i18n/translate'
export const createDateFormatter = (dateFormat, timeFormat, firstDayOfWeek) => {
  // updateLocale does not normalize names like locale() does (passing zh-TW
  // would create an English-backed locale and shadow zh-tw), and it switches
  // the global locale as a side effect. Restore activeLocale afterwards.
  const activeLocale = moment.locale()
  moment.updateLocale(getLocale().toLowerCase(), {
    week: {
      dow: firstDayOfWeek,
    },
  })
  moment.locale(activeLocale)

  return {
    formatDate: (date, customFormat) => {
      if (!date) return ''
      return moment(date)
        .locale(getLocale())
        .format(localizeDatePattern(customFormat || dateFormat))
    },
    formatDateTime: (date, customFormat) => {
      if (!date) return ''
      const format = customFormat || `${dateFormat} ${timeFormat}`
      return moment(date)
        .locale(getLocale())
        .format(localizeDatePattern(format))
    },
    formatTime: (date, customFormat) => {
      if (!date) return ''
      return moment(date)
        .locale(getLocale())
        .format(customFormat || timeFormat)
    },
    formatRelative: date => {
      if (!date) return ''
      return moment(date).locale(getLocale()).fromNow()
    },
    formatCalendar: (date, opts) => {
      if (!date) return ''
      return moment(date).locale(getLocale()).calendar(null, opts)
    },
    formatShortDate: date => {
      if (!date) return ''
      return moment(date).format(localizeDatePattern('MMM D, YYYY'))
    },
    formatLongDate: date => {
      if (!date) return ''
      return moment(date).format(localizeDatePattern('MMMM D, YYYY'))
    },
    isBefore: (date, compareDate) => {
      return moment(date).isBefore(compareDate)
    },
    isAfter: (date, compareDate) => {
      return moment(date).isAfter(compareDate)
    },
    diff: (date1, date2, unit) => {
      return moment(date1).diff(moment(date2), unit)
    },
    add: (date, amount, unit) => {
      return moment(date).add(amount, unit).toDate()
    },
    subtract: (date, amount, unit) => {
      return moment(date).subtract(amount, unit).toDate()
    },
  }
}
export const useDateFormatter = () => {
  if (typeof window === 'undefined') {
    return createDateFormatter('MM/DD/YYYY', 'h:mm A', 0)
  }
  const dateFormat = localStorage.getItem('dateFormat') || 'MM/DD/YYYY'
  const timeFormat = localStorage.getItem('timeFormat') || 'h:mm A'
  const firstDayOfWeek = parseInt(localStorage.getItem('firstDayOfWeek') || '0')
  return createDateFormatter(dateFormat, timeFormat, firstDayOfWeek)
}

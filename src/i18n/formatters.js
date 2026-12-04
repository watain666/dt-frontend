import moment from 'moment'

import { getLocale, translate } from './translate'

const weekdays = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
]
const months = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
]
const intlLocale = () => (getLocale() === 'pt' ? 'pt-BR' : getLocale())

export const formatNumber = (value, options) =>
  new Intl.NumberFormat(intlLocale(), options).format(value)

export const formatWeekday = (value, width = 'long') => {
  const index =
    typeof value === 'number' || /^\d$/.test(String(value))
      ? Number(value)
      : weekdays.findIndex(day => day.startsWith(String(value).toLowerCase()))
  if (index < 0 || index > 6) return String(value)
  return new Intl.DateTimeFormat(intlLocale(), { weekday: width }).format(
    new Date(2024, 0, 7 + index),
  )
}

export const formatMonth = (value, width = 'long') => {
  const index =
    typeof value === 'number'
      ? value
      : months.findIndex(month => month.startsWith(String(value).toLowerCase()))
  if (index < 0 || index > 11) return String(value)
  return new Intl.DateTimeFormat(intlLocale(), { month: width }).format(
    new Date(2024, index, 1),
  )
}

const unitAliases = {
  s: 'second',
  second: 'second',
  seconds: 'second',
  m: 'minute',
  min: 'minute',
  mins: 'minute',
  minute: 'minute',
  minutes: 'minute',
  h: 'hour',
  hr: 'hour',
  hrs: 'hour',
  hour: 'hour',
  hours: 'hour',
  d: 'day',
  day: 'day',
  days: 'day',
  w: 'week',
  week: 'week',
  weeks: 'week',
  month: 'month',
  months: 'month',
  y: 'year',
  year: 'year',
  years: 'year',
}

export const formatUnit = (unit, count = 2) => {
  const code = unitAliases[String(unit).toLowerCase()]
  return code
    ? translate(`formatting.units.${code}`, { count: Number(count) })
    : String(unit)
}

export const formatDuration = totalSeconds => {
  const seconds = Math.max(0, Math.floor(Number(totalSeconds) || 0))
  const parts = [
    ['hour', Math.floor(seconds / 3600)],
    ['minute', Math.floor((seconds % 3600) / 60)],
    ['second', seconds % 60],
  ].filter(([, count]) => count > 0)
  if (!parts.length) parts.push(['second', 0])
  return parts
    .map(
      ([unit, count]) =>
        `${formatNumber(count)}${translate(`formatting.short.${unit}`)}`,
    )
    .join(' ')
}

export const formatOccurrence = (value, context = 'occurrence') => {
  const aliases = { first: 1, second: 2, third: 3, fourth: 4, last: -1 }
  const count =
    aliases[String(value).toLowerCase()] ?? Number.parseInt(value, 10)
  if (!Number.isFinite(count)) return String(value)
  if (count === -1) return translate(`formatting.${context}.last`)
  return translate(`formatting.${context}.number`, { count, ordinal: true })
}

export const formatFrequency = code =>
  translate(`formatting.frequencies.${code}`, { defaultValue: String(code) })
export const formatRole = code =>
  translate(`formatting.roles.${code}`, { defaultValue: String(code) })
export const formatConnectionState = code =>
  translate(`formatting.connection.${String(code).toLowerCase()}`, {
    defaultValue: String(code),
  })

export const localizeDatePattern = pattern => {
  if (getLocale() !== 'zh-TW') return pattern
  return pattern
    .replace('dddd, MMMM Do, YYYY', 'YYYY年M月D日 dddd')
    .replace('dddd, MMMM D, YYYY', 'YYYY年M月D日 dddd')
    .replace('dddd, MMM D', 'M/D（dddd）')
    .replace('MMMM Do, YYYY', 'YYYY年M月D日')
    .replace('MMMM D, YYYY', 'YYYY年M月D日')
    .replace('MMM DD, YYYY', 'YYYY/M/D')
    .replace('MMM D, YYYY', 'YYYY/M/D')
    .replace('MMMM YYYY', 'YYYY年M月')
    .replace('MMMM Do', 'M月D日')
    .replace('MMMM D', 'M月D日')
    .replace('MMM DD', 'M/D')
    .replace('MMM D', 'M/D')
}

export const formatDate = (date, pattern = 'YYYY-MM-DD') =>
  moment(date).locale(getLocale()).format(localizeDatePattern(pattern))

export const formatTimeOffset = (hours, timing) => {
  const absolute = Math.abs(hours)
  const count = absolute >= 48 ? Math.floor(absolute / 24) : absolute
  return translate(`formatting.${timing}`, {
    count,
    unit: formatUnit(absolute >= 48 ? 'days' : 'hours', count),
  })
}

import i18n from 'i18next'
import moment from 'moment'

import { DAYS, sortWeekdays } from './WeekdayUtils'

// These helpers are plain functions shared by several cards, so they read
// strings from the global i18next instance instead of taking `t` as a prop.
const tc = (key, options) => i18n.t(key, { ns: 'chores', ...options })

const MONTHS = [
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

const SUNDAY_FIRST_DAYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
]

const getActiveLanguage = () => i18n.resolvedLanguage || i18n.language || 'en'
const isTaiwanLocale = () => getActiveLanguage() === 'zh-TW'
const localizedMoment = date =>
  isTaiwanLocale() ? moment(date).locale('zh-tw') : moment(date)

// Day and month names are stored in English. Turn them into indexes before
// handing them to moment: moment().day('monday') parses with the active
// locale and silently lands on Sunday for any language but English.
const weekdayIndex = day => {
  if (/^\d+$/.test(String(day))) return Number(day)
  return (DAYS.indexOf(String(day).toLowerCase()) + 1) % 7
}
const monthIndex = month => MONTHS.indexOf(String(month).toLowerCase())

const calendarFormats = timeFormat => {
  const at = format => (timeFormat ? `${format} ${timeFormat}` : format)
  // Escaped so moment does not read the translation's letters as tokens.
  const literal = key =>
    at(`[${i18n.t(key, { ns: 'common' }).replace(/]/g, '')}]`)
  const sameElsePattern = isTaiwanLocale() ? 'M月D日' : 'MMM D'
  return {
    sameDay: literal('calendar.today'),
    nextDay: literal('calendar.tomorrow'),
    nextWeek: at('dddd'),
    lastDay: literal('calendar.yesterday'),
    lastWeek: at('dddd'),
    sameElse: at(sameElsePattern),
  }
}

/**
 * Get the text to display for a chore's due date
 * @param {string|null} nextDueDate - The next due date of the chore
 * @param {Object} chore - The chore object (needed for nextDueDate null check)
 * @returns {string} The formatted due date text
 */
export const getDueDateChipText = (
  nextDueDate,
  chore,
  timeFormat = 'h:mm A',
) => {
  if (chore?.nextDueDate === null || nextDueDate === null)
    return tc('dueChip.noDueDate')

  const dueDate = localizedMoment(nextDueDate)
  const now = localizedMoment()
  const diff = dueDate.diff(now, 'hours', isTaiwanLocale())

  // if time is 23:59:59, treat as end-of-day (date only, no specific time)
  if (
    dueDate.hours() === 23 &&
    dueDate.minutes() === 59 &&
    dueDate.seconds() === 59
  ) {
    const dateOnly = calendarFormats(null)
    if (diff < 0) {
      const absDiff = Math.abs(diff)
      if (absDiff <= 24) {
        return dueDate.calendar(now, dateOnly)
      }
      if (absDiff <= 48) {
        const daysAgo = now
          .clone()
          .startOf('day')
          .diff(dueDate.clone().startOf('day'), 'days')
        return tc('dueChip.days', { count: daysAgo })
      }
      return dueDate.fromNow()
    }
    // if due in next 48 hours, show calendar format without time (e.g., "Tomorrow")
    if (diff < 48 && (isTaiwanLocale() ? diff >= 0 : diff > 0)) {
      return dueDate.calendar(now, dateOnly)
    }
    // if due date is after 48 hours, show it in format: Due in 3 days
    return dueDate.fromNow()
  }

  // if due in next 48 hours, we should show it in this format: Tomorrow 11:00
  if (diff < 48 && (isTaiwanLocale() ? diff >= 0 : diff > 0)) {
    const taiwanTwelveHour = isTaiwanLocale() && /h/.test(timeFormat)
    if (taiwanTwelveHour) {
      const formats = calendarFormats('A hh:mm')
      const period = dueDate.format('A')
      const todayLabel = i18n.t('calendar.today', { ns: 'common' })
      const tomorrowLabel = i18n.t('calendar.tomorrow', { ns: 'common' })
      const today =
        dueDate.hours() >= 18 ? tc('dueChip.tonight') : `${todayLabel}${period}`
      const tomorrow =
        dueDate.hours() >= 18
          ? tc('dueChip.tomorrowNight')
          : `${tomorrowLabel}${period}`
      formats.sameDay = `[${today}] hh:mm`
      formats.nextDay = `[${tomorrow}] hh:mm`
      return dueDate.calendar(now, formats)
    }
    return dueDate.calendar(now, calendarFormats(timeFormat))
  }
  return dueDate.fromNow()
}

/**
 * A due date spelled out for a detail screen: "Tomorrow, 2:00 PM", "Monday",
 * "Wed, Dec 16". Unlike the chip text it always names the day, and it leaves
 * out the time for tasks that are only due "sometime that day" (23:59:59).
 */
export const formatDueDate = (date, timeFormat = 'h:mm A') => {
  if (!date) return null
  const due = localizedMoment(date)
  const now = localizedMoment()
  const isDateOnly = due.format('HH:mm:ss') === '23:59:59'
  const literal = key => `[${i18n.t(key, { ns: 'common' }).replace(/]/g, '')}]`
  const absolute = isTaiwanLocale()
    ? due.isSame(now, 'year')
      ? 'M月D日 ddd'
      : 'YYYY年M月D日 ddd'
    : due.isSame(now, 'year')
      ? 'ddd, MMM D'
      : 'ddd, MMM D, YYYY'
  const day = due.calendar(now, {
    sameDay: literal('calendar.today'),
    nextDay: literal('calendar.tomorrow'),
    nextWeek: 'dddd',
    lastDay: literal('calendar.yesterday'),
    lastWeek: absolute,
    sameElse: absolute,
  })
  if (isDateOnly) return day
  const taiwanTwelveHour = isTaiwanLocale() && /h/.test(timeFormat)
  return isTaiwanLocale()
    ? `${day} ${due.format(taiwanTwelveHour ? 'A hh:mm' : timeFormat)}`
    : `${day}, ${due.format(timeFormat)}`
}

/**
 * Get the color to use for a chore's due date chip
 * @param {string|null} nextDueDate - The next due date of the chore
 * @param {Object} chore - The chore object (needed for nextDueDate null check)
 * @returns {string} The color name for the chip
 */
export const getDueDateChipColor = (nextDueDate, chore) => {
  if (chore?.nextDueDate === null || nextDueDate === null) return 'neutral'

  const diff = moment(nextDueDate).diff(moment(), 'hours')

  if (diff < 48 && diff > 0) {
    return 'warning'
  }
  if (diff < 0) {
    return 'danger'
  }

  return 'neutral'
}

export const getRecurrentChipText = chore => {
  const metadata =
    typeof chore.frequencyMetadata === 'string'
      ? JSON.parse(chore.frequencyMetadata)
      : chore.frequencyMetadata

  const shortWeekday = day =>
    localizedMoment().day(weekdayIndex(day)).format('ddd')
  const shortMonth = month =>
    localizedMoment()
      .month(monthIndex(month))
      .format(isTaiwanLocale() ? 'M月' : 'MMM')
  const ordinal = n => localizedMoment().localeData().ordinal(n)
  const separator = isTaiwanLocale()
    ? tc('recurrence.listSeparator', { defaultValue: '、' })
    : ', '

  switch (chore.frequencyType) {
    case 'once':
    case 'no_repeat':
    case 'always':
    case 'trigger':
    case 'daily':
    case 'adaptive':
    case 'weekly':
    case 'monthly':
    case 'yearly':
      return tc(
        `repeatChip.${chore.frequencyType === 'no_repeat' ? 'once' : chore.frequencyType}`,
      )
    case 'days_of_the_week': {
      const normalized = (metadata?.days ?? [])
        .map(d =>
          /^\d+$/.test(String(d))
            ? SUNDAY_FIRST_DAYS[Number(d)]
            : String(d).toLowerCase(),
        )
        .filter(Boolean)
      const days = sortWeekdays(normalized)
      if (days.length > 4) {
        const skipped = DAYS.filter(day => !days.includes(day))
        if (skipped.length === 0) return tc('repeatChip.daily')
        return tc('repeatChip.dailyExcept', {
          days: skipped.map(shortWeekday).join(separator),
        })
      }
      return days.map(shortWeekday).join(separator)
    }
    case 'day_of_the_month': {
      const day = ordinal(chore.frequency)
      const months = (metadata?.months || MONTHS)
        .filter(m => monthIndex(m) >= 0)
        .sort((a, b) => monthIndex(a) - monthIndex(b))
      if (months.length > 6) {
        const skipped = MONTHS.filter(
          m => !months.some(selected => monthIndex(selected) === monthIndex(m)),
        )
        if (skipped.length === 0) return tc('repeatChip.monthlyOn', { day })
        return tc('repeatChip.monthlyOnExcept', {
          day,
          months: skipped.map(shortMonth).join(separator),
        })
      }
      return tc('repeatChip.dayOfMonths', {
        day,
        months: months.map(shortMonth).join(separator),
      })
    }
    case 'interval': {
      const unit = metadata?.unit ?? 'days'
      // A count of one gets its own wording ("Every week"). It can't be the
      // _one plural form, because some languages (Russian: 21, 31, …) use
      // that form for other counts too.
      if (chore.frequency === 1)
        return tc(`repeatChip.everyUnit.${unit}`, {
          defaultValue: `1 ${unit}`,
        })
      return tc(`repeatChip.every.${unit}`, {
        count: chore.frequency,
        defaultValue: `${chore.frequency} ${unit}`,
      })
    }
    default:
      return chore.frequencyType
  }
}

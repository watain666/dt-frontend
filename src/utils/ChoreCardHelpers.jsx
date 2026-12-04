import moment from 'moment'

import i18n from '../i18n/config'
import { localizeDatePattern } from '../i18n/formatters'
import { getLocale } from '../i18n/translate'

const t = (key, options) => i18n.t(key, { ns: 'chores', ...options })
const localizedMoment = date => moment(date).locale(getLocale())
const allMonths = [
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
  if (chore?.nextDueDate === null || nextDueDate === null) return 'No Due Date'

  const dueDate = localizedMoment(nextDueDate)
  const diff = localizedMoment(nextDueDate).diff(localizedMoment(), 'hours')

  const calendarFormat = {
    sameDay: `[Today] ${timeFormat}`,
    nextDay: `[Tomorrow] ${timeFormat}`,
    nextWeek: `dddd ${timeFormat}`,
    lastDay: `[Yesterday] ${timeFormat}`,
    lastWeek: `dddd ${timeFormat}`,
    sameElse: `MMM D ${timeFormat}`,
  }

  // if time is 23:59:59, treat as end-of-day (date only, no specific time)
  if (
    dueDate.hours() === 23 &&
    dueDate.minutes() === 59 &&
    dueDate.seconds() === 59
  ) {
    if (diff < 0) {
      // For overdue dates, show calendar format for recent dates (Today/Yesterday);
      // beyond that, use a calendar-day count ("2 days") instead of a weekday name,
      // since a weekday alone doesn't convey how overdue the chore is
      const absDiff = Math.abs(diff)
      if (absDiff <= 24) {
        return localizedMoment(nextDueDate)
          .calendar(null, calendarFormat)
          .split(' ')[0]
      }
      if (absDiff <= 48) {
        const daysAgo = localizedMoment()
          .startOf('day')
          .diff(dueDate.clone().startOf('day'), 'days')
        return `${daysAgo} day${daysAgo === 1 ? '' : 's'}`
      }
      return dueDate.fromNow()
    }
    // if due in next 48 hours, show calendar format without time (e.g., "Tomorrow")
    if (diff < 48 && diff > 0) {
      return localizedMoment(nextDueDate)
        .calendar(null, calendarFormat)
        .split(' ')[0]
    }
    // if due date is after 48 hours, show it in format: Due in 3 days
    return dueDate.fromNow()
  }

  // if due in next 48 hours, we should show it in this format: Tomorrow 11:00
  if (diff < 48 && diff > 0) {
    return localizedMoment(nextDueDate).calendar(null, calendarFormat)
  }
  return localizedMoment(nextDueDate).fromNow()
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
  const simpleTypes = [
    'once',
    'no_repeat',
    'trigger',
    'daily',
    'adaptive',
    'weekly',
    'monthly',
    'yearly',
  ]
  if (simpleTypes.includes(chore.frequencyType))
    return t(`recurrence.${chore.frequencyType}`)
  const metadata =
    typeof chore.frequencyMetadata === 'string'
      ? JSON.parse(chore.frequencyMetadata)
      : chore.frequencyMetadata
  const separator = t('recurrence.listSeparator')
  if (chore.frequencyType === 'days_of_the_week') {
    const weekdays = [
      'sunday',
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
    ]
    const days = (metadata?.days || [])
      .map(day =>
        /^\d+$/.test(String(day))
          ? Number(day)
          : weekdays.indexOf(String(day).toLowerCase()),
      )
      .filter(day => day >= 0 && day <= 6)
    if (days.length > 4) {
      const excluded = [0, 1, 2, 3, 4, 5, 6].filter(day => !days.includes(day))
      if (excluded.length === 0) return t('recurrence.daily')
      return t('recurrence.dailyExcept', {
        days: excluded
          .map(day => localizedMoment().day(day).format('ddd'))
          .join(separator),
      })
    }
    return days
      .map(day => localizedMoment().day(day).format('ddd'))
      .join(separator)
  }
  if (chore.frequencyType === 'day_of_the_month') {
    const months = (metadata?.months || allMonths).map(month =>
      String(month).toLowerCase(),
    )
    const monthLabel = name => {
      const index = allMonths.indexOf(name)
      return index < 0
        ? name
        : localizedMoment().month(index).format(localizeDatePattern('MMM'))
    }
    const day = localizedMoment('2024-01-01').date(chore.frequency).format('Do')
    if (months.length > 6) {
      const schedule = t('recurrence.monthlyDay', {
        day,
      })
      const excluded = allMonths.filter(month => !months.includes(month))
      return excluded.length === 0
        ? schedule
        : t('recurrence.exceptMonths', {
            schedule,
            months: excluded.map(monthLabel).join(separator),
          })
    }
    return t('recurrence.dayOfMonths', {
      day,
      months: [...months]
        .sort((a, b) => allMonths.indexOf(a) - allMonths.indexOf(b))
        .map(monthLabel)
        .join(separator),
    })
  }
  if (chore.frequencyType === 'interval') {
    return t('recurrence.interval', {
      count: chore.frequency,
      unit: t(`recurrence.units.${metadata.unit}`, {
        defaultValue: metadata.unit,
      }),
    })
  }
  return chore.frequencyType
}

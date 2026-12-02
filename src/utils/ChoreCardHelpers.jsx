import { localizeDatePattern } from '../i18n/formatters'
import moment from 'moment'
import i18n from '../i18n/config'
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
const t = (key, options) =>
  i18n.t(key, {
    ns: 'chores',
    ...options,
  })
const localizedMoment = date =>
  moment(date).locale(i18n.resolvedLanguage || i18n.language || 'en')
export const getDueDateChipText = (
  nextDueDate,
  chore,
  timeFormat = 'h:mm A',
) => {
  if (chore?.nextDueDate === null || nextDueDate === null)
    return t('due.noDate')
  const dueDate = localizedMoment(nextDueDate)
  const diff = dueDate.diff(moment(), 'hours')
  const calendarFormat = {
    sameDay: `[${i18n.t('calendar.today')}]`,
    nextDay: `[${i18n.t('calendar.tomorrow')}]`,
    nextWeek: 'dddd',
    lastDay: `[${i18n.t('calendar.yesterday')}]`,
    lastWeek: `[${i18n.t('calendar.last')}] dddd`,
    sameElse: i18n.resolvedLanguage === 'zh-TW' ? 'M月D日' : 'MMM D',
  }

  // End-of-day deadlines show a date without a clock time.
  if (
    dueDate.hours() === 23 &&
    dueDate.minutes() === 59 &&
    dueDate.seconds() === 59
  ) {
    if (diff < 0) {
      const time =
        Math.abs(diff) <= 48
          ? dueDate.calendar(null, calendarFormat)
          : dueDate.fromNow()
      return t('due.overdue', {
        time,
      })
    }
    if (diff < 48 && diff > 0) return dueDate.calendar(null, calendarFormat)
    return t('due.due', {
      time: dueDate.fromNow(),
    })
  }
  if (diff < 48 && diff > 0) {
    const withTime = Object.fromEntries(
      Object.entries(calendarFormat).map(([key, format]) => [
        key,
        `${format} ${timeFormat}`,
      ]),
    )
    return dueDate.calendar(null, withTime)
  }
  return t('due.due', {
    time: dueDate.fromNow(),
  })
}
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

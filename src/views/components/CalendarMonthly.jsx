import Calendar from 'react-calendar'

import { useLocalization } from '../../contexts/LocalizationContext'
import { getLocale } from '../../i18n/translate'
import { getPriorityColor } from '../../utils/Colors'
import styles from './Calendar.module.css'
const CalendarMonthly = ({ chores, onDateChange }) => {
  const { firstDayOfWeek, language } = useLocalization()
  const calendarType =
    firstDayOfWeek === 1
      ? 'iso8601'
      : firstDayOfWeek === 6
        ? 'islamic'
        : 'gregory'
  const tileContent = ({ date, view }) => {
    if (view === 'month') {
      const dayChores = chores.filter(chore => {
        const choreDate = new Date(chore.nextDueDate).toLocaleDateString(
          getLocale(),
        )
        const tileDate = date.toLocaleDateString(getLocale())
        return choreDate === tileDate
      })
      if (dayChores.length === 0) {
        return (
          <div className={styles.dotContainer}>
            <span className={styles.dotEmpty}></span>
          </div>
        )
      }
      if (dayChores.length > 3) {
        return (
          <div className={styles.dotContainer}>
            <span
              className={styles.dotWithLine}
              style={{
                backgroundColor: getPriorityColor(dayChores[0].priority),
              }}
            ></span>
          </div>
        )
      }
      return (
        <div className={styles.dotContainer}>
          {dayChores.map((chore, index) => {
            return (
              <span
                key={index}
                className={styles.dot}
                style={{
                  backgroundColor: getPriorityColor(chore.priority),
                }}
              ></span>
            )
          })}
        </div>
      )
    }
    return null
  }
  return (
    <div className={styles.reactCalendar}>
      <Calendar
        locale={language}
        formatDay={(_, date) => String(date.getDate())}
        tileContent={tileContent}
        calendarType={calendarType}
        onChange={d => {
          onDateChange(new Date(d))
        }}
        // format the days from MON, TUE, WED, THU, FRI, SAT, SUN to first three letters:
        formatShortWeekday={(locale, date) =>
          new Intl.DateTimeFormat(locale, {
            weekday: 'narrow',
          }).format(date)
        }
        formatMonth={(locale, date) =>
          new Intl.DateTimeFormat(locale, {
            month: 'short',
          }).format(date)
        }
      />
    </div>
  )
}
export default CalendarMonthly

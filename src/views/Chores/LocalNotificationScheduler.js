import moment from 'moment'
import { getLocale } from '../../i18n/translate'
import { translate } from '../../i18n/translate'
import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { Preferences } from '@capacitor/preferences'
import murmurhash from 'murmurhash'
const MAX_LOCAL_NOTIFICATIONS = 64
const getNotificationPreferences = async () => {
  const ret = await Preferences.get({
    key: 'notificationPreferences',
  })
  return JSON.parse(ret.value)
}
const canScheduleNotification = async () => {
  if (Capacitor.isNativePlatform() === false) {
    return false
  }
  const notificationPreferences = await getNotificationPreferences()
  console.log('Notification preferences:', notificationPreferences)
  if (notificationPreferences['granted'] === false) {
    return false
  }
  return true
}
const getIdFromTemplate = (choreId, template) => {
  const hash = murmurhash.v3(`${choreId}-${template.value}-${template.unit}`)
  // Use Math.abs() with modulo to ensure positive ID within Java int range
  // This guarantees the ID is always positive and within 1 to 2^31-1
  return Math.abs(hash) % 2147483647
}
const getTimeFromTemplate = (template, relativeTime) => {
  let time = relativeTime
  switch (template.unit) {
    case 'm':
      time = new Date(relativeTime.getTime() + template.value * 60 * 1000)
      break
    case 'h':
      time = new Date(relativeTime.getTime() + template.value * 60 * 60 * 1000)
      break
    case 'd':
      time = new Date(
        relativeTime.getTime() + template.value * 24 * 60 * 60 * 1000,
      )
      break
    default:
      time = relativeTime
  }
  return time
}
const scheduleNotificationFromTemplate = (
  chore,
  userProfile,
  allPerformers,
  notifications,
) => {
  for (const template of chore.notificationMetadata?.templates || []) {
    // convert the template to time:
    const dueDate = new Date(chore.nextDueDate)
    const now = new Date()
    const time = getTimeFromTemplate(template, dueDate)
    const notificationId = getIdFromTemplate(chore.id, template)
    const { title, body } = getNotificationText(chore.name, template)
    if (time > now) {
      notifications.push({
        title,
        body: translate('formatting.notificationAt', {
          body,
          time: time.toLocaleTimeString(getLocale()),
        }),
        id: notificationId,
        allowWhileIdle: true,
        schedule: {
          at: time,
        },
        extra: {
          choreId: chore.id,
        },
      })
    }
  }
}
const getNotificationText = (choreName, template = {}) => {
  // Determine notification type based on template value
  const getNotificationType = () => {
    if (!template || template.value === undefined) {
      return 'due'
    }
    if (template.value < 0) {
      return 'reminder'
    } else if (template.value === 0) {
      return 'due'
    } else {
      return 'overdue'
    }
  }
  const notificationType = getNotificationType()

  // Truncate chore name if too long for better readability
  const maxChoreNameLength = 25
  const truncatedName =
    choreName.length > maxChoreNameLength
      ? `${choreName.substring(0, maxChoreNameLength)}...`
      : choreName

  // Generate time-based descriptive text
  const getTimeDescription = () => {
    if (!template?.value || !template.unit) return translate('formatting.soon')
    const { value, unit } = template
    return value < 0
      ? moment().add(-value, unit).locale(getLocale()).fromNow()
      : moment.duration(Math.abs(value), unit).locale(getLocale()).humanize()
  }
  const messages = {
    reminder: {
      title: `📋 ${truncatedName}`,
      body: translate('reminderDue', {
        value1: getTimeDescription(),
      }),
    },
    due: {
      title: `🔔 ${truncatedName}`,
      body: translate('dueNowTimeToGetStarted'),
    },
    overdue: {
      title: `❗ ${truncatedName}`,
      body: translate('overdueCompleteWhenYouCan', {
        value1: getTimeDescription(),
      }),
    },
  }

  // Fallback to due if type not found
  const messageTemplate = messages[notificationType] || messages.due
  return {
    title: messageTemplate.title,
    body: messageTemplate.body,
  }
}
const cancelPendingNotifications = async () => {
  try {
    const pending = await LocalNotifications.getPending()
    if (pending.notifications.length > 0) {
      await LocalNotifications.cancel({
        notifications: pending.notifications,
      })
      console.log('Cancelled pending notifications:', pending.notifications)
    } else {
      console.log('No pending notifications to cancel.')
    }
  } catch (error) {
    console.error('Error cancelling pending notifications:', error)
  }
}
const scheduleChoreNotification = async (
  chores,
  userProfile,
  allPerformers,
) => {
  await cancelPendingNotifications()
  const notifications = []
  for (let i = 0; i < chores.length; i++) {
    const chore = chores[i]
    try {
      if (
        chore.notification === false ||
        chore.nextDueDate === null ||
        chore.isActive === false
      ) {
        continue
      }
      scheduleNotificationFromTemplate(
        chore,
        userProfile,
        allPerformers,
        notifications,
      )
    } catch (error) {
      console.error(
        'Error parsing notification metadata for chore:',
        chore.id,
        error,
      )
      continue
    }
  }
  // sort from soonest to latest:
  notifications.sort((a, b) => a.schedule.at - b.schedule.at)

  // cap it for 64 notifications for Android:
  if (notifications.length > MAX_LOCAL_NOTIFICATIONS) {
    notifications.splice(MAX_LOCAL_NOTIFICATIONS)
  }
  LocalNotifications.schedule({
    notifications,
  })
  return notifications
}
export { canScheduleNotification, scheduleChoreNotification }

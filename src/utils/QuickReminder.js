// Calendar presets use local dates so tomorrow stays at the same local hour.
export const getQuickReminderPresets = (now = new Date()) => {
  const evening = new Date(now)
  evening.setHours(19, 0, 0, 0)
  const isTonight = evening > now
  if (!isTonight) evening.setDate(evening.getDate() + 1)
  const morning = new Date(now)
  morning.setDate(morning.getDate() + 1)
  morning.setHours(9, 0, 0, 0)
  return [
    { key: 'inFiveMinutes', date: new Date(now.getTime() + 5 * 60_000) },
    { key: 'inThirtyMinutes', date: new Date(now.getTime() + 30 * 60_000) },
    { key: isTonight ? 'tonight' : 'tomorrowEvening', date: evening },
    { key: 'tomorrowMorning', date: morning },
  ]
}

export const getQuickReminderSettings = (dueDate, metadata) => {
  const notification = Boolean(dueDate && metadata?.templates?.length)
  return {
    notification,
    notificationMetadata: notification ? metadata : {},
  }
}

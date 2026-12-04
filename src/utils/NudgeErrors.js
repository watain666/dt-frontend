const errorKeys = {
  'Task has no configured Telegram recipients': 'telegramNudge.noTargets',
  'Telegram notifier not available': 'telegramNudge.unavailable',
  'Telegram delivery failed': 'telegramNudge.deliveryFailed',
  'Cannot nudge yourself or no valid targets found': 'nudgeErrors.self',
  'Chore has no assignees': 'nudgeErrors.noAssignees',
  'Chore has no current assignee': 'nudgeErrors.noCurrentAssignee',
  'Chore not found': 'nudgeErrors.notFound',
}

export const getNudgeErrorKey = error =>
  typeof error === 'string' &&
  Object.prototype.hasOwnProperty.call(errorKeys, error)
    ? errorKeys[error]
    : 'failedToSendNudge'

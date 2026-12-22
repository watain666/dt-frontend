import { translate } from '../i18n/translate'
export const DEFAULT_SIDEPANEL_CONFIG = [
  {
    id: 'welcome',
    // legacy name, now represents User Switcher
    get name() {
      return translate('userSwitcher')
    },
    get description() {
      return translate('allowsAdminsManagersToViewTasksAsDifferentUsers')
    },
    iconName: 'SupervisorAccount',
    enabled: true,
    order: 0,
  },
  {
    id: 'smartInsights',
    get name() {
      return translate('smartInsights')
    },
    get description() {
      return translate('quickActionsBasedOnYourTasks')
    },
    iconName: 'TrendingUp',
    enabled: false,
    order: 1,
  },
  {
    id: 'assignees',
    get name() {
      return translate('tasksByAssignee')
    },
    get description() {
      return translate('groupsTasksByWhoTheyAreAssignedTo')
    },
    iconName: 'Person',
    enabled: true,
    order: 2,
  },
  {
    id: 'calendar',
    get name() {
      return translate('calendarView')
    },
    get description() {
      return translate('showsTasksInACalendarFormat')
    },
    iconName: 'CalendarMonth',
    enabled: true,
    order: 3,
  },
  {
    id: 'activities',
    get name() {
      return translate('recentActivities')
    },
    get description() {
      return translate('showsRecentTaskCompletionsAndActivities')
    },
    iconName: 'History',
    enabled: true,
    order: 4,
  },
]
export const getSidepanelConfig = () => {
  const saved = localStorage.getItem('sidepanelConfig')
  let savedConfig = []
  if (saved) {
    try {
      savedConfig = JSON.parse(saved)
    } catch (error) {
      console.error('Error parsing sidepanel config:', error)
      return DEFAULT_SIDEPANEL_CONFIG
    }
  }

  // Merge saved config with default config
  // This ensures new items in DEFAULT_SIDEPANEL_CONFIG are added to existing configs
  const mergedConfig = DEFAULT_SIDEPANEL_CONFIG.map(defaultItem => {
    const savedItem = savedConfig.find(item => item.id === defaultItem.id)
    return savedItem || defaultItem
  })

  // Add any saved items that are no longer in default (for backwards compatibility)
  const newSavedItems = savedConfig.filter(
    savedItem =>
      savedItem.id !== 'weeklyGoals' &&
      !DEFAULT_SIDEPANEL_CONFIG.find(item => item.id === savedItem.id),
  )
  return [...mergedConfig, ...newSavedItems]
}
export const saveSidepanelConfig = config => {
  localStorage.setItem('sidepanelConfig', JSON.stringify(config))
  window.dispatchEvent(new Event('sidepanelConfigChanged'))
}
export const resetSidepanelConfig = () => {
  saveSidepanelConfig(DEFAULT_SIDEPANEL_CONFIG)
  return DEFAULT_SIDEPANEL_CONFIG
}

export const getSidepanelHidden = () => {
  return localStorage.getItem('sidepanelHidden') === 'true'
}

export const saveSidepanelHidden = hidden => {
  localStorage.setItem('sidepanelHidden', hidden ? 'true' : 'false')
  window.dispatchEvent(new Event('sidepanelConfigChanged'))
}

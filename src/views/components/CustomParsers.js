// Compatibility entry point. Shared parsing lives outside the view layer.
export {
  parseAssignees,
  parseDueDate,
  parseLabels,
  parsePoints,
  parsePriority,
} from '../../utils/TaskParsers.js'

import { formatOccurrence, formatWeekday } from '../../i18n/formatters'
import { getLocale } from '../../i18n/translate'
import { getRecurrentChipText } from '../../utils/ChoreCardHelpers.jsx'
import { parseRepeatV2 as parseRepeatCore } from '../../utils/TaskParsers.js'
export const parseRepeatV2 = (...args) => {
  const parsed = parseRepeatCore(...args)
  if (!parsed.result || getLocale() !== 'zh-TW') return parsed
  const metadata = parsed.result.frequencyMetadata
  const name = metadata?.occurrences?.length
    ? `每月${metadata.occurrences.map(n => formatOccurrence(n, 'weekdayOccurrence')).join('、')}個${metadata.days.map(day => formatWeekday(day)).join('、')}`
    : getRecurrentChipText(parsed.result)
  return { ...parsed, name }
}

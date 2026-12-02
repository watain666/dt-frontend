import { translate } from '../i18n/translate'
export const TIME_UNITS = [
  {
    get label() {
      return translate('mins')
    },
    value: 'm',
    seconds: 60,
  },
  {
    get label() {
      return translate('hours')
    },
    value: 'h',
    seconds: 3600,
  },
  {
    get label() {
      return translate('days')
    },
    value: 'd',
    seconds: 86400,
  },
]
export function secondsToValueAndUnit(totalSeconds) {
  if (totalSeconds % 86400 === 0)
    return {
      value: totalSeconds / 86400,
      unit: 'd',
    }
  if (totalSeconds % 3600 === 0)
    return {
      value: totalSeconds / 3600,
      unit: 'h',
    }
  return {
    value: Math.round(totalSeconds / 60),
    unit: 'm',
  }
}
export function valueAndUnitToSeconds(value, unit) {
  const unitInfo = TIME_UNITS.find(u => u.value === unit)
  return value * (unitInfo?.seconds ?? 1)
}

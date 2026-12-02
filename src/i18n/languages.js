export const AVAILABLE_LANGUAGES = [
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'pt', name: 'Portuguese (Brazil)', nativeName: 'Português (Brasil)' },
  {
    code: 'zh-TW',
    name: 'Traditional Chinese (Taiwan)',
    nativeName: '繁體中文（台灣）',
  },
]

// Keep existing resource languages available, including those not in the menu.
export const SUPPORTED_LANGUAGES = [
  ...AVAILABLE_LANGUAGES.map(language => language.code),
  'ar',
  'zh-CN',
]

export const normalizeLanguage = language => {
  if (typeof language !== 'string') return 'en'
  const code = language.replaceAll('_', '-').toLowerCase()
  if (/^zh-(?:hant(?:-|$)|tw$|hk$|mo$)/.test(code)) return 'zh-TW'
  if (/^zh-(?:hans(?:-|$)|cn$|sg$)/.test(code)) return 'zh-CN'
  const base = code.split('-')[0]
  return SUPPORTED_LANGUAGES.includes(base) ? base : code
}

export const getSavedLanguage = () => {
  try {
    const language = JSON.parse(window.localStorage.getItem('language'))
    const normalized = normalizeLanguage(language)
    return typeof language === 'string' &&
      SUPPORTED_LANGUAGES.includes(normalized)
      ? normalized
      : undefined
  } catch {
    return undefined
  }
}

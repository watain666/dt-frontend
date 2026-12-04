export const AVAILABLE_LANGUAGES = [
  { code: 'ar', name: 'Arabic', nativeName: 'العربية' },
  { code: 'cs', name: 'Czech', nativeName: 'Čeština' },
  { code: 'de', name: 'German', nativeName: 'Deutsch' },
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'es', name: 'Spanish', nativeName: 'Español' },
  { code: 'es-ES', name: 'Spanish (Spain)', nativeName: 'Español (España)' },
  { code: 'fr', name: 'French', nativeName: 'Français' },
  { code: 'he', name: 'Hebrew', nativeName: 'עברית' },
  { code: 'it', name: 'Italian', nativeName: 'Italiano' },
  { code: 'nl', name: 'Dutch', nativeName: 'Nederlands' },
  { code: 'ja', name: 'Japanese', nativeName: '日本語' },
  { code: 'pl', name: 'Polish', nativeName: 'Polski' },
  { code: 'pt', name: 'Portuguese (Brazil)', nativeName: 'Português (Brasil)' },
  { code: 'ro', name: 'Romanian', nativeName: 'Română' },
  { code: 'ru', name: 'Russian', nativeName: 'Русский' },
  { code: 'zh-CN', name: 'Chinese (Simplified)', nativeName: '简体中文' },
  {
    code: 'zh-TW',
    name: 'Traditional Chinese (Taiwan)',
    nativeName: '繁體中文（台灣）',
  },
]

export const SUPPORTED_LANGUAGES = AVAILABLE_LANGUAGES.map(
  language => language.code,
)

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

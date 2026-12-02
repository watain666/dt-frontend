import { useTranslation } from 'react-i18next'

// Subscribe components and memoized display data to the active UI language.
export const useLocale = () => {
  const { i18n } = useTranslation('app')
  return i18n.resolvedLanguage || i18n.language || 'en'
}

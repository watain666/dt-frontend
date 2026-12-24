const GOOGLE_CLIENT_ID_SUFFIX = '.apps.googleusercontent.com'

export const hasConfiguredGoogleClientId = clientId => {
  const normalized = typeof clientId === 'string' ? clientId.trim() : ''
  return (
    normalized.length > GOOGLE_CLIENT_ID_SUFFIX.length &&
    normalized.endsWith(GOOGLE_CLIENT_ID_SUFFIX) &&
    !normalized.startsWith('YOUR_')
  )
}

export const getSocialProviderSupport = ({
  googleClientId,
  isSelfHosted,
} = {}) => {
  const showApple = !isSelfHosted
  const showGoogle =
    !isSelfHosted || hasConfiguredGoogleClientId(googleClientId)
  return {
    apple: showApple,
    google: showGoogle,
    hasAny: showApple || showGoogle,
  }
}

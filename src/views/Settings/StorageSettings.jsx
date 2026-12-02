import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
import { Capacitor } from '@capacitor/core'
import { Button, Card, Chip, LinearProgress, Typography } from '@mui/joy'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useUserProfile } from '../../queries/UserQueries'
import { GetStorageUsage } from '../../utils/Fetcher'
import { isPlusAccount } from '../../utils/Helpers'
import ConfirmationModal from '../Modals/Inputs/ConfirmationModal'
import SettingsLayout from './SettingsLayout'
const StorageSettings = () => {
  useTranslation('app')
  const Navigate = useNavigate()
  const { data: userProfile } = useUserProfile()
  const [usage, setUsage] = useState({
    used: 0,
    total: 0,
  })
  const [loading, setLoading] = useState(true)
  const [confirmModalConfig, setConfirmModalConfig] = useState({})
  const showConfirmation = (
    message,
    title,
    onConfirm,
    confirmText = translate('confirm'),
    cancelText = translate('cancel'),
    color = 'primary',
  ) => {
    setConfirmModalConfig({
      isOpen: true,
      message,
      title,
      confirmText,
      cancelText,
      color,
      onClose: isConfirmed => {
        if (isConfirmed) {
          onConfirm()
        }
        setConfirmModalConfig({})
      },
    })
  }
  useEffect(() => {
    if (isPlusAccount(userProfile)) {
      GetStorageUsage().then(resp => {
        resp.json().then(data => {
          setUsage(data.res)
          setLoading(false)
        })
      })
    }
  }, [userProfile])
  const percent =
    usage.total > 0 ? Math.round((usage.used / usage.total) * 100) : 0
  const usedMB = (usage.used / (1024 * 1024)).toFixed(2)
  const totalMB = (usage.total / (1024 * 1024)).toFixed(2)
  return (
    <SettingsLayout title={translate('storageSettings')}>
      <div className='grid gap-4 py-4' id='storage'>
        <Card
          className='p-4'
          sx={{
            maxWidth: 500,
            mb: 2,
          }}
        >
          <Typography
            level='title-md'
            sx={{
              mb: 1,
            }}
          >
            {translate('serverStorageUsage')}
            {!isPlusAccount(userProfile) && (
              <Chip
                variant='soft'
                color='warning'
                sx={{
                  ml: 1,
                }}
              >
                {translate('plusFeature')}
              </Chip>
            )}
          </Typography>
          <Typography
            level='body-sm'
            sx={{
              mb: 1,
            }}
          >
            {translate('thisIsTheStorageUsedByYourAccountOn')}
          </Typography>
          {!isPlusAccount(userProfile) ? (
            <>
              <LinearProgress
                determinate
                value={0}
                sx={{
                  mb: 1,
                  opacity: 0.4,
                  '& .MuiLinearProgress-bar': {
                    backgroundColor: 'var(--joy-palette-neutral-400)',
                  },
                }}
              />
              <Typography
                level='body-xs'
                sx={{
                  opacity: 0.6,
                  mb: 1,
                }}
              >
                {translate('mbUsedMBTotal')}
              </Typography>
              <Typography level='body-sm' color='warning'>
                {translate('serverStorageIsNotAvailableInTheBasicPlan')}
              </Typography>
            </>
          ) : loading ? (
            <>
              <LinearProgress
                sx={{
                  mb: 1,
                }}
              />
              <Typography level='body-xs'>{translate('loading')}</Typography>
            </>
          ) : (
            <>
              <LinearProgress
                determinate
                value={percent}
                sx={{
                  mb: 1,
                }}
              />
              <Typography level='body-xs'>
                {usedMB} {translate('mbUsed')} {totalMB} {translate('mbTotal')}
                {percent}%)
              </Typography>
            </>
          )}
        </Card>

        <Card
          className='p-4'
          sx={{
            maxWidth: 500,
            mb: 2,
          }}
        >
          <Typography
            level='title-md'
            sx={{
              mb: 1,
            }}
          >
            {Capacitor.isNativePlatform()
              ? translate('app_fc4a69')
              : translate('browser')}{' '}
            {translate('localStorageCache')}
          </Typography>
          <Typography
            level='body-sm'
            sx={{
              mb: 1,
            }}
          >
            {translate('thisIsDataStoredLocallyInYourBrowserFor')}
          </Typography>
          <Button
            variant='soft'
            color='danger'
            onClick={() => {
              showConfirmation(
                translate('areYouSureYouWantToClearYourLocal'),
                translate('clearAllLocalStorage'),
                () => {
                  localStorage.clear()
                  Navigate('/login')
                },
                translate('clearAll_3a88a6'),
                translate('cancel'),
                'danger',
              )
            }}
          >
            {translate('clearAllLocalStorageAndCache')}
          </Button>
        </Card>

        {Capacitor.isNativePlatform() && (
          <Card
            className='p-4'
            sx={{
              maxWidth: 500,
              mb: 2,
            }}
          >
            <Typography
              level='title-md'
              sx={{
                mb: 1,
              }}
            >
              {translate('appPreferences')}
              <Chip
                variant='soft'
                color='info'
                sx={{
                  ml: 1,
                }}
              >
                {translate('deviceOnly')}
              </Chip>
            </Typography>
            <Typography
              level='body-sm'
              sx={{
                mb: 1,
              }}
            >
              {translate('theseArePreferencesAndSettingsStoredLocallyOnYour')}
            </Typography>
            <Button
              variant='soft'
              color='danger'
              onClick={() => {
                showConfirmation(
                  translate('areYouSureYouWantToClearAllApp'),
                  translate('clearAppPreferences'),
                  async () => {
                    try {
                      const { Preferences } = await import(
                        '@capacitor/preferences'
                      )
                      await Preferences.clear()
                      Navigate('/login')
                    } catch (e) {
                      // Optionally show error feedback
                    }
                  },
                  translate('clearPreferences'),
                  translate('cancel'),
                  'danger',
                )
              }}
            >
              {translate('clearAppPreferences')}
            </Button>
          </Card>
        )}

        {/* Modals */}
        {confirmModalConfig?.isOpen && (
          <ConfirmationModal config={confirmModalConfig} />
        )}
      </div>
    </SettingsLayout>
  )
}
export default StorageSettings

import { useTranslation } from 'react-i18next'
import { translate } from '../i18n/translate'
import { Sync, SyncDisabled } from '@mui/icons-material'
import {
  Box,
  Card,
  Chip,
  FormControl,
  FormHelperText,
  FormLabel,
  Switch,
  Typography,
} from '@mui/joy'
import { useSSEContext } from '../hooks/useSSEContext'
import { useUserProfile } from '../queries/UserQueries'
import { isPlusAccount } from '../utils/Helpers'
import SSEConnectionStatus from './SSEConnectionStatus'
const SSESettings = () => {
  useTranslation('app')
  const { data: userProfile } = useUserProfile()
  const {
    isConnected,
    isConnecting,
    error,
    getConnectionStatus,
    toggleSSEEnabled,
    isSSEEnabled,
  } = useSSEContext()
  const handleToggle = () => {
    console.log('=== TOGGLE CLICKED ===')
    if (!isPlusAccount(userProfile)) {
      console.log('Not a Plus account, returning early')
      return // Don't allow toggle for non-Plus users
    }
    const currentlyEnabled = isSSEEnabled()
    console.log('SSE Settings - Toggle clicked:', {
      currentlyEnabled,
      newState: !currentlyEnabled,
      userProfile,
      isPlusAccount: isPlusAccount(userProfile),
    })
    toggleSSEEnabled(!currentlyEnabled)
  }
  const getStatusDescription = () => {
    if (!isPlusAccount(userProfile)) {
      return translate('realTimeUpdatesSSEAreNotAvailableInThe')
    }
    if (!isSSEEnabled()) {
      return translate('realTimeUpdatesSSEAreDisabledEnableToSee')
    }
    if (isConnected) {
      return translate('realTimeUpdatesSSEAreWorkingYouLlSee')
    }
    if (isConnecting) {
      return translate('connectingToRealTimeUpdatesSSE')
    }
    if (error) {
      return translate('realTimeUpdatesSSEAreEnabledButNotWorking', {
        value1: error,
      })
    }
    return translate('realTimeUpdatesSSEAreEnabledButNotCurrently')
  }
  return (
    <Card
      sx={{
        mt: 2,
        p: 3,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          mb: 2,
        }}
      >
        {isSSEEnabled() && isPlusAccount(userProfile) ? (
          <Sync color={isConnected ? 'success' : 'disabled'} />
        ) : (
          <SyncDisabled color='disabled' />
        )}
        <Box
          sx={{
            flex: 1,
          }}
        >
          <Typography level='title-md'>
            {translate('realTimeUpdatesSSE')}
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
          <Typography level='body-sm' color='neutral'>
            {translate('getInstantNotificationsViaServerSentEvents')}
          </Typography>
        </Box>
        {isSSEEnabled() && isPlusAccount(userProfile) && (
          <SSEConnectionStatus variant='chip' />
        )}
      </Box>

      <FormControl
        orientation='horizontal'
        sx={{
          mb: 2,
        }}
      >
        <Box
          sx={{
            flex: 1,
          }}
        >
          <FormLabel>{translate('enableRealTimeUpdatesSSE')}</FormLabel>
          <FormHelperText
            sx={{
              mt: 0,
            }}
          >
            {getStatusDescription()}
          </FormHelperText>
        </Box>
        <Switch
          checked={isSSEEnabled() && isPlusAccount(userProfile)}
          onChange={handleToggle}
          disabled={!isPlusAccount(userProfile)}
          color={
            isSSEEnabled() && isPlusAccount(userProfile) ? 'success' : 'neutral'
          }
          variant='solid'
          endDecorator={
            isSSEEnabled() && isPlusAccount(userProfile)
              ? translate('on')
              : translate('off')
          }
          slotProps={{
            endDecorator: {
              sx: {
                minWidth: 24,
              },
            },
          }}
        />
      </FormControl>

      {isSSEEnabled() && isPlusAccount(userProfile) && (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            mt: 1,
          }}
        >
          <Typography level='body-xs' color='neutral'>
            {translate('status')}
          </Typography>
          <Chip
            size='sm'
            variant='soft'
            color={
              isConnected ? 'success' : isConnecting ? 'warning' : 'danger'
            }
          >
            {getConnectionStatus()}
          </Chip>
          {error && (
            <Typography level='body-xs' color='danger'>
              {error}
            </Typography>
          )}
        </Box>
      )}

      {!isPlusAccount(userProfile) && (
        <Typography
          level='body-sm'
          color='warning'
          sx={{
            mt: 1,
          }}
        >
          {translate('realTimeUpdatesSSEAreNotAvailableInThe_2c1a93')}
        </Typography>
      )}
    </Card>
  )
}
export default SSESettings

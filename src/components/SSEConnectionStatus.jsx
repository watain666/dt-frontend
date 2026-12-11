import { Circle, SignalWifi4Bar, SignalWifiOff } from '@mui/icons-material'
import { Box, Chip, Tooltip, Typography } from '@mui/joy'
import { useTranslation } from 'react-i18next'

import { useSSEContext } from '../hooks/useSSEContext'

const SSEConnectionStatus = ({
  showError = false,
  sx = {},
  variant = 'minimal',
}) => {
  const { t } = useTranslation('common')
  const { error, isConnected, isConnecting } = useSSEContext()

  const getStatusColor = () => {
    if (isConnected) return 'success'
    if (isConnecting) return 'warning'
    return 'danger'
  }

  const getStatusIcon = () => {
    if (isConnected) return <SignalWifi4Bar />
    if (isConnecting) return <Circle />
    return <SignalWifiOff />
  }

  const status = isConnected
    ? t('settings:advanced.realtime.status.connected')
    : isConnecting
      ? t('settings:advanced.realtime.status.connecting')
      : t('settings:advanced.realtime.status.disconnected')
  const tooltipStatus = t('realtime.statusTooltip', { status })
  const tooltipDetail =
    error || (!isConnected && !isConnecting ? t('realtime.joinCircleHint') : '')
  const tooltip = tooltipDetail
    ? t('realtime.statusDetail', {
        status: tooltipStatus,
        detail: tooltipDetail,
      })
    : tooltipStatus

  if (variant === 'minimal') {
    return (
      <Tooltip title={tooltip} size='sm'>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            ...sx,
          }}
        >
          <Circle
            sx={{
              fontSize: 8,
              color:
                getStatusColor() === 'success'
                  ? 'success.main'
                  : getStatusColor() === 'warning'
                    ? 'warning.main'
                    : 'danger.main',
            }}
          />
          {showError && error && (
            <Typography level='body-xs' color='danger'>
              {error}
            </Typography>
          )}
        </Box>
      </Tooltip>
    )
  }

  if (variant === 'chip') {
    return (
      <Tooltip title={tooltip} size='sm'>
        <Chip
          color={getStatusColor()}
          size='sm'
          variant='soft'
          startDecorator={getStatusIcon()}
          sx={sx}
        >
          {status}
        </Chip>
      </Tooltip>
    )
  }

  // Full variant
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, ...sx }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        {getStatusIcon()}
        <Typography level='body-sm' color={getStatusColor()}>
          {status}
        </Typography>
      </Box>
      {showError && error && (
        <Typography level='body-xs' color='danger'>
          {error}
        </Typography>
      )}
    </Box>
  )
}

export default SSEConnectionStatus

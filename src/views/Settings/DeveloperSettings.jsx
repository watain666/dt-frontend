import { formatConnectionState } from '../../i18n/formatters'
import { getLocale } from '../../i18n/translate'
import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
import { LocalNotifications } from '@capacitor/local-notifications'
import { Refresh, Token } from '@mui/icons-material'
import { Box, Button, Card, Chip, Divider, Typography } from '@mui/joy'
import { useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useState } from 'react'
import { networkManager } from '../../hooks/NetworkManager'
import useConfirmationModal from '../../hooks/useConfirmationModal'
import { useSSEContext } from '../../hooks/useSSEContext'
import { useNotification } from '../../service/NotificationProvider'
import { apiClient } from '../../utils/ApiClient'
import { commandQueue } from '../../utils/CommandQueue'
import { RefreshToken } from '../../utils/Fetcher'
import { offlineDB } from '../../utils/OfflineDB'
import { syncEngine } from '../../utils/SyncEngine'
import { getRefreshTokenExpiry, isNative } from '../../utils/TokenStorage'
import ConfirmationModal from '../Modals/Inputs/ConfirmationModal'
const DeveloperSettings = () => {
  useTranslation('app')
  const queryClient = useQueryClient()
  const { confirmModalConfig, showConfirmation } = useConfirmationModal()
  const {
    isConnected,
    isConnecting,
    lastEvent,
    error: sseError,
    getConnectionStatus,
    getDebugInfo,
  } = useSSEContext()
  const [accessTokenExpiry, setAccessTokenExpiry] = useState(null)
  const [refreshTokenExpiry, setRefreshTokenExpiry] = useState(null)
  const [timeLeft, setTimeLeft] = useState({
    access: null,
    refresh: null,
  })
  const [isNativePlatform, setIsNativePlatform] = useState(false)
  const [sseDebugInfo, setSSEDebugInfo] = useState(null)
  const [timeSinceLastHeartbeat, setTimeSinceLastHeartbeat] = useState(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isRefreshingDirect, setIsRefreshingDirect] = useState(false)
  const [scheduledNotifications, setScheduledNotifications] = useState([])
  const [isLoadingNotifications, setIsLoadingNotifications] = useState(false)
  const [isResettingSync, setIsResettingSync] = useState(false)
  const [syncDiagnostics, setSyncDiagnostics] = useState({
    cursor: null,
    lastSync: null,
    pendingCount: 0,
    failedCount: 0,
    syncing: false,
    syncError: null,
    isOnline: networkManager.isOnline,
    isNetworkOn: networkManager.isNetworkOn,
    offlineSince: networkManager.offlineSince,
    lastChecked: networkManager.lastChecked,
  })
  const { showNotification } = useNotification()
  const refreshSyncDiagnostics = useCallback(async () => {
    try {
      const [cursor, lastSync, pendingCommands, failedCommands] =
        await Promise.all([
          offlineDB.getSyncCursor(),
          offlineDB.getLastSyncTime(),
          commandQueue.getPending(),
          commandQueue.getFailed(),
        ])
      setSyncDiagnostics(prev => ({
        ...prev,
        cursor,
        lastSync,
        pendingCount: pendingCommands.length,
        failedCount: failedCommands.length,
        isOnline: networkManager.isOnline,
        isNetworkOn: networkManager.isNetworkOn,
        offlineSince: networkManager.offlineSince,
        lastChecked: networkManager.lastChecked,
      }))
    } catch (error) {
      console.error('Failed to load sync diagnostics:', error)
    }
  }, [])
  useEffect(() => {
    setIsNativePlatform(isNative())
    const loadTokenData = async () => {
      const accessExpiry = localStorage.getItem('token_expiry')
      setAccessTokenExpiry(accessExpiry)
      if (isNative()) {
        const refreshExpiry = await getRefreshTokenExpiry()
        setRefreshTokenExpiry(refreshExpiry)
      }
    }
    const loadScheduledNotifications = async () => {
      if (isNative()) {
        setIsLoadingNotifications(true)
        try {
          const pending = await LocalNotifications.getPending()
          // Sort by schedule time (earliest first)
          const sorted = pending.notifications.sort((a, b) => {
            const timeA = a.schedule?.at ? new Date(a.schedule.at).getTime() : 0
            const timeB = b.schedule?.at ? new Date(b.schedule.at).getTime() : 0
            return timeA - timeB
          })
          setScheduledNotifications(sorted)
        } catch (error) {
          console.error('Error loading scheduled notifications:', error)
        } finally {
          setIsLoadingNotifications(false)
        }
      }
    }
    loadTokenData()
    loadScheduledNotifications()
    refreshSyncDiagnostics()
  }, [refreshSyncDiagnostics])
  useEffect(() => {
    const unsubscribeSync = syncEngine.onSyncStateChange(state => {
      setSyncDiagnostics(prev => ({
        ...prev,
        syncing:
          typeof state.syncing === 'boolean' ? state.syncing : prev.syncing,
        syncError: Object.prototype.hasOwnProperty.call(state, 'error')
          ? state.error
          : prev.syncError,
        lastSync: state.lastSync ?? prev.lastSync,
      }))
    })
    networkManager.registerNetworkListener(() => {
      setSyncDiagnostics(prev => ({
        ...prev,
        isOnline: networkManager.isOnline,
        isNetworkOn: networkManager.isNetworkOn,
        offlineSince: networkManager.offlineSince,
        lastChecked: networkManager.lastChecked,
      }))
    })
    const interval = setInterval(() => {
      refreshSyncDiagnostics()
    }, 5000)
    return () => {
      unsubscribeSync()
      clearInterval(interval)
    }
  }, [refreshSyncDiagnostics])
  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date()
      let accessTime = null
      if (accessTokenExpiry) {
        const accessExpiryDate = new Date(accessTokenExpiry)
        const diff = accessExpiryDate - now
        accessTime = diff > 0 ? diff : 0
      }
      let refreshTime = null
      if (refreshTokenExpiry) {
        const refreshExpiryDate = new Date(refreshTokenExpiry)
        const diff = refreshExpiryDate - now
        refreshTime = diff > 0 ? diff : 0
      }
      setTimeLeft({
        access: accessTime,
        refresh: refreshTime,
      })
      if (getDebugInfo) {
        const debugInfo = getDebugInfo()
        setSSEDebugInfo(debugInfo)
        setTimeSinceLastHeartbeat(debugInfo.timeSinceLastHeartbeat)
      }
    }
    calculateTimeLeft()
    const interval = setInterval(calculateTimeLeft, 1000)
    return () => clearInterval(interval)
  }, [accessTokenExpiry, refreshTokenExpiry, getDebugInfo])
  const formatTimeLeft = milliseconds => {
    if (milliseconds === null) return 'N/A'
    if (milliseconds === 0) return translate('expired')
    const totalSeconds = Math.floor(milliseconds / 1000)
    const days = Math.floor(totalSeconds / 86400)
    const hours = Math.floor((totalSeconds % 86400) / 3600)
    const minutes = Math.floor((totalSeconds % 3600) / 60)
    const seconds = totalSeconds % 60
    const parts = []
    if (days > 0) parts.push(`${days}d`)
    if (hours > 0) parts.push(`${hours}h`)
    if (minutes > 0) parts.push(`${minutes}m`)
    if (seconds > 0 || parts.length === 0) parts.push(`${seconds}s`)
    return parts.join(' ')
  }
  const getExpiryStatus = milliseconds => {
    if (milliseconds === null) return 'neutral'
    if (milliseconds === 0) return 'danger'
    if (milliseconds < 5 * 60 * 1000) return 'warning' // Less than 5 minutes
    return 'success'
  }
  const handleRefreshToken = async () => {
    setIsRefreshing(true)
    try {
      const result = await apiClient.refreshToken()
      if (result.success) {
        showNotification({
          type: 'success',
          message: translate('tokenRefreshedSuccessfully'),
        })

        // Reload token expiry data
        const accessExpiry = localStorage.getItem('token_expiry')
        setAccessTokenExpiry(accessExpiry)
        if (isNativePlatform) {
          const refreshExpiry = await getRefreshTokenExpiry()
          setRefreshTokenExpiry(refreshExpiry)
        }
      } else {
        showNotification({
          type: 'error',
          message: translate('tokenRefreshFailed', {
            value1: result.error,
          }),
        })
      }
    } catch (error) {
      showNotification({
        type: 'error',
        message: translate('tokenRefreshError', {
          value1: error.message,
        }),
      })
    } finally {
      setIsRefreshing(false)
    }
  }
  const handleDirectRefreshToken = async () => {
    setIsRefreshingDirect(true)
    try {
      const response = await RefreshToken()
      if (response.ok) {
        const data = await response.json()
        showNotification({
          type: 'success',
          message: translate('refreshTokenEndpointCalledSuccessfully'),
        })

        // Reload token expiry data
        const accessExpiry = localStorage.getItem('token_expiry')
        setAccessTokenExpiry(accessExpiry)
        if (isNativePlatform) {
          const refreshExpiry = await getRefreshTokenExpiry()
          setRefreshTokenExpiry(refreshExpiry)
        }
        console.log('Refresh token response:', data)
      } else {
        const error = await response.text()
        showNotification({
          type: 'error',
          message: translate('refreshTokenEndpointFailed', {
            value1: response.status,
            value2: error,
          }),
        })
      }
    } catch (error) {
      showNotification({
        type: 'error',
        message: translate('refreshTokenEndpointError', {
          value1: error.message,
        }),
      })
    } finally {
      setIsRefreshingDirect(false)
    }
  }
  const handleRefreshNotifications = async () => {
    if (!isNativePlatform) return
    setIsLoadingNotifications(true)
    try {
      const pending = await LocalNotifications.getPending()
      // Sort by schedule time (earliest first)
      const sorted = pending.notifications.sort((a, b) => {
        const timeA = a.schedule?.at ? new Date(a.schedule.at).getTime() : 0
        const timeB = b.schedule?.at ? new Date(b.schedule.at).getTime() : 0
        return timeA - timeB
      })
      setScheduledNotifications(sorted)
      showNotification({
        type: 'success',
        message: translate('loadedScheduledNotifications', {
          value1: sorted.length,
        }),
      })
    } catch (error) {
      console.error('Error loading scheduled notifications:', error)
      showNotification({
        type: 'error',
        message: translate('errorLoadingNotifications', {
          value1: error.message,
        }),
      })
    } finally {
      setIsLoadingNotifications(false)
    }
  }
  const handleResetDatabaseAndResync = async () => {
    showConfirmation(
      translate('thisWillClearLocalOfflineDataAndPendingCommands'),
      translate('formatting.clearAndResyncTitle'),
      async () => {
        setIsResettingSync(true)
        try {
          await offlineDB.clearAll()
          showNotification({
            type: 'success',
            message: translate('localOfflineDatabaseClearedStartingFullSync'),
          })
          const didSync = await syncEngine.sync()
          if (didSync) {
            await queryClient.invalidateQueries()
            showNotification({
              type: 'success',
              message: translate('fullSyncCompletedFromTheBeginning'),
            })
          } else {
            showNotification({
              type: 'warning',
              message: translate(
                'databaseClearedFullSyncDidNotRunLikelyOffline',
              ),
            })
          }
        } catch (error) {
          console.error('Failed to reset database and resync:', error)
          showNotification({
            type: 'error',
            message: translate('resetResyncFailed', {
              value1: error.message,
            }),
          })
        } finally {
          await refreshSyncDiagnostics()
          setIsResettingSync(false)
        }
      },
      translate('formatting.clearAndResync'),
      translate('cancel'),
      'danger',
    )
  }
  const getNotificationStatusColor = scheduleTime => {
    if (!scheduleTime) return 'neutral'
    const now = new Date()
    const scheduledDate = new Date(scheduleTime)
    const diffMs = scheduledDate - now
    if (diffMs < 0) return 'danger' // Past due
    if (diffMs < 5 * 60 * 1000) return 'warning' // Less than 5 minutes
    if (diffMs < 60 * 60 * 1000) return 'primary' // Less than 1 hour
    return 'success' // More than 1 hour
  }
  const formatDateTime = timestamp => {
    if (!timestamp) return 'N/A'
    return new Date(timestamp).toLocaleString(getLocale())
  }
  return (
    <div className='grid gap-4 py-4' id='developer'>
      <Typography level='h3'>{translate('developerSettings')}</Typography>
      <Divider />
      <Typography level='body-md'>
        {translate(
          'viewTechnicalInformationAboutYourAuthenticationTokensAndSession',
        )}
      </Typography>

      <Card variant='outlined'>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 1,
            }}
          >
            <Typography level='title-lg'>
              {translate('authenticationTokens')}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                gap: 1,
                flexWrap: 'wrap',
              }}
            >
              <Button
                size='sm'
                variant='soft'
                startDecorator={<Refresh />}
                onClick={handleRefreshToken}
                loading={isRefreshing}
                disabled={isRefreshing || isRefreshingDirect}
              >
                {translate('refreshToken')}
              </Button>
              <Button
                size='sm'
                variant='outlined'
                color='neutral'
                startDecorator={<Token />}
                onClick={handleDirectRefreshToken}
                loading={isRefreshingDirect}
                disabled={isRefreshing || isRefreshingDirect}
              >
                {translate('callRefreshEndpoint')}
              </Button>
            </Box>
          </Box>

          <Box>
            <Typography level='title-sm' mb={1}>
              {translate('accessToken')}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                gap: 1,
                alignItems: 'center',
                flexWrap: 'wrap',
              }}
            >
              <Typography level='body-sm'>{translate('timeLeft')}</Typography>
              <Chip color={getExpiryStatus(timeLeft.access)} variant='soft'>
                {formatTimeLeft(timeLeft.access)}
              </Chip>
            </Box>
            {accessTokenExpiry && (
              <Typography
                level='body-xs'
                sx={{
                  mt: 0.5,
                }}
                color='neutral'
              >
                {translate('expires')}{' '}
                {new Date(accessTokenExpiry).toLocaleString(getLocale())}
              </Typography>
            )}
          </Box>

          <Divider />

          <Box>
            <Typography level='title-sm' mb={1}>
              {translate('refreshToken')}
            </Typography>
            {isNativePlatform ? (
              <>
                <Box
                  sx={{
                    display: 'flex',
                    gap: 1,
                    alignItems: 'center',
                    flexWrap: 'wrap',
                  }}
                >
                  <Typography level='body-sm'>
                    {translate('timeLeft')}
                  </Typography>
                  <Chip
                    color={getExpiryStatus(timeLeft.refresh)}
                    variant='soft'
                  >
                    {formatTimeLeft(timeLeft.refresh)}
                  </Chip>
                </Box>
                {refreshTokenExpiry && (
                  <Typography
                    level='body-xs'
                    sx={{
                      mt: 0.5,
                    }}
                    color='neutral'
                  >
                    {translate('expires')}{' '}
                    {new Date(refreshTokenExpiry).toLocaleString(getLocale())}
                  </Typography>
                )}
              </>
            ) : (
              <Typography level='body-sm' color='neutral'>
                {translate('refreshTokensAreManagedViaHTTPOnlyCookiesOn')}
              </Typography>
            )}
          </Box>
        </Box>
      </Card>

      <Card variant='outlined'>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <Typography level='title-lg'>
            {translate('platformInformation')}
          </Typography>

          <Box>
            <Typography level='body-sm'>
              {translate('platform')}{' '}
              <Chip variant='soft' size='sm'>
                {isNativePlatform ? translate('native') : translate('web')}
              </Chip>
            </Typography>
          </Box>
        </Box>
      </Card>

      <Card variant='outlined'>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 1,
            }}
          >
            <Typography level='title-lg'>
              {translate('syncNetworkDiagnostics')}
            </Typography>
            <Button
              size='sm'
              variant='soft'
              startDecorator={<Refresh />}
              onClick={refreshSyncDiagnostics}
            >
              {translate('refresh')}
            </Button>
          </Box>

          <Divider />

          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
            }}
          >
            <Typography level='title-sm'>
              {translate('networkStatus')}
            </Typography>
            <Typography level='body-sm'>
              {translate('connection')}{' '}
              <Chip
                size='sm'
                variant='soft'
                color={syncDiagnostics.isOnline ? 'success' : 'danger'}
              >
                {syncDiagnostics.isOnline
                  ? translate('online')
                  : translate('offline')}
              </Chip>
            </Typography>
            <Typography level='body-sm'>
              {translate('deviceNetwork')}{' '}
              <Chip
                size='sm'
                variant='soft'
                color={
                  syncDiagnostics.isNetworkOn === false
                    ? 'danger'
                    : syncDiagnostics.isNetworkOn === true
                      ? 'success'
                      : 'neutral'
                }
              >
                {syncDiagnostics.isNetworkOn === false
                  ? translate('disconnected')
                  : syncDiagnostics.isNetworkOn === true
                    ? translate('connected')
                    : translate('unknown')}
              </Chip>
            </Typography>
            <Typography level='body-xs' color='neutral'>
              {translate('offlineSince')}{' '}
              {formatDateTime(syncDiagnostics.offlineSince)}
            </Typography>
            <Typography level='body-xs' color='neutral'>
              {translate('lastNetworkCheck')}{' '}
              {formatDateTime(syncDiagnostics.lastChecked)}
            </Typography>
          </Box>

          <Divider />

          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
            }}
          >
            <Typography level='title-sm'>
              {translate('syncOffsetInformation')}
            </Typography>
            <Typography level='body-sm'>
              {translate('syncCursor')}{' '}
              <Chip size='sm' variant='soft'>
                {syncDiagnostics.cursor ?? 'N/A'}
              </Chip>
            </Typography>
            <Typography level='body-sm'>
              {translate('lastSync')}{' '}
              <Chip size='sm' variant='soft' color='primary'>
                {formatDateTime(syncDiagnostics.lastSync)}
              </Chip>
            </Typography>
            <Typography level='body-sm'>
              {translate('syncState')}{' '}
              <Chip
                size='sm'
                variant='soft'
                color={syncDiagnostics.syncing ? 'warning' : 'success'}
              >
                {syncDiagnostics.syncing
                  ? translate('syncing')
                  : translate('idle')}
              </Chip>
            </Typography>
            <Typography level='body-sm'>
              {translate('pendingCommands')}{' '}
              <Chip size='sm' variant='soft' color='warning'>
                {syncDiagnostics.pendingCount}
              </Chip>
            </Typography>
            <Typography level='body-sm'>
              {translate('failedCommands')}{' '}
              <Chip
                size='sm'
                variant='soft'
                color={syncDiagnostics.failedCount > 0 ? 'danger' : 'success'}
              >
                {syncDiagnostics.failedCount}
              </Chip>
            </Typography>
            {syncDiagnostics.syncError && (
              <Typography level='body-sm' color='danger'>
                {translate('syncError')} {syncDiagnostics.syncError}
              </Typography>
            )}
          </Box>

          <Divider />

          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
            }}
          >
            <Typography level='title-sm'>
              {translate('recoveryActions')}
            </Typography>
            <Typography level='body-xs' color='warning'>
              {translate('clearsLocalOfflineCacheSyncCursorAndQueuedCommands')}
            </Typography>
            <Box>
              <Button
                size='sm'
                color='danger'
                variant='soft'
                onClick={handleResetDatabaseAndResync}
                loading={isResettingSync}
                disabled={isResettingSync || syncDiagnostics.syncing}
              >
                {translate('clearDBFullReSync')}
              </Button>
            </Box>
          </Box>
        </Box>
      </Card>

      {isNativePlatform && (
        <Card variant='outlined'>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 1,
              }}
            >
              <Typography level='title-lg'>
                {translate('scheduledLocalNotifications')}
              </Typography>
              <Button
                size='sm'
                variant='soft'
                startDecorator={<Refresh />}
                onClick={handleRefreshNotifications}
                loading={isLoadingNotifications}
                disabled={isLoadingNotifications}
              >
                {translate('refresh')}
              </Button>
            </Box>

            <Divider />

            {scheduledNotifications.length === 0 ? (
              <Typography level='body-sm' color='neutral'>
                {translate('noScheduledNotifications')}
              </Typography>
            ) : (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                }}
              >
                <Typography level='body-sm'>
                  {translate('totalScheduled')}{' '}
                  <Chip variant='soft' size='sm'>
                    {scheduledNotifications.length}
                  </Chip>
                </Typography>

                <Divider />

                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1.5,
                    maxHeight: '400px',
                    overflowY: 'auto',
                  }}
                >
                  {scheduledNotifications.map((notification, index) => {
                    const scheduleTime = notification.schedule?.at
                    const scheduledDate = scheduleTime
                      ? new Date(scheduleTime)
                      : null
                    const now = new Date()
                    const timeUntil = scheduledDate ? scheduledDate - now : null
                    return (
                      <Card
                        key={notification.id || index}
                        variant='soft'
                        size='sm'
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 0.5,
                          }}
                        >
                          <Typography level='title-sm'>
                            {notification.title || translate('noTitle')}
                          </Typography>
                          <Typography level='body-xs' color='neutral'>
                            {notification.body || translate('noBody')}
                          </Typography>

                          <Box
                            sx={{
                              display: 'flex',
                              gap: 1,
                              alignItems: 'center',
                              flexWrap: 'wrap',
                              mt: 0.5,
                            }}
                          >
                            {scheduledDate && (
                              <>
                                <Chip
                                  size='sm'
                                  variant='soft'
                                  color={getNotificationStatusColor(
                                    scheduleTime,
                                  )}
                                >
                                  {timeUntil && timeUntil > 0
                                    ? formatTimeLeft(timeUntil)
                                    : translate('pastDue')}
                                </Chip>
                                <Typography level='body-xs' color='neutral'>
                                  {scheduledDate.toLocaleString(getLocale())}
                                </Typography>
                              </>
                            )}
                            {notification.extra?.choreId && (
                              <Chip size='sm' variant='outlined'>
                                {translate('choreID')}{' '}
                                {notification.extra.choreId}
                              </Chip>
                            )}
                          </Box>
                        </Box>
                      </Card>
                    )
                  })}
                </Box>
              </Box>
            )}
          </Box>
        </Card>
      )}

      <Card variant='outlined'>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <Typography level='title-lg'>
            {translate('serverSentEventsSSE')}
          </Typography>

          <Box>
            <Typography level='title-sm' mb={1}>
              {translate('connectionStatus')}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                gap: 1,
                alignItems: 'center',
                flexWrap: 'wrap',
              }}
            >
              <Chip
                color={
                  isConnected ? 'success' : isConnecting ? 'warning' : 'neutral'
                }
                variant='soft'
              >
                {getConnectionStatus
                  ? formatConnectionState(getConnectionStatus())
                  : translate('unknown')}
              </Chip>
            </Box>
            {sseError && (
              <Typography
                level='body-sm'
                color='danger'
                sx={{
                  mt: 0.5,
                }}
              >
                {translate('error_787aa1')} {sseError}
              </Typography>
            )}
          </Box>

          <Divider />

          <Box>
            <Typography level='title-sm' mb={1}>
              {translate('lastEventReceived')}
            </Typography>
            {lastEvent ? (
              <>
                <Typography level='body-sm'>
                  {translate('type_ee3fb1')}{' '}
                  <Chip variant='soft' size='sm'>
                    {lastEvent.type}
                  </Chip>
                </Typography>
                <Typography
                  level='body-xs'
                  color='neutral'
                  sx={{
                    mt: 0.5,
                  }}
                >
                  {translate('received')}{' '}
                  {lastEvent.timestamp
                    ? new Date(lastEvent.timestamp).toLocaleString(getLocale())
                    : 'N/A'}
                </Typography>
              </>
            ) : (
              <Typography level='body-sm' color='neutral'>
                {translate('noEventsReceivedYet')}
              </Typography>
            )}
          </Box>

          <Divider />

          <Box>
            <Typography level='title-sm' mb={1}>
              {translate('heartbeatStatus')}
            </Typography>
            {sseDebugInfo?.lastHeartbeat ? (
              <>
                <Typography level='body-sm'>
                  {translate('lastHeartbeat')}{' '}
                  {new Date(sseDebugInfo.lastHeartbeat).toLocaleString(
                    getLocale(),
                  )}
                </Typography>
                <Typography
                  level='body-sm'
                  sx={{
                    mt: 0.5,
                  }}
                >
                  {translate('timeSinceLastHeartbeat')}{' '}
                  <Chip
                    variant='soft'
                    size='sm'
                    color={
                      timeSinceLastHeartbeat > 120000 ? 'warning' : 'success'
                    }
                  >
                    {formatTimeLeft(timeSinceLastHeartbeat)}
                  </Chip>
                </Typography>
              </>
            ) : (
              <Typography level='body-sm' color='neutral'>
                {translate('noHeartbeatReceivedYet')}
              </Typography>
            )}
          </Box>

          <Divider />

          <Box>
            <Typography level='title-sm' mb={1}>
              {translate('reconnectionSchedule')}
            </Typography>
            {sseDebugInfo ? (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 0.5,
                }}
              >
                {sseDebugInfo.nextReconnectTime ? (
                  <>
                    <Typography level='body-sm'>
                      {translate('nextReconnect')}{' '}
                      {new Date(sseDebugInfo.nextReconnectTime).toLocaleString(
                        getLocale(),
                      )}
                    </Typography>
                    <Typography level='body-sm'>
                      {translate('timeUntilReconnect')}{' '}
                      <Chip variant='soft' size='sm' color='warning'>
                        {formatTimeLeft(sseDebugInfo.timeUntilReconnect)}
                      </Chip>
                    </Typography>
                    <Typography level='body-sm'>
                      {translate('currentDelay')}{' '}
                      <Chip variant='soft' size='sm'>
                        {formatTimeLeft(sseDebugInfo.currentReconnectDelay)}
                      </Chip>
                    </Typography>
                  </>
                ) : (
                  <Typography level='body-sm' color='neutral'>
                    {translate('noReconnectionScheduled')}
                  </Typography>
                )}
              </Box>
            ) : (
              <Typography level='body-sm' color='neutral'>
                {translate('noReconnectionInformationAvailable')}
              </Typography>
            )}
          </Box>

          <Divider />

          <Box>
            <Typography level='title-sm' mb={1}>
              {translate('timeoutConfiguration')}
            </Typography>
            {sseDebugInfo ? (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 0.5,
                }}
              >
                <Typography level='body-sm'>
                  {translate('heartbeatTimeout')}{' '}
                  <Chip variant='soft' size='sm'>
                    {formatTimeLeft(sseDebugInfo.heartbeatTimeout)}
                  </Chip>
                </Typography>
                <Typography level='body-sm'>
                  {translate('monitorInterval')}{' '}
                  <Chip variant='soft' size='sm'>
                    {formatTimeLeft(sseDebugInfo.heartbeatMonitorInterval)}
                  </Chip>
                </Typography>
                <Typography level='body-sm'>
                  {translate('monitorTimeout')}{' '}
                  <Chip variant='soft' size='sm'>
                    {formatTimeLeft(sseDebugInfo.heartbeatMonitorTimeout)}
                  </Chip>
                </Typography>
                <Typography level='body-sm'>
                  {translate('circuitBreakerReset')}{' '}
                  <Chip variant='soft' size='sm'>
                    {formatTimeLeft(sseDebugInfo.circuitBreakerResetTime)}
                  </Chip>
                </Typography>
              </Box>
            ) : (
              <Typography level='body-sm' color='neutral'>
                {translate('noTimeoutInformationAvailable')}
              </Typography>
            )}
          </Box>

          <Divider />

          <Box>
            <Typography level='title-sm' mb={1}>
              {translate('debugInformation')}
            </Typography>
            {sseDebugInfo ? (
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 0.5,
                }}
              >
                <Typography level='body-sm'>
                  {translate('reconnectAttempts')}{' '}
                  <Chip variant='soft' size='sm'>
                    {sseDebugInfo.reconnectAttempts} /{' '}
                    {sseDebugInfo.maxReconnectAttempts}
                  </Chip>
                </Typography>
                <Typography level='body-sm'>
                  {translate('circuitBreaker')}{' '}
                  <Chip
                    variant='soft'
                    size='sm'
                    color={
                      sseDebugInfo.isCircuitBreakerOpen ? 'danger' : 'success'
                    }
                  >
                    {sseDebugInfo.isCircuitBreakerOpen
                      ? translate('open')
                      : translate('closed')}
                  </Chip>
                </Typography>
                <Typography level='body-sm'>
                  {translate('connectionState')}{' '}
                  <Chip variant='soft' size='sm'>
                    {sseDebugInfo.connectionState === 0
                      ? translate('connecting')
                      : sseDebugInfo.connectionState === 1
                        ? translate('open')
                        : translate('closed')}
                  </Chip>
                </Typography>
              </Box>
            ) : (
              <Typography level='body-sm' color='neutral'>
                {translate('noDebugInformationAvailable')}
              </Typography>
            )}
          </Box>
        </Box>
      </Card>

      <ConfirmationModal config={confirmModalConfig} />
    </div>
  )
}
export default DeveloperSettings

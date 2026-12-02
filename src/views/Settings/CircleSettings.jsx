import { formatRole } from '../../i18n/formatters'
import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
import { Delete, Refresh } from '@mui/icons-material'
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Divider,
  Input,
  Option,
  Select,
  Typography,
} from '@mui/joy'
import { useQueryClient } from '@tanstack/react-query'
import moment from 'moment'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLocalization } from '../../contexts/LocalizationContext'
import { useUserProfile } from '../../queries/UserQueries'
import { useNotification } from '../../service/NotificationProvider'
import {
  AcceptCircleMemberRequest,
  DeleteCircleMember,
  GetAllCircleMembers,
  GetCircleMemberRequests,
  GetUserCircle,
  JoinCircle,
  LeaveCircle,
  UpdateMemberRole,
} from '../../utils/Fetcher'
import LoadingComponent from '../components/Loading'
import ConfirmationModal from '../Modals/Inputs/ConfirmationModal'
import SettingsLayout from './SettingsLayout'
const CircleSettings = () => {
  useTranslation('app')
  const { data: userProfile } = useUserProfile()
  const queryClient = useQueryClient()
  const { showNotification } = useNotification()
  const navigate = useNavigate()
  const { fmt } = useLocalization()
  const [userCircles, setUserCircles] = useState([])
  const [circleMemberRequests, setCircleMemberRequests] = useState([])
  const [circleInviteCode, setCircleInviteCode] = useState('')
  const [circleMembers, setCircleMembers] = useState([])
  const [isAdmin, setIsAdmin] = useState(false)
  const [lastRefresh, setLastRefresh] = useState(null)
  const [isRefreshing, setIsRefreshing] = useState(false)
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
  const refreshMemberRequests = async () => {
    setIsRefreshing(true)
    try {
      const resp = await GetCircleMemberRequests()
      const data = await resp.json()
      setCircleMemberRequests(data.res ? data.res : [])
      setLastRefresh(new Date())
    } catch (error) {
      showNotification({
        type: 'error',
        message: translate('failedToRefreshMemberRequests'),
      })
    } finally {
      setIsRefreshing(false)
    }
  }
  useEffect(() => {
    GetUserCircle().then(resp => {
      resp.json().then(data => {
        setUserCircles(data.res ? data.res : [])
      })
    })
    GetCircleMemberRequests().then(resp => {
      resp.json().then(data => {
        setCircleMemberRequests(data.res ? data.res : [])
        setLastRefresh(new Date())
      })
    })
    GetAllCircleMembers().then(data => {
      setCircleMembers(data.res ? data.res : [])
    })
  }, [])
  useEffect(() => {
    if (userProfile && userProfile.id) {
      const isUserAdmin = circleMembers.some(
        member => member.userId === userProfile.id && member.role === 'admin',
      )
      setIsAdmin(isUserAdmin)
    }
  }, [circleMembers, userProfile])
  if (!userProfile) {
    return <LoadingComponent />
  }
  return (
    <SettingsLayout title={translate('circleSettings')}>
      <div className='grid gap-4'>
        <Typography level='body-md'>
          {translate('yourAccountIsAutomaticallyConnectedToACircleWhen')}
        </Typography>
        <Typography level='title-sm' mb={-1}>
          {userCircles[0]?.userRole === 'member'
            ? translate('youPartOf', {
                value1: userCircles[0]?.name,
              })
            : translate('youCircleCodeIs')}

          <Input
            value={userCircles[0]?.invite_code}
            disabled
            size='lg'
            sx={{
              width: '220px',
              mb: 1,
            }}
          />
          <Button
            variant='soft'
            onClick={() => {
              navigator.clipboard.writeText(userCircles[0]?.invite_code)
              showNotification({
                type: 'success',
                message: translate('codeCopiedToClipboard'),
              })
            }}
          >
            {translate('copyCode')}
          </Button>
          <Button
            variant='soft'
            sx={{
              ml: 1,
            }}
            onClick={() => {
              navigator.clipboard.writeText(
                window.location.protocol +
                  '//' +
                  window.location.host +
                  `/circle/join?code=${userCircles[0]?.invite_code}`,
              )
              showNotification({
                type: 'success',
                message: translate('linkCopiedToClipboard'),
              })
            }}
          >
            {translate('copyLink')}
          </Button>
          {userCircles.length > 0 && userCircles[0]?.userRole === 'member' && (
            <Button
              color='danger'
              variant='outlined'
              sx={{
                ml: 1,
              }}
              onClick={() => {
                showConfirmation(
                  translate('areYouSureYouWantToLeaveYourCircle'),
                  translate('leaveCircle'),
                  () => {
                    LeaveCircle(userCircles[0]?.id).then(resp => {
                      if (resp.ok) {
                        showNotification({
                          type: 'success',
                          message: translate('leftCircleSuccessfully'),
                        })
                      } else {
                        showNotification({
                          type: 'error',
                          message: translate('failedToLeaveCircle'),
                        })
                      }
                    })
                  },
                  translate('leave'),
                  translate('cancel'),
                  'danger',
                )
              }}
            >
              {translate('leaveCircle')}
            </Button>
          )}
        </Typography>

        <Typography level='title-md'>{translate('circleMembers')}</Typography>
        {circleMembers.map(member => (
          <Card key={member.id} className='p-4'>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
              }}
            >
              <Box>
                <Typography level='body-md'>
                  {member.displayName.charAt(0).toUpperCase() +
                    member.displayName.slice(1)}
                  {member.userId === userProfile.id ? translate('you') : ''}{' '}
                  <Chip>
                    {' '}
                    {member.isActive
                      ? member.role
                      : translate('pendingApproval')}
                  </Chip>
                </Typography>
                {member.isActive ? (
                  <Typography level='body-sm'>
                    {translate('joinedOn')} {fmt.date(member.createdAt)}
                  </Typography>
                ) : (
                  <Typography level='body-sm' color='danger'>
                    {translate('requestToJoin')} {fmt.date(member.updatedAt)}
                  </Typography>
                )}
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                }}
              >
                {member.userId !== userProfile.id && isAdmin && (
                  <Select
                    size='sm'
                    sx={{
                      mr: 1,
                    }}
                    value={member.role}
                    renderValue={() => (
                      <Typography>{formatRole(member.role)}</Typography>
                    )}
                    onChange={(e, value) => {
                      UpdateMemberRole(member.userId, value).then(resp => {
                        if (resp.ok) {
                          const newCircleMembers = circleMembers.map(m => {
                            if (m.userId === member.userId) {
                              m.role = value
                            }
                            return m
                          })
                          setCircleMembers(newCircleMembers)
                        } else {
                          showNotification({
                            type: 'error',
                            message: translate('failedToUpdateRole'),
                          })
                        }
                      })
                    }}
                  >
                    {[
                      {
                        value: 'member',
                        description: translate('justARegularMemberOfTheCircle'),
                      },
                      {
                        value: 'manager',
                        description: translate(
                          'canImpersonateUsersAndPerformActionsOnTheirBehalf',
                        ),
                      },
                      {
                        value: 'admin',
                        description: translate('fullAccessToTheCircle'),
                      },
                    ].map((option, index) => (
                      <Option value={option.value} key={index}>
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'start',
                            alignItems: 'start',
                            width: '100%',
                            gap: 0.5,
                          }}
                        >
                          <Typography
                            level='title-sm'
                            sx={{
                              mb: 0,
                              mt: 0,
                              lineHeight: 1.1,
                            }}
                          >
                            {translate(`formatting.roles.${option.value}`)}
                          </Typography>
                          <Typography
                            level='body-sm'
                            sx={{
                              mt: 0,
                              mb: 0,
                              lineHeight: 1.1,
                            }}
                          >
                            {option.description}
                          </Typography>
                        </Box>
                      </Option>
                    ))}
                  </Select>
                )}
                {isAdmin &&
                  member.userId !== userProfile.id &&
                  member.isActive && (
                    <Button
                      variant='outlined'
                      color='danger'
                      size='sm'
                      onClick={() => {
                        showConfirmation(
                          translate('areYouSureYouWantToRemoveFromYour', {
                            value1: member.displayName,
                          }),
                          translate('removeMember'),
                          () => {
                            DeleteCircleMember(
                              member.circleId,
                              member.userId,
                            ).then(resp => {
                              if (resp.ok) {
                                showNotification({
                                  type: 'success',
                                  message: translate(
                                    'removedMemberSuccessfully',
                                  ),
                                })
                                queryClient.invalidateQueries(['circleMembers'])
                                queryClient.invalidateQueries(['userCircle'])
                                queryClient.refetchQueries(['circleMembers'])
                                queryClient.refetchQueries(['userCircle'])
                                setCircleMembers(prevMembers =>
                                  prevMembers.filter(
                                    m => m.userId !== member.userId,
                                  ),
                                )
                              }
                            })
                          },
                          translate('remove'),
                          translate('cancel'),
                          'danger',
                        )
                      }}
                    >
                      <Delete />
                    </Button>
                  )}
              </Box>
            </Box>
          </Card>
        ))}

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            mb: 1,
          }}
        >
          <Typography level='title-md'>
            {translate('circleMemberRequests')}
          </Typography>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            {lastRefresh && (
              <Typography level='body-sm' color='neutral'>
                {translate('lastUpdated_f52767')} {fmt.dateTime(lastRefresh)}
              </Typography>
            )}
            <Button
              size='sm'
              variant='soft'
              onClick={refreshMemberRequests}
              disabled={isRefreshing}
              startDecorator={
                isRefreshing ? <CircularProgress size='sm' /> : <Refresh />
              }
            >
              {isRefreshing ? translate('refreshing') : translate('refresh')}
            </Button>
          </Box>
        </Box>

        {circleMemberRequests.map(request => (
          <Card key={request.id} className='p-4'>
            <Typography level='body-md'>
              {request.displayName} {translate('wantsToJoinYourCircle')}
            </Typography>
            <Button
              variant='soft'
              color='success'
              onClick={() => {
                showConfirmation(
                  translate('areYouSureYouWantToAcceptUsernameTo', {
                    value1: request.displayName,
                    value2: request.username,
                  }),
                  translate('acceptMemberRequest'),
                  () => {
                    AcceptCircleMemberRequest(request.id).then(resp => {
                      if (resp.ok) {
                        showNotification({
                          type: 'success',
                          message: translate('acceptedRequestSuccessfully'),
                        })
                        queryClient.invalidateQueries(['circleMembers'])
                        queryClient.invalidateQueries(['circleMemberRequests'])
                        queryClient.invalidateQueries(['userCircle'])
                        queryClient.refetchQueries(['circleMembers'])
                        queryClient.refetchQueries(['circleMemberRequests'])
                        queryClient.refetchQueries(['userCircle'])
                        refreshMemberRequests()
                        GetAllCircleMembers().then(data => {
                          setCircleMembers(data.res ? data.res : [])
                        })
                      }
                    })
                  },
                  translate('accept'),
                  translate('cancel'),
                )
              }}
            >
              {translate('accept')}
            </Button>
          </Card>
        ))}
        <Divider> {translate('or')} </Divider>

        <Typography level='body-md'>
          {translate('ifWantToJoinSomeoneElseSCircleAsk')}
        </Typography>

        <Typography level='title-sm' mb={-1}>
          {translate('enterCircleCode')}
          <Input
            placeholder={translate('enterCode')}
            value={circleInviteCode}
            onChange={e => setCircleInviteCode(e.target.value)}
            size='lg'
            sx={{
              width: '220px',
              mb: 1,
            }}
          />
          <Button
            variant='soft'
            onClick={() => {
              JoinCircle(circleInviteCode).then(resp => {
                if (resp.ok) {
                  showNotification({
                    type: 'success',
                    message: translate(
                      'joinedCircleSuccessfullyWaitForTheCircleOwnerTo',
                    ),
                  })
                  setTimeout(() => navigate('/'), 3000)
                } else {
                  if (resp.status === 409) {
                    showNotification({
                      type: 'error',
                      message: translate('youAreAlreadyAMemberOfThisCircle'),
                    })
                  } else {
                    showNotification({
                      type: 'error',
                      message: translate('failedToJoinCircle'),
                    })
                  }
                  setTimeout(() => navigate('/'), 3000)
                }
              })
            }}
          >
            {translate('joinCircle')}
          </Button>
        </Typography>
      </div>

      {confirmModalConfig?.isOpen && (
        <ConfirmationModal config={confirmModalConfig} />
      )}
    </SettingsLayout>
  )
}
export default CircleSettings

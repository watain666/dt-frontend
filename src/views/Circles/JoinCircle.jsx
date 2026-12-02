import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
import { Box, Container, Input, Sheet, Typography } from '@mui/joy'
import Logo from '../../Logo'
import { Button } from '@mui/joy'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import useAcknowledgmentModal from '../../hooks/useAcknowledgmentModal'
import { useUserProfile } from '../../queries/UserQueries'
import { useNotification } from '../../service/NotificationProvider'
import { JoinCircle } from '../../utils/Fetcher'
import AcknowledgmentModal from '../Modals/Inputs/AcknowledgmentModal'
const JoinCircleView = () => {
  useTranslation('app')
  const { data: userProfile } = useUserProfile()
  const { showError } = useNotification()
  const { ackModalConfig, showAcknowledgment } = useAcknowledgmentModal()
  const [isJoining, setIsJoining] = useState(false)
  let [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const code = searchParams.get('code')
  return (
    <Container
      component='main'
      maxWidth='xs'

      // make content center in the middle of the page:
    >
      <Box
        sx={{
          marginTop: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <Sheet
          component='form'
          sx={{
            mt: 1,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: 2,
            borderRadius: '8px',
            boxShadow: 'md',
          }}
        >
          <Logo />

          <Typography level='h2'>
            {translate('done')}
            <span
              style={{
                color: '#06b6d4',
              }}
            >
              tick
            </span>
          </Typography>
          {code && userProfile && (
            <>
              <Typography level='body-md' alignSelf={'center'}>
                {translate('hi')} {userProfile?.displayName}
                {translate('youHaveBeenInvitedToJoinTheCircle')}{' '}
              </Typography>
              <Input
                fullWidth
                placeholder={translate('enterCode')}
                value={code}
                disabled={!!code}
                size='lg'
                sx={{
                  width: '220px',
                  mb: 1,
                }}
              />
              <Typography level='body-md' alignSelf={'center'}>
                {translate('joiningWillGiveYouAccessToTheCircleS')}
              </Typography>
              <Typography level='body-md' alignSelf={'center'}>
                {translate('youCanLeaveTheCircleLaterFromYouSettings')}
              </Typography>
              <Button
                fullWidth
                size='lg'
                sx={{
                  mt: 3,
                  mb: 2,
                }}
                disabled={isJoining}
                onClick={() => {
                  setIsJoining(true)
                  JoinCircle(code).then(resp => {
                    if (resp.ok) {
                      showAcknowledgment(
                        translate(
                          'yourJoinRequestHasBeenSentSuccessfullyTheCircle',
                        ),
                        translate('joinRequestSent'),
                        () => navigate('/'),
                        translate('gotIt_5b8027'),
                        'success',
                      )
                    } else {
                      setIsJoining(false)
                      if (resp.status === 409) {
                        showError(translate('youAreAlreadyAMemberOfThisCircle'))
                      } else {
                        showError(translate('failedToJoinCircle'))
                      }
                      navigate('/')
                    }
                  })
                }}
              >
                {isJoining ? translate('joining') : translate('joinCircle')}
              </Button>
              <Button
                fullWidth
                size='lg'
                q
                variant='plain'
                sx={{
                  width: '100%',
                  mb: 2,
                  border: 'moccasin',
                  borderRadius: '8px',
                }}
                onClick={() => {
                  navigate('/chores')
                }}
              >
                {translate('cancel')}
              </Button>
            </>
          )}
          {!code ||
            (!userProfile && (
              <>
                <Typography level='body-md' alignSelf={'center'}>
                  {translate('youNeedToBeLoggedInToJoinA')}
                </Typography>
                <Typography
                  level='body-md'
                  alignSelf={'center'}
                  sx={{
                    mb: 9,
                  }}
                >
                  {translate('loginOrSignUpToContinue')}
                </Typography>
                <Button
                  fullWidth
                  size='lg'
                  sx={{
                    mt: 3,
                    mb: 2,
                  }}
                  onClick={() => {
                    navigate('/login')
                  }}
                >
                  {translate('login')}
                </Button>
              </>
            ))}
        </Sheet>
      </Box>
      <AcknowledgmentModal config={ackModalConfig} />
    </Container>
  )
}
export default JoinCircleView

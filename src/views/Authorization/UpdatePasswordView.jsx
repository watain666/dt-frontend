import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
// create boilerplate for ResetPasswordView:
import {
  Box,
  Button,
  Container,
  FormControl,
  FormHelperText,
  Input,
  Sheet,
  Typography,
} from '@mui/joy'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Logo from '../../Logo'
import { useNotification } from '../../service/NotificationProvider'
import { ChangePassword } from '../../utils/Fetcher'
const UpdatePasswordView = () => {
  useTranslation('app')
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [passwordError, setPasswordError] = useState(null)
  const [passworConfirmationError, setPasswordConfirmationError] =
    useState(null)
  const [searchParams] = useSearchParams()
  const { showError, showNotification } = useNotification()
  const verifiticationCode = searchParams.get('c')
  const handlePasswordChange = e => {
    const password = e.target.value
    setPassword(password)
    if (password.length < 8 || password.length > 64) {
      setPasswordError(translate('passwordMustBeBetween8And64Characters'))
    } else {
      setPasswordError(null)
    }
  }
  const handlePasswordConfirmChange = e => {
    setPasswordConfirm(e.target.value)
    if (e.target.value !== password) {
      setPasswordConfirmationError(translate('passwordsDoNotMatch'))
    } else {
      setPasswordConfirmationError(null)
    }
  }
  const handleSubmit = async () => {
    if (passwordError != null || passworConfirmationError != null) {
      return
    }
    try {
      const response = await ChangePassword(verifiticationCode, password)
      if (response.ok) {
        showNotification({
          type: 'success',
          title: translate('passwordUpdated'),
          message: translate(
            'yourPasswordHasBeenUpdatedSuccessfullyRedirectingToLogin',
          ),
        })
        //  wait 3 seconds and then redirect to login:
        setTimeout(() => {
          navigate('/login')
        }, 3000)
      } else {
        showError({
          title: translate('passwordUpdateFailed'),
          message: translate('failedToUpdatePasswordPleaseTryAgainLater'),
        })
      }
    } catch (error) {
      showError({
        title: translate('passwordUpdateFailed'),
        message: translate('failedToUpdatePasswordPleaseTryAgainLater'),
      })
    }
  }
  return (
    <Container component='main' maxWidth='xs'>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginTop: 4,
        }}
      >
        <Sheet
          component='form'
          sx={{
            mt: 1,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            // alignItems: 'center',
            padding: 2,
            borderRadius: '8px',
            boxShadow: 'md',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              flexDirection: 'column',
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
            <Typography level='body2' mb={4}>
              {translate('pleaseEnterYourNewPasswordBelow')}
            </Typography>
          </Box>

          <FormControl error>
            <Input
              placeholder={translate('password_8be3c9')}
              type='password'
              value={password}
              onChange={handlePasswordChange}
              error={passwordError !== null}
              // onKeyDown={e => {
              //   if (e.key === 'Enter' && validateForm(validateFormInput)) {
              //     handleSubmit(e)
              //   }
              // }}
            />
            <FormHelperText>{passwordError}</FormHelperText>
          </FormControl>

          <FormControl error>
            <Input
              placeholder={translate('confirmPassword')}
              type='password'
              value={passwordConfirm}
              onChange={handlePasswordConfirmChange}
              error={passworConfirmationError !== null}
              // onKeyDown={e => {
              //   if (e.key === 'Enter' && validateForm(validateFormInput)) {
              //     handleSubmit(e)
              //   }
              // }}
            />
            <FormHelperText>{passworConfirmationError}</FormHelperText>
          </FormControl>
          {/* helper to show password not matching : */}

          <Button
            fullWidth
            size='lg'
            sx={{
              mt: 5,
              mb: 1,
            }}
            onClick={handleSubmit}
          >
            {translate('savePassword')}
          </Button>
          <Button
            fullWidth
            size='lg'
            variant='soft'
            onClick={() => {
              navigate('/login')
            }}
          >
            {translate('cancel')}
          </Button>
        </Sheet>
      </Box>
    </Container>
  )
}
export default UpdatePasswordView

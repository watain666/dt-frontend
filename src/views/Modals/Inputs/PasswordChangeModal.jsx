import { useTranslation } from 'react-i18next'
import { translate } from '../../../i18n/translate'
import {
  Box,
  Button,
  FormControl,
  FormHelperText,
  Input,
  Typography,
} from '@mui/joy'
import React, { useEffect } from 'react'
import { useResponsiveModal } from '../../../hooks/useResponsiveModal'
function PassowrdChangeModal({ isOpen, onClose }) {
  useTranslation('app')
  const { ResponsiveModal } = useResponsiveModal()
  const [password, setPassword] = React.useState('')
  const [confirmPassword, setConfirmPassword] = React.useState('')
  const [passwordError, setPasswordError] = React.useState(false)
  const [passwordTouched, setPasswordTouched] = React.useState(false)
  const [confirmPasswordTouched, setConfirmPasswordTouched] =
    React.useState(false)
  useEffect(() => {
    if (!passwordTouched || !confirmPasswordTouched) {
      return
    } else if (password !== confirmPassword) {
      setPasswordError(translate('passwordsDoNotMatch'))
    } else if (password.length < 8) {
      setPasswordError(translate('passwordMustBeAtLeast8Characters'))
    } else if (password.length > 64) {
      setPasswordError(translate('passwordMustBeLessThan64Characters'))
    } else {
      setPasswordError(null)
    }
  }, [password, confirmPassword, passwordTouched, confirmPasswordTouched])
  const handleAction = isConfirmed => {
    if (!isConfirmed) {
      onClose(null)
      return
    }
    onClose(password)
  }
  return (
    <ResponsiveModal
      open={isOpen}
      onClose={onClose}
      size='lg'
      fullWidth={true}
      title={translate('changePassword')}
    >
      <Typography level='body-md' gutterBottom>
        {translate('pleaseEnterYourNewPassword')}
      </Typography>
      <FormControl>
        <Typography level='body2' alignSelf={'start'}>
          {translate('newPassword')}
        </Typography>
        <Input
          margin='normal'
          required
          fullWidth
          name='password'
          label={translate('password_8be3c9')}
          type='password'
          id='password'
          placeholder={translate('enterPassword864Characters')}
          value={password}
          onChange={e => {
            setPasswordTouched(true)
            setPassword(e.target.value)
          }}
        />
      </FormControl>

      <FormControl>
        <Typography level='body2' alignSelf={'start'}>
          {translate('confirmPassword')}
        </Typography>
        <Input
          margin='normal'
          required
          fullWidth
          name='confirmPassword'
          label={translate('confirmpassword')}
          type='password'
          id='confirmPassword'
          value={confirmPassword}
          onChange={e => {
            setConfirmPasswordTouched(true)
            setConfirmPassword(e.target.value)
          }}
        />

        <FormHelperText>{passwordError}</FormHelperText>
      </FormControl>
      <Box display={'flex'} justifyContent={'space-around'} mt={1}>
        <Button
          size='lg'
          disabled={passwordError != null}
          onClick={() => {
            handleAction(true)
          }}
          fullWidth
          sx={{
            mr: 1,
          }}
        >
          {translate('changePassword')}
        </Button>
        <Button
          size='lg'
          onClick={() => {
            handleAction(false)
          }}
          variant='outlined'
        >
          {translate('cancel')}
        </Button>
      </Box>
    </ResponsiveModal>
  )
}
export default PassowrdChangeModal

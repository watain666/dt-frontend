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
import { useEffect, useState } from 'react'
import { useResponsiveModal } from '../../../hooks/useResponsiveModal'
function CreateChildUserModal({ isOpen, onClose, onSuccess }) {
  useTranslation('app')
  const { ResponsiveModal } = useResponsiveModal()
  const [childName, setChildName] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  useEffect(() => {
    const newErrors = {}
    if (touched.childName) {
      if (!childName.trim()) {
        newErrors.childName = translate('subAccountNameIsRequired')
      } else if (childName.length < 2) {
        newErrors.childName = translate(
          'subAccountNameMustBeAtLeast2Characters',
        )
      } else if (childName.length > 20) {
        newErrors.childName = translate(
          'subAccountNameMustBeLessThan20Characters',
        )
      } else if (!/^[a-z.-]+$/.test(childName)) {
        newErrors.childName = translate(
          'subAccountNameCanOnlyContainLowercaseLettersDot',
        )
      }
    }
    if (touched.password) {
      if (!password) {
        newErrors.password = translate('passwordIsRequired')
      } else if (password.length < 8) {
        newErrors.password = translate('passwordMustBeBetween8And64Characters')
      } else if (password.length > 64) {
        newErrors.password = translate('passwordMustBeBetween8And64Characters')
      }
    }
    if (touched.confirmPassword) {
      if (password !== confirmPassword) {
        newErrors.confirmPassword = translate('passwordsDoNotMatch')
      }
    }
    if (touched.displayName && displayName.length > 50) {
      newErrors.displayName = translate('displayNameMustBeLessThan50Characters')
    }
    setErrors(newErrors)
  }, [childName, displayName, password, confirmPassword, touched])
  const handleSubmit = async () => {
    setTouched({
      childName: true,
      password: true,
      confirmPassword: true,
      displayName: true,
    })
    if (Object.keys(errors).length > 0) {
      return
    }
    setIsSubmitting(true)
    try {
      await onSuccess({
        childName: childName.trim(),
        displayName: displayName.trim() || childName.trim(),
        password,
      })
      handleClose()
    } catch (error) {
      console.error('Failed to create child user:', error)
    } finally {
      setIsSubmitting(false)
    }
  }
  const handleClose = () => {
    setChildName('')
    setDisplayName('')
    setPassword('')
    setConfirmPassword('')
    setErrors({})
    setTouched({})
    setIsSubmitting(false)
    onClose()
  }
  const isValid =
    Object.keys(errors).length === 0 &&
    childName.trim() &&
    password &&
    password === confirmPassword
  return (
    <ResponsiveModal open={isOpen} onClose={handleClose}>
      <Typography level='h4' mb={2}>
        {translate('createSubAccount')}
      </Typography>

      <Typography level='body-md' mb={3}>
        {translate('createANewSubAccountTheUserWillBe')}
      </Typography>

      <FormControl
        error={!!errors.childName}
        sx={{
          mb: 2,
        }}
      >
        <Typography level='body2' mb={1}>
          {translate('subAccountName')}
        </Typography>
        <Input
          required
          fullWidth
          id='childName'
          name='childName'
          placeholder={translate('enterSubAccountNameEGSarah')}
          value={childName}
          onChange={e => {
            setChildName(e.target.value)
            setTouched(prev => ({
              ...prev,
              childName: true,
            }))
          }}
        />
        {errors.childName && (
          <FormHelperText>{errors.childName}</FormHelperText>
        )}
      </FormControl>

      <FormControl
        error={!!errors.displayName}
        sx={{
          mb: 2,
        }}
      >
        <Typography level='body2' mb={1}>
          {translate('displayName_8d6b34')}
        </Typography>
        <Input
          fullWidth
          id='displayName'
          name='displayName'
          placeholder={translate('displayNameOptionalDefaultsToSubAccountName')}
          value={displayName}
          onChange={e => {
            setDisplayName(e.target.value)
            setTouched(prev => ({
              ...prev,
              displayName: true,
            }))
          }}
        />
        {errors.displayName && (
          <FormHelperText>{errors.displayName}</FormHelperText>
        )}
      </FormControl>

      <FormControl
        error={!!errors.password}
        sx={{
          mb: 2,
        }}
      >
        <Typography level='body2' mb={1}>
          {translate('password_7cc239')}
        </Typography>
        <Input
          required
          fullWidth
          name='password'
          type='password'
          id='password'
          placeholder={translate('enterPassword864Characters')}
          value={password}
          onChange={e => {
            setPassword(e.target.value)
            setTouched(prev => ({
              ...prev,
              password: true,
            }))
          }}
        />
        {errors.password && <FormHelperText>{errors.password}</FormHelperText>}
      </FormControl>

      <FormControl
        error={!!errors.confirmPassword}
        sx={{
          mb: 3,
        }}
      >
        <Typography level='body2' mb={1}>
          {translate('confirmPassword_0402b9')}
        </Typography>
        <Input
          required
          fullWidth
          name='confirmPassword'
          type='password'
          id='confirmPassword'
          placeholder={translate('confirmPassword_4a7c56')}
          value={confirmPassword}
          onChange={e => {
            setConfirmPassword(e.target.value)
            setTouched(prev => ({
              ...prev,
              confirmPassword: true,
            }))
          }}
        />
        {errors.confirmPassword && (
          <FormHelperText>{errors.confirmPassword}</FormHelperText>
        )}
      </FormControl>

      <Box display='flex' justifyContent='space-between' gap={2}>
        <Button
          size='lg'
          variant='outlined'
          onClick={handleClose}
          disabled={isSubmitting}
          sx={{
            flex: 1,
          }}
        >
          {translate('cancel')}
        </Button>
        <Button
          size='lg'
          onClick={handleSubmit}
          disabled={!isValid || isSubmitting}
          loading={isSubmitting}
          sx={{
            flex: 1,
          }}
        >
          {translate('createAccount')}
        </Button>
      </Box>
    </ResponsiveModal>
  )
}
export default CreateChildUserModal

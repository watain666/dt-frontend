import { useTranslation } from 'react-i18next'
import { translate } from '../../../i18n/translate'
import {
  Box,
  Button,
  Card,
  CircularProgress,
  FormControl,
  FormLabel,
  Input,
  Option,
  Select,
  Typography,
} from '@mui/joy'
import { data } from 'autoprefixer'
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useResponsiveModal } from '../../../hooks/useResponsiveModal'
import { CheckUserDeletion, DeleteUser } from '../../../utils/Fetcher'
function UserDeletionModal({ isOpen, onClose, userProfile }) {
  useTranslation('app')
  const { ResponsiveModal } = useResponsiveModal()
  const Navigate = useNavigate()
  const [step, setStep] = useState(1) // 1: Warning, 2: Transfer, 3: Confirm
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [transferOptions, setTransferOptions] = useState([])
  const [circlesRequiringTransfer, setCirclesRequiringTransfer] = useState([])
  const [availableMembers, setAvailableMembers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const resetModal = useCallback(() => {
    setStep(1)
    setPassword('')
    setConfirmation('')
    setTransferOptions([])
    setCirclesRequiringTransfer([])
    setAvailableMembers([])
    setError('')
  }, [])
  const handleClose = useCallback(
    success => {
      resetModal()
      onClose(success)
    },
    [onClose, resetModal],
  )
  const checkDeletionRequirements = async () => {
    if (password.trim() === '') {
      setError(translate('pleaseEnterYourPasswordToContinue'))
      return
    }
    setLoading(true)
    setError('')
    try {
      const response = await CheckUserDeletion(password)
      const data = await response.json()
      if (response.ok) {
        if (data.requiresTransfer && data.circles) {
          setCirclesRequiringTransfer(data.circles)
          setAvailableMembers(data.availableMembers || [])
          setStep(2)
        } else {
          setStep(3)
        }
      } else {
        setError(data.error || translate('failedToCheckDeletionRequirements'))
      }
    } catch (err) {
      setError(data.error || translate('failedToCheckDeletionRequirements'))
    } finally {
      setLoading(false)
    }
  }
  const handleTransferSelection = (circleId, newOwnerId, newOwnerName) => {
    setTransferOptions(prev => {
      const existing = prev.find(t => t.circleId === circleId)
      if (existing) {
        return prev.map(t =>
          t.circleId === circleId
            ? {
                ...t,
                newOwnerId,
                newOwnerName,
              }
            : t,
        )
      } else {
        return [
          ...prev,
          {
            circleId,
            newOwnerId,
            newOwnerName,
          },
        ]
      }
    })
  }
  const proceedToConfirmation = () => {
    if (circlesRequiringTransfer.length === transferOptions.length) {
      setStep(3)
    }
  }
  const executeUserDeletion = async () => {
    if (password.trim() === '' || confirmation !== 'DELETE') {
      setError(translate('pleaseEnterYourPasswordAndTypeDELETEToConfirm'))
      return
    }
    setLoading(true)
    setError('')
    try {
      const response = await DeleteUser(password, confirmation, transferOptions)
      const data = await response.json()
      console.log(response)
      if (response.status === 200) {
        // Clear authentication tokens
        localStorage.removeItem('ca_token')
        localStorage.removeItem('ca_expiration')
        Navigate('/login', {
          replace: true,
        })
        handleClose(true)
        // Redirect to login or home page after successful deletion
      } else {
        setError(data.message || translate('failedToDeleteAccount'))
      }
    } catch (err) {
      setError(translate('failedToDeleteAccount'))
    } finally {
      setLoading(false)
    }
  }

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = event => {
      if (!isOpen) return
      if (event.key === 'Escape') {
        event.preventDefault()
        handleClose(false)
        return
      }
    }
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown)
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, handleClose])
  const renderWarningStep = () => (
    <>
      <Typography level='h4' mb={2} color='danger'>
        {translate('deleteAccount')}
      </Typography>

      <Typography level='body-md' mb={2}>
        <strong>{translate('thisActionCannotBeUndone')}</strong>{' '}
        {translate('deletingYourAccountWillPermanentlyRemove')}
      </Typography>

      <Box mb={3}>
        <Typography level='body-sm' mb={1}>
          {translate('yourUserProfileAndAuthenticationData')}
        </Typography>
        <Typography level='body-sm' mb={1}>
          {translate('allYourChoresChoreHistoryAndTimeTrackingSessions')}
        </Typography>
        <Typography level='body-sm' mb={1}>
          {translate('apiTokensMFASessionsAndPasswordResetTokens')}
        </Typography>
        <Typography level='body-sm' mb={1}>
          {translate('storageFilesAndUsageData')}
        </Typography>
        <Typography level='body-sm' mb={1}>
          {translate('pointsHistoryAndNotifications')}
        </Typography>
        <Typography level='body-sm' mb={1}>
          {translate('circleMembershipsAndRelationships')}
        </Typography>
      </Box>

      <FormControl
        sx={{
          mb: 2,
        }}
      >
        <FormLabel>{translate('enterYourPasswordToContinue')}</FormLabel>
        <Input
          type='password'
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder={translate('enterYourPassword')}
        />
      </FormControl>

      {error && (
        <Typography level='body-sm' color='danger' mb={2}>
          {error}
        </Typography>
      )}

      <Box display='flex' justifyContent='space-between' mt={3} gap={2}>
        <Button variant='outlined' onClick={() => handleClose(false)} fullWidth>
          {translate('cancel')}
        </Button>
        <Button
          color='danger'
          onClick={checkDeletionRequirements}
          loading={loading}
          disabled={!password}
          fullWidth
        >
          {translate('continue')}
        </Button>
      </Box>
    </>
  )
  const renderTransferStep = () => (
    <>
      <Typography level='h4' mb={2} color='warning'>
        {translate('circleOwnershipTransferRequired')}
      </Typography>

      <Typography level='body-md' mb={3}>
        {translate('youOwnCirclesThatRequireOwnershipTransferBeforeDeletion')}
      </Typography>

      {circlesRequiringTransfer.map(circle => (
        <Card
          key={circle.id}
          sx={{
            mb: 2,
            p: 2,
          }}
        >
          <Typography level='title-sm' mb={1}>
            {translate('circle')} {circle.name}
          </Typography>
          <FormControl>
            <FormLabel>{translate('newOwner')}</FormLabel>
            <Select
              placeholder={translate('selectNewOwner')}
              value={
                transferOptions.find(t => t.circleId === circle.id)
                  ?.newOwnerId || ''
              }
              onChange={(_, value) => {
                const member = availableMembers.find(m => m.id === value)
                if (member) {
                  handleTransferSelection(circle.id, value, member.displayName)
                }
              }}
            >
              {availableMembers
                .filter(member => circle.members.includes(member.id))
                .map(member => (
                  <Option key={member.id} value={member.id}>
                    {member.displayName}
                  </Option>
                ))}
            </Select>
          </FormControl>
        </Card>
      ))}

      <Box display='flex' justifyContent='space-between' mt={3} gap={2}>
        <Button variant='outlined' onClick={() => handleClose(false)} fullWidth>
          {translate('cancel')}
        </Button>
        <Button
          color='primary'
          onClick={proceedToConfirmation}
          disabled={circlesRequiringTransfer.length !== transferOptions.length}
          fullWidth
        >
          {translate('continue')}
        </Button>
      </Box>
    </>
  )
  const renderConfirmationStep = () => (
    <>
      <Typography level='h4' mb={2} color='danger'>
        {translate('finalConfirmation')}
      </Typography>

      <Typography level='body-md' mb={3}>
        {translate('pleaseEnterYourPasswordAndType')}{' '}
        <strong>{translate('delete_d6f563')}</strong>{' '}
        {translate('toConfirmAccountDeletion')}
      </Typography>
      <Typography level='body-sm' mb={2}>
        {translate('onSuccessfulDeletionYouWillBeLoggedOutAnd')}
      </Typography>

      <FormControl
        sx={{
          mb: 2,
        }}
      >
        <FormLabel>{translate('password_8be3c9')}</FormLabel>
        <Input
          type='password'
          value={password}
          onChange={e => setPassword(e.target.value)}
          placeholder={translate('enterYourPassword')}
        />
      </FormControl>

      <FormControl
        sx={{
          mb: 3,
        }}
      >
        <FormLabel>{translate('typeDELETEToConfirm')}</FormLabel>
        <Input
          value={confirmation}
          onChange={e => setConfirmation(e.target.value)}
          placeholder={translate('delete_d6f563')}
        />
      </FormControl>

      {error && (
        <Typography level='body-sm' color='danger' mb={2}>
          {error}
        </Typography>
      )}

      <Box display='flex' justifyContent='space-between' gap={2}>
        <Button variant='outlined' onClick={() => handleClose(false)} fullWidth>
          {translate('cancel')}
        </Button>
        <Button
          color='danger'
          onClick={executeUserDeletion}
          loading={loading}
          disabled={!password || confirmation !== 'DELETE'}
          fullWidth
        >
          {translate('deleteAccount')}
        </Button>
      </Box>
    </>
  )
  const renderStep = () => {
    switch (step) {
      case 1:
        return renderWarningStep()
      case 2:
        return renderTransferStep()
      case 3:
        return renderConfirmationStep()
      default:
        return renderWarningStep()
    }
  }
  return (
    <ResponsiveModal
      open={isOpen}
      onClose={() => handleClose(false)}
      size='lg'
      fullWidth={true}
      title={translate('deleteAccount')}
    >
      {loading && step === 1 ? (
        <Box
          display='flex'
          justifyContent='center'
          alignItems='center'
          minHeight={200}
        >
          <CircularProgress />
        </Box>
      ) : (
        renderStep()
      )}
    </ResponsiveModal>
  )
}
export default UserDeletionModal

import { useTranslation } from 'react-i18next'
import { translate } from '../../../i18n/translate'
import { Box, Button, Typography } from '@mui/joy'
import { useResponsiveModal } from '../../../hooks/useResponsiveModal'
const NativeCancelSubscriptionModal = ({ isOpen, onClose }) => {
  useTranslation('app')
  const { ResponsiveModal } = useResponsiveModal()
  return (
    <ResponsiveModal open={isOpen} onClose={onClose} size='md' fullWidth>
      <Typography
        level='h4'
        sx={{
          mb: 2,
        }}
      >
        {translate('cancelSubscription')}
      </Typography>
      <Box
        sx={{
          p: 2,
        }}
      >
        <Typography level='body-md' mb={3}>
          {translate('toCancelYourSubscriptionPleaseFollowTheInstructionsFor')}
        </Typography>

        <Box mb={3}>
          <Typography level='title-md' mb={2} color='primary'>
            {translate('forIOSIPhoneIPad')}
          </Typography>
          <Typography level='body-sm' mb={1}>
            {translate('text1OpenThe')} <strong>{translate('settings')}</strong>{' '}
            {translate('appOnYourDevice')}
          </Typography>
          <Typography level='body-sm' mb={1}>
            {translate('text2TapYourNameAtTheTopOfThe')}
          </Typography>
          <Typography level='body-sm' mb={1}>
            {translate('text3Tap')}{' '}
            <strong>{translate('subscriptions')}</strong>
          </Typography>
          <Typography level='body-sm' mb={1}>
            {translate('text4FindAndTap')} <strong>Donetick</strong>
          </Typography>
          <Typography level='body-sm' mb={2}>
            {translate('text5Tap')}{' '}
            <strong>{translate('cancelSubscription')}</strong>
          </Typography>
          <Typography level='body-sm' mb={2} color='warning'>
            <strong>{translate('note_83423c')}</strong>{' '}
            {translate('ifYouSubscribedThroughIOSAndAreUsingThe')}
          </Typography>
        </Box>

        <Box mb={3}>
          <Typography level='title-md' mb={2} color='primary'>
            {translate('forAndroid')}
          </Typography>
          <Typography level='body-sm' mb={1}>
            {translate('text1OpenThe')}{' '}
            <strong>{translate('googlePlayStore')}</strong> {translate('app')}
          </Typography>
          <Typography level='body-sm' mb={1}>
            {translate('text2TapTheProfileIconInTheTopRight')}
          </Typography>
          <Typography level='body-sm' mb={1}>
            {translate('text3Tap')}{' '}
            <strong>{translate('paymentsSubscriptions')}</strong>
          </Typography>
          <Typography level='body-sm' mb={1}>
            {translate('text4Tap')}{' '}
            <strong>{translate('subscriptions')}</strong>
          </Typography>
          <Typography level='body-sm' mb={1}>
            {translate('text5FindAndTap')} <strong>Donetick</strong>
          </Typography>
          <Typography level='body-sm' mb={2}>
            {translate('text6Tap')}{' '}
            <strong>{translate('cancelSubscription_6d7f05')}</strong>
          </Typography>
          <Typography level='body-sm' mb={2} color='warning'>
            <strong>{translate('note_83423c')}</strong>{' '}
            {translate('ifYouSubscribedThroughGooglePlayAndAreUsing')}
          </Typography>
        </Box>

        <Box mb={3}>
          <Typography level='title-md' mb={2} color='primary'>
            {translate('forWebDesktopSubscriptions')}
          </Typography>
          <Typography level='body-sm' mb={2}>
            {translate('ifYouOriginallySubscribedThroughOurWebsiteOrDesktop')}
          </Typography>
          <Typography level='body-sm' mb={2} color='warning'>
            <strong>{translate('important')}</strong>{' '}
            {translate('youMustCancelYourSubscriptionThroughTheSamePlatform')}
          </Typography>
        </Box>

        <Typography level='body-sm' mb={3} color='neutral'>
          {translate('yourSubscriptionWillRemainActiveUntilTheEndOf')}
        </Typography>

        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <Button size='lg' onClick={onClose} variant='outlined' fullWidth>
            {translate('iLlCancelFromMyAppStore')}
          </Button>
          <Button
            size='lg'
            onClick={() => onClose('desktop')}
            variant='solid'
            color='danger'
            fullWidth
          >
            {translate('iSubscribedViaDesktopCancelNow')}
          </Button>
          <Button size='lg' onClick={onClose} fullWidth>
            {translate('dismiss')}
          </Button>
        </Box>
      </Box>
    </ResponsiveModal>
  )
}
export default NativeCancelSubscriptionModal

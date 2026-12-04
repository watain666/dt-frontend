/* eslint-disable react/jsx-key */
import { CheckRounded } from '@mui/icons-material'
import { Container, Typography } from '@mui/joy'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'

import { translate } from '../../i18n/translate'
const PricingSection = () => {
  useTranslation('app')
  const navigate = useNavigate()
  const FEATURES_FREE = [
    [translate('createTasksAndChores'), <CheckRounded color='primary' />],
    [translate('limitedTaskHistory'), <CheckRounded color='primary' />],
    [translate('circleUpToTwoMembers'), <CheckRounded color='primary' />],
  ]
  const FEATURES_PREMIUM = [
    [translate('allBasicFeatures'), <CheckRounded color='primary' />],
    [translate('hostedOnDoneTickServers'), <CheckRounded color='primary' />],
    [translate('upTo8CircleMembers'), <CheckRounded color='primary' />],
    [
      translate('notificationThroughTelegramDiscordComingSoon'),
      <CheckRounded color='primary' />,
    ],
    [translate('unlimitedHistory'), <CheckRounded color='primary' />],
    [
      translate('allCircleMembersGetTheSameFeaturesAsThe'),
      <CheckRounded color='primary' />,
    ],
  ]
  const FEATURES_YEARLY = [
    // ['All Basic Features', <CheckRounded color='primary' />],
    // ['Up to 8 Circle Members', <CheckRounded color='primary' />],
    [
      translate('notificationThroughTelegramBot'),
      <CheckRounded color='primary' />,
    ],
    [
      translate('customWebhookAPIIntegration'),
      <CheckRounded color='primary' />,
    ],
    [translate('unlimitedHistory'), <CheckRounded color='primary' />],
    [translate('prioritySupport'), <CheckRounded color='primary' />],
  ]
  const PRICEITEMS = [
    {
      title: translate('basic'),
      description: translate('hostedOnDonetickServersSupportsUpTo2Circle'),
      price: 0,
      previousPrice: 0,
      interval: 'month',
      discount: false,
      features: FEATURES_FREE,
    },
    {
      title: 'Plus',
      // 'Supports up to 8 circle members and includes all the features of the Basic plan.',
      description: translate('hostedOnDonetickServersSupportsUpTo8Circle'),
      price: 30.0,
      //   previousPrice: 76.89,
      interval: 'year',
      //   discount: true,
      features: FEATURES_YEARLY,
    },
  ]
  return (
    <Container
      sx={{
        textAlign: 'center',
        mb: 2,
      }}
      maxWidth={'lg'}
      id='pricing-tiers'
    >
      <Typography level='h4' mt={2} mb={2}>
        {translate('pricing')}
      </Typography>
      <Container
        maxWidth={'sm'}
        sx={{
          mb: 8,
        }}
      >
        <Typography level='body-md' color='neutral'>
          {translate('chooseThePlanThatWorksBestForYou')}
        </Typography>
      </Container>
    </Container>
  )
}
export default PricingSection

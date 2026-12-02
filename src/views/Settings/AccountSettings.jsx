import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
import { Capacitor } from '@capacitor/core'
import { Box, Button, Typography } from '@mui/joy'
import { Purchases } from '@revenuecat/purchases-capacitor'
import { useQueryClient } from '@tanstack/react-query'
import moment from 'moment'
import { useEffect, useState } from 'react'
import SubscriptionModal from '../../components/SubscriptionModal'
import { useLocalization } from '../../contexts/LocalizationContext'
import { useUserProfile } from '../../queries/UserQueries'
import { useNotification } from '../../service/NotificationProvider'
import { CancelSubscription, UpdatePassword } from '../../utils/Fetcher'
import NativeCancelSubscriptionModal from '../Modals/Inputs/NativeCancelSubscriptionModal'
import PassowrdChangeModal from '../Modals/Inputs/PasswordChangeModal'
import UserDeletionModal from '../Modals/Inputs/UserDeletionModal'
import SettingsLayout from './SettingsLayout'
const AccountSettings = () => {
  useTranslation('app')
  const { data: userProfile } = useUserProfile()
  const queryClient = useQueryClient()
  const { showNotification } = useNotification()
  const { fmt } = useLocalization()
  const [changePasswordModal, setChangePasswordModal] = useState(false)
  const [subscriptionModal, setSubscriptionModal] = useState(false)
  const [userDeletionModal, setUserDeletionModal] = useState(false)
  const [nativeCancelModal, setNativeCancelModal] = useState(false)
  useEffect(() => {
    async function configurePurchases() {
      if (Capacitor.isNativePlatform() && userProfile) {
        await Purchases.configure({
          apiKey:
            Capacitor.getPlatform() === 'ios'
              ? import.meta.env.VITE_REACT_APP_REVENUECAT_API_KEY_IOS
              : import.meta.env.VITE_REACT_APP_REVENUECAT_API_KEY_ANDROID,
          appUserID: String(userProfile?.id),
        })
      }
    }
    configurePurchases()
  }, [userProfile])
  const getSubscriptionDetails = () => {
    if (userProfile?.subscription === 'active') {
      return translate('youAreCurrentlySubscribedToThePlusPlanYour', {
        value1: fmt.date(userProfile?.expiration),
      })
    } else if (userProfile?.subscription === 'cancelled') {
      return translate('youHaveCancelledYourSubscriptionYourAccountWillBe', {
        value1: fmt.date(userProfile?.expiration),
      })
    } else {
      return translate('youAreCurrentlyOnTheFreePlanUpgradeTo')
    }
  }
  const getSubscriptionStatus = () => {
    if (userProfile?.subscription === 'active') {
      return `Plus`
    } else if (userProfile?.subscription === 'cancelled') {
      if (moment().isBefore(userProfile?.expiration)) {
        return translate('plusUntil', {
          value1: fmt.date(userProfile?.expiration),
        })
      }
      return translate('free')
    } else {
      return translate('free')
    }
  }
  if (!userProfile) {
    return (
      <SettingsLayout title={translate('accountSettings')}>
        <div>{translate('loading')}</div>
      </SettingsLayout>
    )
  }
  return (
    <SettingsLayout title={translate('accountSettings')}>
      <div className='grid gap-4'>
        <Typography level='body-md'>
          {translate('changeYourAccountSettingsTypeOrUpdateYourPassword')}
        </Typography>
        <Typography level='title-md' mb={-1}>
          {translate('accountType')} {getSubscriptionStatus()}
        </Typography>
        <Typography level='body-sm'>{getSubscriptionDetails()}</Typography>
        <Box>
          <Button
            sx={{
              width: '110px',
              mb: 1,
            }}
            disabled={
              userProfile?.subscription === 'active' ||
              (moment(userProfile?.expiration).isAfter(moment()) &&
                userProfile?.subscription !== 'cancelled')
            }
            onClick={async () => {
              if (Capacitor.isNativePlatform()) {
                try {
                  const { RevenueCatUI } = await import(
                    '@revenuecat/purchases-capacitor-ui'
                  )
                  const offering = await Purchases.getOfferings()
                  await RevenueCatUI.presentPaywall({
                    offering: offering.current,
                  })
                  const { customerInfo } = await Purchases.getCustomerInfo()
                  if (customerInfo.entitlements.active['Donetick Plus']) {
                    queryClient.invalidateQueries(['userProfile'])
                    queryClient.refetchQueries(['userProfile'])
                    showNotification({
                      type: 'success',
                      message: translate(
                        'purchaseSuccessfulPleaseRestartTheAppToAccessPlus',
                      ),
                    })
                  }
                } catch (error) {
                  console.log('Purchase error:', error)
                  if (error.code === '1') {
                    return
                  } else if (error.code === '2') {
                    showNotification({
                      type: 'error',
                      message: translate(
                        'storeConnectionIssuePleaseCheckYourNetworkAndTry',
                      ),
                    })
                  } else if (error.code === '3') {
                    showNotification({
                      type: 'error',
                      message: translate(
                        'purchasesAreNotAllowedOnThisDevicePleaseCheck',
                      ),
                    })
                  } else if (error.code === '4') {
                    showNotification({
                      type: 'error',
                      message: translate(
                        'thisSubscriptionIsNotAvailablePleaseTryAgainLater',
                      ),
                    })
                  } else if (error.code === '5') {
                    showNotification({
                      type: 'error',
                      message: translate(
                        'thisPurchaseHasAlreadyBeenProcessedIfYouBelieve',
                      ),
                    })
                  } else if (error.code === '6') {
                    showNotification({
                      type: 'error',
                      message: translate(
                        'purchaseReceiptMissingPleaseTryPurchasingAgain',
                      ),
                    })
                  } else if (error.code === '7') {
                    showNotification({
                      type: 'error',
                      message: translate(
                        'networkErrorPleaseCheckYourConnectionAndTryAgain',
                      ),
                    })
                  } else if (error.code === '8') {
                    showNotification({
                      type: 'error',
                      message: translate(
                        'invalidPurchaseReceiptPleaseContactSupportIfThisPersists',
                      ),
                    })
                  } else if (error.code === '9') {
                    showNotification({
                      type: 'warning',
                      message: translate(
                        'paymentIsPendingApprovalYouWillReceiveAccessOnce',
                      ),
                    })
                  } else {
                    console.error('Unexpected purchase error:', error)
                    console.error('Error occurred in purchase flow')
                    showNotification({
                      type: 'error',
                      message: translate(
                        'purchaseFailedPleaseTryAgainOrContactSupport',
                        {
                          value1:
                            error.message || translate('unknownError_e5fd9a'),
                        },
                      ),
                    })
                  }
                }
              } else {
                setSubscriptionModal(true)
              }
            }}
          >
            {translate('upgrade')}
          </Button>

          {userProfile?.subscription === 'active' && (
            <Button
              sx={{
                width: '110px',
                mb: 1,
                ml: 1,
              }}
              variant='outlined'
              color='danger'
              onClick={() => {
                setNativeCancelModal(true)
              }}
            >
              {translate('cancel')}
            </Button>
          )}
        </Box>
        {import.meta.env.VITE_IS_SELF_HOSTED === 'true' && (
          <Box>
            <Typography level='title-md' mb={1}>
              {translate('password_803280')}
            </Typography>
            <Typography mb={1} level='body-sm'></Typography>
            <Button
              variant='soft'
              onClick={() => {
                setChangePasswordModal(true)
              }}
            >
              {translate('changePassword')}
            </Button>
            {changePasswordModal ? (
              <PassowrdChangeModal
                isOpen={changePasswordModal}
                onClose={password => {
                  if (password) {
                    UpdatePassword(password).then(resp => {
                      if (resp.ok) {
                        showNotification({
                          type: 'success',
                          message: translate('passwordChangedSuccessfully'),
                        })
                      } else {
                        showNotification({
                          type: 'error',
                          message: translate('passwordChangeFailed'),
                        })
                      }
                    })
                  }
                  setChangePasswordModal(false)
                }}
              />
            ) : null}
          </Box>
        )}

        <Box>
          <Typography level='title-md' mb={1} color='danger'>
            {translate('dangerZone')}
          </Typography>
          <Typography level='body-sm' mb={2} color='neutral'>
            {translate('onceYouDeleteYourAccountThereIsNoGoing')}
          </Typography>
          <Button
            variant='outlined'
            color='danger'
            onClick={() => setUserDeletionModal(true)}
          >
            {translate('deleteAccount')}
          </Button>
        </Box>
      </div>

      <SubscriptionModal
        open={subscriptionModal}
        onClose={() => setSubscriptionModal(false)}
      />

      <UserDeletionModal
        isOpen={userDeletionModal}
        onClose={success => {
          setUserDeletionModal(false)
          if (success) {
            showNotification({
              type: 'success',
              message: translate('accountDeletedSuccessfully'),
            })
          }
        }}
        userProfile={userProfile}
      />

      <NativeCancelSubscriptionModal
        isOpen={nativeCancelModal}
        onClose={action => {
          setNativeCancelModal(false)
          if (action === 'desktop') {
            CancelSubscription().then(resp => {
              if (resp.ok) {
                showNotification({
                  type: 'success',
                  message: translate('subscriptionCancelled'),
                })
                window.location.reload()
              } else {
                showNotification({
                  type: 'error',
                  message: translate('failedToCancelSubscription'),
                })
              }
            })
          }
        }}
      />
    </SettingsLayout>
  )
}
export default AccountSettings

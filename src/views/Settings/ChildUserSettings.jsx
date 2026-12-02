import { getLocale } from '../../i18n/translate'
import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import PersonAddIcon from '@mui/icons-material/PersonAdd'
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  IconButton,
  Typography,
} from '@mui/joy'
import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import useConfirmationModal from '../../hooks/useConfirmationModal'
import { useChildUsers, useUserProfile } from '../../queries/UserQueries'
import { useNotification } from '../../service/NotificationProvider'
import {
  CreateChildUser,
  DeleteChildUser,
  UpdateChildPassword,
} from '../../utils/Fetcher'
import { isPlusAccount } from '../../utils/Helpers'
import ConfirmationModal from '../Modals/Inputs/ConfirmationModal'
import CreateChildUserModal from '../Modals/Inputs/CreateChildUserModal'
import PasswordChangeModal from '../Modals/Inputs/PasswordChangeModal'
import SettingsLayout from './SettingsLayout'
const ChildUserSettings = () => {
  useTranslation('app')
  const { data: userProfile } = useUserProfile()
  const { data: childUsers, isLoading, refetch } = useChildUsers()
  const { showNotification } = useNotification()
  const queryClient = useQueryClient()
  const { confirmModalConfig, showConfirmation } = useConfirmationModal()
  const [createModalOpen, setCreateModalOpen] = useState(false)
  const [passwordModalOpen, setPasswordModalOpen] = useState(false)
  const [selectedChildId, setSelectedChildId] = useState(null)
  const [deletingChildId, setDeletingChildId] = useState(null)

  // Check if user is a parent (not a child user)
  const isParentUser = userProfile?.userType === 0 && !userProfile?.parentUserId
  const handleCreateChild = async childData => {
    try {
      const response = await CreateChildUser(
        childData.childName,
        childData.displayName,
        childData.password,
      )
      if (response.ok) {
        const result = await response.json()
        showNotification({
          type: 'success',
          message: translate('childAccountCreatedSuccessfully', {
            value1: result.res.displayName,
          }),
        })
        refetch()
        queryClient.invalidateQueries(['childUsers'])
      } else {
        const error = await response.json()
        throw new Error(error.error || translate('failedToCreateChildUser'))
      }
    } catch (error) {
      showNotification({
        type: 'error',
        message: translate('failedToCreateChildAccount', {
          value1: error.message,
        }),
      })
      throw error
    }
  }
  const handleUpdatePassword = async newPassword => {
    if (!selectedChildId || !newPassword) return
    try {
      const response = await UpdateChildPassword(selectedChildId, newPassword)
      if (response.ok) {
        showNotification({
          type: 'success',
          message: translate('childPasswordUpdatedSuccessfully'),
        })
      } else {
        const error = await response.json()
        throw new Error(
          error.error || translate('failedToUpdatePassword_783304'),
        )
      }
    } catch (error) {
      showNotification({
        type: 'error',
        message: translate('failedToUpdatePassword', {
          value1: error.message,
        }),
      })
    }
  }
  const handleDeleteChild = async (childId, childName) => {
    showConfirmation(
      translate('areYouSureYouWantToDeleteTheChild', {
        value1: childName,
      }),
      translate('deleteSubAccount'),
      async () => {
        setDeletingChildId(childId)
        try {
          const response = await DeleteChildUser(childId)
          if (response.ok) {
            showNotification({
              type: 'success',
              message: translate('subAccountDeletedSuccessfully', {
                value1: childName,
              }),
            })
            refetch()
            queryClient.invalidateQueries(['childUsers'])
          } else {
            const error = await response.json()
            throw new Error(error.error || translate('failedToDeleteSubUser'))
          }
        } catch (error) {
          showNotification({
            type: 'error',
            message: translate('failedToDeleteSubAccount', {
              value1: error.message,
            }),
          })
        } finally {
          setDeletingChildId(null)
        }
      },
      translate('delete'),
      translate('cancel'),
      'danger',
    )
  }
  if (!isParentUser) {
    return (
      <SettingsLayout title={translate('subAccountManagement')}>
        <Typography level='body-md' color='warning'>
          {translate('onlyPrimaryUsersCanManageSubAccounts')}
        </Typography>
      </SettingsLayout>
    )
  }
  return (
    <SettingsLayout title={translate('managedAccounts')}>
      <div className='grid gap-4'>
        <Typography level='body-md'>
          {translate('manageSubAccountsSubAccountUsersCanLogIn')}
        </Typography>
        {!isPlusAccount(userProfile) && (
          <Typography
            level='body-sm'
            color='warning'
            sx={{
              mt: 1,
            }}
          >
            {translate('subAccountLimitedTo1OnFreePlanUpgrade')}
          </Typography>
        )}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography level='title-lg'>
            {translate('subAccounts')}
            {childUsers?.length || 0})
          </Typography>
          <Button
            startDecorator={<PersonAddIcon />}
            onClick={() => setCreateModalOpen(true)}
          >
            {translate('addSubAccount')}
          </Button>
        </Box>

        {isLoading ? (
          <Typography>{translate('loadingSubAccounts')}</Typography>
        ) : childUsers?.length === 0 ? (
          <Card
            variant='soft'
            sx={{
              textAlign: 'center',
              py: 4,
            }}
          >
            <CardContent>
              <Typography level='title-md' mb={1}>
                {translate('noSubAccounts')}
              </Typography>
              <Typography level='body-sm' mb={3}>
                {translate('createSubAccountsSoTeamMembersCanLogIn')}
              </Typography>
              <Button
                startDecorator={<PersonAddIcon />}
                onClick={() => setCreateModalOpen(true)}
              >
                {translate('addYourFirstSubAccount')}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className='grid gap-3'>
            {childUsers?.map(child => (
              <Card key={child.id} variant='outlined'>
                <CardContent>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 2,
                    }}
                  >
                    <Avatar size='lg'>
                      {child.displayName?.[0]?.toUpperCase() ||
                        child.username?.[0]?.toUpperCase()}
                    </Avatar>

                    <Box
                      sx={{
                        flex: 1,
                      }}
                    >
                      <Typography level='title-md'>
                        {child.displayName || child.username}
                      </Typography>
                      <Typography level='body-sm' color='neutral'>
                        {translate('username_17dfb0')} {child.username}
                      </Typography>
                      <Typography level='body-xs' color='neutral'>
                        {translate('created_0c78da')}{' '}
                        {new Date(child.createdAt).toLocaleDateString(
                          getLocale(),
                        )}
                      </Typography>
                    </Box>

                    <Box
                      sx={{
                        display: 'flex',
                        gap: 1,
                      }}
                    >
                      <IconButton
                        size='sm'
                        variant='soft'
                        onClick={() => {
                          setSelectedChildId(child.id)
                          setPasswordModalOpen(true)
                        }}
                        title={translate('changePassword')}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        size='sm'
                        variant='soft'
                        color='danger'
                        onClick={() =>
                          handleDeleteChild(
                            child.id,
                            child.displayName || child.username,
                          )
                        }
                        loading={deletingChildId === child.id}
                        title={translate('deleteAccount')}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Divider
          sx={{
            my: 2,
          }}
        />

        <Box>
          <Typography level='title-md' mb={2}>
            {translate('howManagedAccountsWork')}
          </Typography>
          <Typography level='body-sm' mb={1}>
            {translate('managedAccountsCreatedByThePrimaryUserTheseSpecific')}
          </Typography>
          <Typography level='body-sm' mb={1}>
            {translate('subAccountsCanLogInWithTheirOwnUsername')}
          </Typography>
          <Typography level='body-sm' mb={1}>
            {translate(
              'managedAccountsCanCompleteTasksButHaveLimitedAdministrative',
            )}
          </Typography>
          <Typography level='body-sm'>
            {translate('managedAccountsAutomaticallyAddedToYourCircle')}
          </Typography>
        </Box>
      </div>

      <CreateChildUserModal
        isOpen={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSuccess={handleCreateChild}
      />

      <PasswordChangeModal
        isOpen={passwordModalOpen}
        onClose={newPassword => {
          if (newPassword) {
            handleUpdatePassword(newPassword)
          }
          setPasswordModalOpen(false)
          setSelectedChildId(null)
        }}
      />

      <ConfirmationModal config={confirmModalConfig} />
    </SettingsLayout>
  )
}
export default ChildUserSettings

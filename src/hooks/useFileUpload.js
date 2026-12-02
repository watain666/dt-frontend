import { translate } from '../i18n/translate'
import imageCompression from 'browser-image-compression'
import { useCallback } from 'react'
import { useUserProfile } from '../queries/UserQueries'
import { useNotification } from '../service/NotificationProvider'
import { apiClient } from '../utils/ApiClient'
import { isPlusAccount, resolvePhotoURL } from '../utils/Helpers'
export const useFileUpload = ({
  entityType = 'chore_attachment',
  entityId,
  draftId,
} = {}) => {
  const { showError } = useNotification()
  const { data: userProfile } = useUserProfile()
  const uploadFile = useCallback(
    async file => {
      if (!isPlusAccount(userProfile)) {
        showError({
          title: translate('plusFeature'),
          message: translate('imageUploadsAreNotAvailableInTheBasicPlan'),
        })
        return null
      }
      try {
        const compressionOptions = {
          maxSizeMB: entityType === 'profile' ? 0.5 : 1,
          maxWidthOrHeight: entityType === 'profile' ? 320 : 1200,
          useWebWorker: true,
          fileType: 'image/jpeg',
        }
        const compressedFile = await imageCompression(file, compressionOptions)
        const compressedJpegFile = new File(
          [compressedFile],
          `${file.name.split('.')[0]}.jpg`,
          {
            type: 'image/jpeg',
          },
        )
        const formData = new FormData()
        formData.append('file', compressedJpegFile)
        formData.append('entityType', entityType)
        if (entityId) formData.append('entityId', String(entityId))
        if (draftId) formData.append('draftId', draftId)
        const response = await apiClient.upload('/assets/chore', formData)
        if (response.status === 507) {
          showError({
            title: translate('storageQuotaExceeded'),
            message: translate('youHaveExceededYourQuotaForUploadingFiles'),
          })
          return null
        } else if (response.status === 413) {
          showError({
            title: translate('fileTooLarge'),
            message: translate('theFileYouAreTryingToUploadIsToo'),
          })
          return null
        } else if (response.status === 403 && !isPlusAccount(userProfile)) {
          showError({
            title: translate('upgradeRequired'),
            message: translate('imageUploadsAreOnlyAvailableForPlusAccounts'),
          })
          return null
        } else if (response.status === 403) {
          showError({
            title: translate('permissionDenied'),
            message: translate('youDoNotHavePermissionToUploadFiles'),
          })
          return null
        } else if (!response.ok) {
          showError({
            title: translate('uploadFailed'),
            message: translate('failedToUploadImage'),
          })
          return null
        }
        const data = await response.json()
        // url is fetchable now; path is the stable storage key used to
        // re-sign, delete, and cache the file later.
        return {
          url: resolvePhotoURL(data.sign || data.url),
          path: data.path,
          fileName: data.file_name || file.name,
          sizeBytes: data.size_bytes,
        }
      } catch {
        showError({
          title: translate('uploadFailed'),
          message: translate('anErrorOccurredWhileProcessingTheImage'),
        })
        return null
      }
    },
    [entityType, entityId, draftId, showError, userProfile],
  )
  return {
    uploadFile,
    isPlus: isPlusAccount(userProfile),
  }
}

import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
import { Box, Button, FormLabel, Input } from '@mui/joy'
import moment from 'moment'
import { useEffect, useState } from 'react'
import { useResponsiveModal } from '../../hooks/useResponsiveModal'
import ConfirmationModal from './Inputs/ConfirmationModal'
function EditHistoryModal({ config, historyRecord }) {
  useTranslation('app')
  const { ResponsiveModal } = useResponsiveModal()
  const [completedDate, setCompletedDate] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [notes, setNotes] = useState('')
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)

  // Reset form when modal opens with new data
  useEffect(() => {
    if (config?.isOpen && historyRecord?.performedAt) {
      setCompletedDate(
        moment(historyRecord.performedAt).format('YYYY-MM-DDTHH:mm'),
      )
      setDueDate(
        historyRecord.dueDate
          ? moment(historyRecord.dueDate).format('YYYY-MM-DDTHH:mm')
          : '',
      )
      setNotes(historyRecord.notes || '')
    }
  }, [config?.isOpen, historyRecord])

  // Don't render modal content if no valid historyRecord
  if (!historyRecord?.performedAt) {
    return null
  }
  return (
    <ResponsiveModal
      open={config?.isOpen}
      onClose={config?.onClose}
      size='lg'
      // fullWidth={true}
      title={translate('editHistory')}
      footer={
        <Box display={'flex'} justifyContent={'space-around'} mt={1}>
          <Button
            size='lg'
            onClick={() =>
              config.onSave({
                id: historyRecord.id,
                performedAt: moment(completedDate).toISOString(),
                dueDate: moment(dueDate).toISOString(),
                notes,
              })
            }
            fullWidth
            sx={{
              mr: 1,
            }}
          >
            {translate('save')}
          </Button>
          <Button
            fullWidth
            size='lg'
            onClick={config.onClose}
            variant='outlined'
          >
            {translate('cancel')}
          </Button>
        </Box>
      }
    >
      <FormLabel>{translate('dueDate')}</FormLabel>
      <Input
        type='datetime-local'
        value={dueDate}
        onChange={e => {
          setDueDate(e.target.value)
        }}
        sx={{
          mb: 2,
        }}
      />
      <FormLabel>{translate('completedDate')}</FormLabel>
      <Input
        type='datetime-local'
        value={completedDate}
        onChange={e => {
          setCompletedDate(e.target.value)
        }}
        sx={{
          mb: 2,
        }}
      />
      <FormLabel>{translate('note_2c924e')}</FormLabel>
      <Input
        fullWidth
        multiline
        label={translate('additionalNotes')}
        placeholder={translate('additionalNotes')}
        value={notes}
        onChange={e => {
          if (e.target.value.trim() === '') {
            setNotes(null)
            return
          }
          setNotes(e.target.value)
        }}
        size='md'
        sx={{
          mb: 2,
        }}
      />

      <ConfirmationModal
        config={{
          isOpen: isDeleteModalOpen,
          onClose: isConfirm => {
            if (isConfirm) {
              config.onDelete(historyRecord.id)
            }
            setIsDeleteModalOpen(false)
          },
          title: translate('deleteHistory'),
          message: translate('areYouSureYouWantToDeleteThisHistory'),
          confirmText: translate('delete'),
          cancelText: translate('cancel'),
        }}
      />
    </ResponsiveModal>
  )
}
export default EditHistoryModal

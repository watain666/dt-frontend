import { useTranslation } from 'react-i18next'
import { translate } from '../../../i18n/translate'
import { Box, Button, FormControl, Input, Typography } from '@mui/joy'
import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useResponsiveModal } from '../../../hooks/useResponsiveModal.js'
import { useNotification } from '../../../service/NotificationProvider.jsx'
import LABEL_COLORS from '../../../utils/Colors.jsx'
import { CreateLabel, UpdateLabel } from '../../../utils/Fetcher'
import { useLabels } from '../../Labels/LabelQueries'
function LabelModal({ isOpen, onClose, label }) {
  useTranslation('app')
  const { ResponsiveModal } = useResponsiveModal()
  const [labelName, setLabelName] = useState('')
  const [color, setColor] = useState('')
  const [error, setError] = useState('')
  const { data: userLabels = [] } = useLabels()
  const queryClient = useQueryClient()
  const { showError } = useNotification()

  // Populate the form fields when editing
  useEffect(() => {
    if (label) {
      setLabelName(label.name)
      setColor(label.color)
    } else {
      setLabelName('')
      setColor('')
    }
    setError('')
  }, [label])

  // Validation logic
  const validateLabel = () => {
    if (!labelName.trim()) {
      setError(translate('nameCannotBeEmpty'))
      return false
    }
    if (
      userLabels.some(
        userLabel => userLabel.name === labelName && userLabel.id !== label?.id,
      )
    ) {
      setError(translate('labelWithThisNameAlreadyExists'))
      return false
    }
    if (!color) {
      setError(translate('pleaseSelectAColor'))
      return false
    }
    return true
  }
  const handleSave = () => {
    if (!validateLabel()) return
    const saveLabel = label?.id && label.id !== -1 ? UpdateLabel : CreateLabel
    saveLabel({
      id: label?.id,
      name: labelName,
      color,
    })
      .then(res => {
        if (res?.error) {
          setError(res.error)
        } else {
          queryClient.invalidateQueries('labels')
          onClose()
        }
      })
      .catch(err => {
        if (err.queued) {
          showError({
            title: translate('failedToSaveLabel'),
            message: translate('unableToSaveLabelPleaseTryAgain'),
          })
        } else {
          showError({
            title: translate('failedToSaveLabel'),
            message: translate('unableToSaveLabelPleaseTryAgain'),
          })
        }
      })
  }
  return (
    <ResponsiveModal
      open={isOpen}
      onClose={onClose}
      size='lg'
      fullWidth={true}
      title={label ? translate('editLabel') : translate('addLabel')}
      footer={
        <Box display='flex' justifyContent='space-around' mt={1}>
          <Button
            size='lg'
            onClick={handleSave}
            fullWidth
            sx={{
              mr: 1,
            }}
          >
            {label ? translate('saveChanges') : translate('addLabel')}
          </Button>
          <Button size='lg' onClick={onClose} variant='outlined'>
            {translate('cancel')}
          </Button>
        </Box>
      }
    >
      <Box>
        <FormControl>
          <Typography gutterBottom level='body-sm' alignSelf='start'>
            {translate('name')}
          </Typography>
          <Input
            fullWidth
            id='labelName'
            value={labelName}
            onChange={e => setLabelName(e.target.value)}
          />
        </FormControl>

        <FormControl>
          <Typography gutterBottom level='body-sm' alignSelf='start'>
            {translate('color')}
          </Typography>
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 1,
            }}
          >
            {LABEL_COLORS.map(colorOption => (
              <Box
                key={colorOption.value}
                title={colorOption.name}
                onClick={() => setColor(colorOption.value)}
                sx={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  background: colorOption.value,
                  cursor: 'pointer',
                  outline:
                    color === colorOption.value
                      ? '3px solid var(--joy-palette-primary-500)'
                      : '2px solid transparent',
                  outlineOffset: '2px',
                  transition: 'all 0.15s ease',
                  flexShrink: 0,
                  '&:hover': {
                    transform: 'scale(1.2)',
                  },
                }}
              />
            ))}
          </Box>
        </FormControl>

        {error && (
          <Typography color='warning' level='body-sm'>
            {error}
          </Typography>
        )}
      </Box>
    </ResponsiveModal>
  )
}
export default LabelModal

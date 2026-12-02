import { useTranslation } from 'react-i18next'
import { translate } from '../../../i18n/translate'
import { Box, Button, Option, Select } from '@mui/joy'
import React from 'react'
import { useResponsiveModal } from '../../../hooks/useResponsiveModal'
function SelectModal({
  isOpen,
  onClose,
  onSave,
  options,
  title,
  displayKey,
  placeholder,
}) {
  useTranslation('app')
  const { ResponsiveModal } = useResponsiveModal()
  const [selected, setSelected] = React.useState(null)
  const handleSave = () => {
    onSave(options.find(item => item.id === selected))
    onClose()
  }
  return (
    <ResponsiveModal
      open={isOpen}
      onClose={onClose}
      size='lg'
      fullWidth={true}
      title={title}
    >
      <Select placeholder={placeholder}>
        {options.map((item, index) => (
          <Option
            value={item.id}
            key={item[displayKey]}
            onClick={() => {
              setSelected(item.id)
            }}
          >
            {item[displayKey]}
          </Option>
        ))}
      </Select>

      <Box display={'flex'} justifyContent={'space-around'} mt={1}>
        <Button
          size='lg'
          onClick={handleSave}
          fullWidth
          sx={{
            mr: 1,
          }}
        >
          {translate('save')}
        </Button>
        <Button size='lg' onClick={onClose} variant='outlined'>
          {translate('cancel')}
        </Button>
      </Box>
    </ResponsiveModal>
  )
}
export default SelectModal

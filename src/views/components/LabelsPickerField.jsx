import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
import { Add, Label } from '@mui/icons-material'
import { Button } from '@mui/joy'
import { useState } from 'react'
import LabelModal from '../Modals/Inputs/LabelModal'
import BaseOptionPicker from './BaseOptionPicker'
const LabelsPickerField = ({
  values = [],
  onChange,
  onClear,
  labels = [],
  emptyDisplay = 'icon-text',
}) => {
  useTranslation('app')
  const [createOpen, setCreateOpen] = useState(false)
  const options = labels.map(label => ({
    id: label.id,
    name: label.name,
    color: label.color,
  }))
  return (
    <>
      <BaseOptionPicker
        items={options}
        multiple
        values={values}
        onValuesChange={onChange}
        onClear={onClear}
        emptyDisplay={emptyDisplay}
        emptyLabel={translate('labels')}
        getItemValue={item => item.id}
        getItemLabel={item => item.name}
        getItemColor={item => item.color}
        renderTriggerIcon={() => (
          <Label
            sx={{
              fontSize: '20px',
            }}
          />
        )}
        renderItemStart={({ item }) => (
          <Label
            sx={{
              fontSize: '18px',
              color: item.color || 'text.secondary',
            }}
          />
        )}
        getTriggerText={({ selectedItems, isEmpty }) => {
          if (isEmpty) return translate('labels')
          if (selectedItems.length === 1) return selectedItems[0].name
          return translate('labels_09cbeb', {
            value1: selectedItems.length,
          })
        }}
        menuMinWidth={220}
        menuFooter={
          <Button
            size='sm'
            variant='plain'
            color='neutral'
            startDecorator={
              <Add
                sx={{
                  fontSize: '16px',
                }}
              />
            }
            onClick={e => {
              e.stopPropagation()
              setCreateOpen(true)
            }}
            sx={{
              width: '100%',
              justifyContent: 'flex-start',
            }}
          >
            {translate('createLabel')}
          </Button>
        }
      />
      <LabelModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        label={null}
      />
    </>
  )
}
export default LabelsPickerField

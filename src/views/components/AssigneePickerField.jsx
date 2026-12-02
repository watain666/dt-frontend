import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
import { Person } from '@mui/icons-material'
import BaseOptionPicker from './BaseOptionPicker'
const AssigneePickerField = ({
  value = null,
  onChange,
  onClear,
  members = [],
  includeAnyone = true,
  emptyDisplay,
  currentUserId = null,
}) => {
  useTranslation('app')
  const options = [
    ...(includeAnyone
      ? [
          {
            userId: 'anyone',
            displayName: translate('anyone'),
          },
        ]
      : []),
    ...members.map(member => ({
      userId: member.userId,
      displayName:
        member.displayName || member.username || translate('unknown'),
    })),
  ]
  const displayValue = currentUserId && value === currentUserId ? null : value
  return (
    <BaseOptionPicker
      items={options}
      value={displayValue}
      onChange={onChange}
      onClear={onClear}
      emptyDisplay={emptyDisplay}
      emptyLabel={translate('assignee')}
      getItemValue={item => item.userId}
      getItemLabel={item => item.displayName}
      renderTriggerIcon={() => (
        <Person
          sx={{
            fontSize: '20px',
          }}
        />
      )}
      renderItemStart={() => (
        <Person
          sx={{
            fontSize: '18px',
          }}
        />
      )}
      getTriggerText={({ selectedItems, isEmpty }) =>
        isEmpty ? translate('assignee') : selectedItems[0].displayName
      }
      menuMinWidth={220}
    />
  )
}
export default AssigneePickerField

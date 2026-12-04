import { Box, Button } from '@mui/joy'
import moment from 'moment'
import PropTypes from 'prop-types'
import { useTranslation } from 'react-i18next'

import { getQuickReminderPresets } from '../../utils/QuickReminder'

const QuickReminderPresets = ({ onSelect }) => {
  const { t } = useTranslation('app')
  return (
    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
      {getQuickReminderPresets().map(preset => (
        <Button
          key={preset.key}
          size='sm'
          variant='soft'
          onClick={() => {
            const date = moment(preset.date)
            onSelect(date.format('YYYY-MM-DD'), date.format('HH:mm'))
          }}
        >
          {t(`quickReminder.${preset.key}`)}
        </Button>
      ))}
    </Box>
  )
}
QuickReminderPresets.propTypes = { onSelect: PropTypes.func.isRequired }
export default QuickReminderPresets

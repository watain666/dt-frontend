import { Box, Button, Typography } from '@mui/joy'
import moment from 'moment'
import PropTypes from 'prop-types'
import { useTranslation } from 'react-i18next'

import { getQuickReminderPresets } from '../../utils/QuickReminder'

const QuickReminderPresets = ({ onSelect }) => {
  const { t } = useTranslation('app')
  return (
    <Box
      role='group'
      aria-label={t('quickReminder.timeLabel')}
      sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, mt: 1.5, mb: 1 }}
    >
      {getQuickReminderPresets().map(preset => (
        <Button
          key={preset.key}
          size='sm'
          variant='outlined'
          color='neutral'
          sx={{
            borderRadius: '128px',
            minHeight: 40,
            minWidth: 'min-content',
            px: 1.25,
            whiteSpace: 'nowrap',
            transition: 'all 0.25s ease-in-out',
          }}
          onClick={() => {
            const date = moment(preset.date)
            onSelect(date.format('YYYY-MM-DD'), date.format('HH:mm'))
          }}
        >
          <Typography level='body-sm'>
            {t(`quickReminder.${preset.key}`)}
          </Typography>
        </Button>
      ))}
    </Box>
  )
}
QuickReminderPresets.propTypes = { onSelect: PropTypes.func.isRequired }
export default QuickReminderPresets

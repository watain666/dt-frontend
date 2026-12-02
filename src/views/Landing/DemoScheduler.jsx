import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
import { Box, Card, Grid, Typography } from '@mui/joy'
import { useState } from 'react'
import RepeatSection from '../ChoreEdit/RepeatSection'
const DemoScheduler = () => {
  useTranslation('app')
  const [assignees, setAssignees] = useState([])
  const [frequency, setFrequency] = useState(2)
  const [frequencyType, setFrequencyType] = useState('weekly')
  const [frequencyMetadata, setFrequencyMetadata] = useState({
    months: ['may', 'june', 'july'],
  })
  return (
    <>
      <Grid item xs={12} sm={5} data-aos-create-chore-scheduler>
        <Box
          data-aos-delay={300}
          data-aos-anchor='[data-aos-create-chore-scheduler]'
          data-aos='fade-right'
        >
          <RepeatSection
            frequency={frequency}
            onFrequencyUpdate={setFrequency}
            frequencyType={frequencyType}
            onFrequencyTypeUpdate={setFrequencyType}
            frequencyMetadata={frequencyMetadata}
            onFrequencyMetadataUpdate={setFrequencyMetadata}
            onFrequencyTimeUpdate={t => {}}
            frequencyError={null}
            allUserThings={[]}
            onTriggerUpdate={thingUpdate => {}}
            OnTriggerValidate={() => {}}
            isAttemptToSave={false}
            selectedThing={null}
          />
        </Box>
      </Grid>
      <Grid item xs={12} sm={7} data-aos-create-chore-section-scheduler>
        <Card
          sx={{
            p: 4,
            py: 6,
          }}
          data-aos-delay={200}
          data-aos-anchor='[data-aos-create-chore-section-scheduler]'
          data-aos='fade-left'
        >
          <Typography
            level='h3'
            textAlign='center'
            sx={{
              mt: 2,
              mb: 4,
            }}
          >
            {translate('advancedSchedulingAndAutomation')}
          </Typography>
          <Typography
            level='body-lg'
            textAlign='center'
            sx={{
              mb: 4,
            }}
          >
            {translate('schedulingIsACrucialAspectOfManagingTasksAnd')}
          </Typography>
        </Card>
      </Grid>
    </>
  )
}
export default DemoScheduler

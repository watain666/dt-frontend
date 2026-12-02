import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
import { Card, Grid, Typography } from '@mui/joy'
import moment from 'moment'
import CalendarMonthly from '../components/CalendarMonthly'
const DemoCalendar = () => {
  useTranslation('app')
  // Generate sample chore data across different dates
  const generateSampleChores = () => {
    const today = moment()
    const chores = []

    // High priority tasks
    chores.push({
      id: 1,
      name: translate('deepCleanLivingRoom'),
      priority: 1,
      nextDueDate: today
        .clone()
        .add(2, 'days')
        .hour(10)
        .minute(0)
        .toISOString(),
      assignedTo: 1,
    })
    chores.push({
      id: 2,
      name: translate('carMaintenanceCheck'),
      priority: 1,
      nextDueDate: today
        .clone()
        .add(5, 'days')
        .hour(14)
        .minute(30)
        .toISOString(),
      assignedTo: 1,
    })

    // Medium priority tasks
    chores.push({
      id: 3,
      name: translate('waterIndoorPlants'),
      priority: 2,
      nextDueDate: today.clone().add(1, 'days').hour(8).minute(0).toISOString(),
      assignedTo: 1,
    })
    chores.push({
      id: 4,
      name: translate('weeklyGroceryShopping'),
      priority: 2,
      nextDueDate: today
        .clone()
        .add(3, 'days')
        .hour(16)
        .minute(0)
        .toISOString(),
      assignedTo: 1,
    })
    chores.push({
      id: 5,
      name: translate('organizeEmailInbox'),
      priority: 2,
      nextDueDate: today
        .clone()
        .add(7, 'days')
        .hour(11)
        .minute(0)
        .toISOString(),
      assignedTo: 1,
    })

    // Low priority tasks
    chores.push({
      id: 6,
      name: translate('organizeBookshelf'),
      priority: 3,
      nextDueDate: today
        .clone()
        .add(4, 'days')
        .hour(15)
        .minute(0)
        .toISOString(),
      assignedTo: 1,
    })
    chores.push({
      id: 7,
      name: translate('paintBedroomWall'),
      priority: 3,
      nextDueDate: today
        .clone()
        .add(10, 'days')
        .hour(9)
        .minute(0)
        .toISOString(),
      assignedTo: 1,
    })

    // Tasks for today
    chores.push({
      id: 8,
      name: translate('doDishes'),
      priority: 2,
      nextDueDate: today.clone().hour(19).minute(0).toISOString(),
      assignedTo: 1,
    })
    chores.push({
      id: 9,
      name: translate('takeOutTrash'),
      priority: 1,
      nextDueDate: today.clone().hour(7).minute(30).toISOString(),
      assignedTo: 1,
    })

    // Tasks with no priority
    chores.push({
      id: 10,
      name: translate('practiceGuitar'),
      priority: null,
      nextDueDate: today
        .clone()
        .add(6, 'days')
        .hour(18)
        .minute(0)
        .toISOString(),
      assignedTo: 1,
    })

    // Multiple tasks on same day
    chores.push({
      id: 11,
      name: translate('doLaundry'),
      priority: 2,
      nextDueDate: today
        .clone()
        .add(2, 'days')
        .hour(12)
        .minute(0)
        .toISOString(),
      assignedTo: 1,
    })
    chores.push({
      id: 12,
      name: translate('morningJog'),
      priority: 3,
      nextDueDate: today
        .clone()
        .add(2, 'days')
        .hour(6)
        .minute(30)
        .toISOString(),
      assignedTo: 1,
    })
    return chores
  }
  const sampleChores = generateSampleChores()
  return (
    <>
      <Grid item xs={12} sm={7} data-aos-calendar-demo-section>
        <Card
          sx={{
            p: 5,
            height: 'fit-content',
            overflow: 'hidden',
            boxShadow: 'lg',
          }}
          data-aos-delay={100}
          data-aos-anchor='[data-aos-calendar-demo-section]'
          data-aos='fade-up'
        >
          <CalendarMonthly chores={sampleChores} />
        </Card>
      </Grid>
      <Grid item xs={12} sm={5} data-aos-calendar-description>
        <Card
          sx={{
            p: 4,
            py: 6,
            height: 'fit-content',
          }}
          data-aos-delay={200}
          data-aos-anchor='[data-aos-calendar-description]'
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
            {translate('visualTaskCalendar')}
          </Typography>
          <Typography
            level='body-lg'
            textAlign='center'
            sx={{
              mb: 4,
            }}
          >
            {translate('getABirdSEyeViewOfAllYour')}
          </Typography>
        </Card>
      </Grid>
    </>
  )
}
export default DemoCalendar

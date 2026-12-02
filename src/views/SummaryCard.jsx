import { useTranslation } from 'react-i18next'
import { translate } from '../i18n/translate'
import { Card, IconButton, Typography } from '@mui/joy'
const SummaryCard = () => {
  useTranslation('app')
  return (
    <Card>
      <div className='flex justify-between'>
        <div>
          <Typography level='h2'>{translate('summary')}</Typography>
          <Typography level='body-xs'>
            {translate('thisIsASummaryOfYourChores')}
          </Typography>
        </div>
        <IconButton>
          <MoreVert />
        </IconButton>
      </div>
      <div className='flex justify-between'>
        <div>
          <Typography level='h3'>{translate('dueToday')}</Typography>
          <Typography level='h1'>3</Typography>
        </div>
        <div>
          <Typography level='h3'>{translate('overdue')}</Typography>
          <Typography level='h1'>1</Typography>
        </div>
      </div>
    </Card>
  )
}
export default SummaryCard

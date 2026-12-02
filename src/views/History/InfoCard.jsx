import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
import { AddTask } from '@mui/icons-material'
import { Box } from '@mui/joy'
import Card from '@mui/joy/Card'
import CardContent from '@mui/joy/CardContent'
import Typography from '@mui/joy/Typography'
import * as React from 'react'
function InfoCard() {
  useTranslation('app')
  return (
    <Card
      sx={{
        minWidth: 200,
        maxWidth: 200,
      }}
    >
      <CardContent>
        <Box
          mb={2}
          sx={{
            textAlign: 'left',
          }}
        >
          <AddTask
            sx={{
              fontSize: '2.5em' /* Increase the font size */,
            }}
          />
        </Box>
        <Typography level='title-md'>{translate('youVeCompleted')}</Typography>
        <Typography level='body-sm'>{translate('text12345Chores')}</Typography>
      </CardContent>
    </Card>
  )
}
export default InfoCard

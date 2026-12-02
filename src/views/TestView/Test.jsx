import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
import { Typography } from '@mui/joy'
const TestView = () => {
  useTranslation('app')
  return (
    <>
      <Typography
        level='h2'
        sx={{
          mb: 2,
        }}
      >
        {translate('testView')}
      </Typography>
    </>
  )
}
export default TestView

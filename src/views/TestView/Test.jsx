import { Typography } from '@mui/joy'
import { useTranslation } from 'react-i18next'

import { translate } from '../../i18n/translate'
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

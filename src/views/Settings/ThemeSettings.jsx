import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
import { Typography } from '@mui/joy'
import SettingsLayout from './SettingsLayout'
import ThemeToggle from './ThemeToggle'
const ThemeSettings = () => {
  useTranslation('app')
  return (
    <SettingsLayout title={translate('themePreferences_de3859')}>
      <div className='grid gap-4'>
        <Typography level='body-md'>
          {translate('chooseHowTheSiteLooksToYouSelectA')}
        </Typography>
        <ThemeToggle />
      </div>
    </SettingsLayout>
  )
}
export default ThemeSettings

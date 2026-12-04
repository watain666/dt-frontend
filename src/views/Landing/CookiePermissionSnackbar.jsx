import { Button, Snackbar } from '@mui/joy'
import Cookies from 'js-cookie'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { translate } from '../../i18n/translate'
const CookiePermissionSnackbar = () => {
  useTranslation('app')
  useEffect(() => {
    const cookiePermission = Cookies.get('cookies_permission')
    if (cookiePermission !== 'true') {
      setOpen(true)
    }
  }, [])
  const [open, setOpen] = useState(false)
  const handleClose = () => {
    Cookies.set('cookies_permission', 'true')
    setOpen(false)
  }
  return (
    <Snackbar
      open={open}
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'center',
      }}
      onClose={(event, reason) => {
        if (reason === 'clickaway') {
          return
        }
        // Cookies.set('cookies_permission', 'true')
        handleClose()
      }}
    >
      {translate('weUseCookiesToEnsureYouGetTheBest')}
      <Button variant='soft' onClick={handleClose}>
        {translate('accept')}
      </Button>
    </Snackbar>
  )
}
export default CookiePermissionSnackbar

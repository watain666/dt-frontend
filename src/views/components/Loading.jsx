import { useTranslation } from 'react-i18next'
import { Box, Button, CircularProgress, Container } from '@mui/joy'
import { Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import Logo from '../../Logo'
import { networkManager } from '../../hooks/NetworkManager'

const LoadingComponent = () => {
  const { t } = useTranslation('common')
  const [message, setMessage] = useState('loading')
  const [subMessage, setSubMessage] = useState('')
  const [isOnline, setIsOnline] = useState(networkManager.isOnline)

  useEffect(() => {
    if (!isOnline) {
      setMessage('network.offline')
      setSubMessage('network.offlineMessage')
    }
  }, [isOnline])
  useEffect(() => {
    networkManager.registerNetworkListener(isOnline => setIsOnline(isOnline))

    // if loading took more than 5 seconds update submessage to mention there might be an error:
    const timeout = setTimeout(() => {
      if (networkManager.isOnline) {
        setSubMessage('network.slow')
      }
    }, 5000)
    return () => clearTimeout(timeout)
  }, [])

  return (
    <Container className='flex h-full items-center justify-center'>
      <Box
        className='flex flex-col items-center justify-center'
        sx={{
          minHeight: '80vh',
        }}
      >
        <CircularProgress
          color='success'
          determinate={!isOnline}
          sx={{ '--CircularProgress-size': '200px' }}
        >
          <Logo />
        </CircularProgress>
        <Box
          className='flex items-center gap-2'
          sx={{
            fontWeight: 700,
            fontSize: 24,
            mt: 2,
          }}
        >
          {t(message)}
        </Box>
        <Typography level='h2' fontWeight={500} textAlign={'center'}>
          {subMessage && t(subMessage)}
        </Typography>
        <Button
          variant='outlined'
          color='primary'
          sx={{ mt: 4 }}
          onClick={() => {
            window.location.href = '/' // navigate back to the home page
          }}
        >
          {t('back')}
        </Button>
      </Box>
    </Container>
  )
}

export default LoadingComponent

import { useTranslation } from 'react-i18next'
import { translate } from '../i18n/translate'
import { Box, Button, Container, Typography } from '@mui/joy'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import Logo from '../Logo'
const Home = () => {
  useTranslation('app')
  const Navigate = useNavigate()
  const getCurrentUser = () => {
    return JSON.parse(localStorage.getItem('user'))
  }
  const [users, setUsers] = useState([])
  const [currentUser, setCurrentUser] = useState(getCurrentUser())
  useEffect(() => {}, [])
  return (
    <Container className='flex h-full items-center justify-center'>
      <Box className='flex flex-col items-center justify-center'>
        <Logo />
        <Typography level='h1'>
          {translate('done')}
          <span
            style={{
              color: '#06b6d4',
            }}
          >
            tick
          </span>
        </Typography>
      </Box>
      <Box className='flex flex-col items-center justify-center' mt={10}>
        <Button
          sx={{
            mt: 1,
          }}
          onClick={() => {
            Navigate('/chores')
          }}
        >
          {translate('getStarted')}
        </Button>
      </Box>
    </Container>
  )
}
export default Home

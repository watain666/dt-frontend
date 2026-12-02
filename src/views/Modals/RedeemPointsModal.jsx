import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
import { CreditCard, Person, Toll } from '@mui/icons-material'
import {
  Avatar,
  Box,
  Button,
  Card,
  Chip,
  Divider,
  FormControl,
  FormLabel,
  IconButton,
  Input,
  Stack,
  Typography,
} from '@mui/joy'
import { useEffect, useState } from 'react'
import { useResponsiveModal } from '../../hooks/useResponsiveModal.js'
import { resolvePhotoURL } from '../../utils/Helpers.jsx'
function RedeemPointsModal({ config }) {
  useTranslation('app')
  const { ResponsiveModal } = useResponsiveModal()
  const [points, setPoints] = useState(0)
  const predefinedPoints = [1, 5, 10, 25, 50]
  useEffect(() => {
    setPoints(0)
  }, [config])
  const handlePointsChange = value => {
    const numValue = Number(value)
    if (numValue > config.available) {
      setPoints(config.available)
      return
    }
    if (numValue < 0) {
      setPoints(0)
      return
    }
    setPoints(numValue)
  }
  const addPredefinedPoints = point => {
    const newPoints = points + point
    if (newPoints > config.available) {
      setPoints(config.available)
      return
    }
    setPoints(newPoints)
  }
  const canRedeem = points > 0 && points <= config.available
  return (
    <ResponsiveModal open={config?.isOpen} onClose={config?.onClose} size='md'>
      {/* Header Section */}
      <Stack spacing={2}>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
          }}
        >
          <CreditCard
            sx={{
              fontSize: '1.5rem',
            }}
          />
          <Typography
            level='h4'
            sx={{
              fontWeight: 600,
            }}
          >
            {translate('redeemPoints')}
          </Typography>
        </Box>

        <Divider />

        {/* User Info Card */}
        <Card
          variant='soft'
          sx={{
            p: 2,
          }}
        >
          <Stack direction='row' spacing={2} alignItems='center'>
            <Avatar
              size='md'
              src={resolvePhotoURL(config?.user?.image)}
              sx={{
                border: '2px solid',
                borderColor: 'warning.200',
              }}
            >
              <Person />
            </Avatar>
            <Box
              sx={{
                flex: 1,
              }}
            >
              <Typography
                level='title-sm'
                sx={{
                  fontWeight: 600,
                }}
              >
                {config?.user?.displayName || translate('user')}
              </Typography>
              <Chip
                size='sm'
                variant='soft'
                color='success'
                startDecorator={<Toll />}
                sx={{
                  mt: 0.5,
                }}
              >
                {config?.available || 0} {translate('pointsAvailable')}
              </Chip>
            </Box>
          </Stack>
        </Card>

        {/* Points Input Section */}
        <FormControl>
          <FormLabel
            sx={{
              fontWeight: 600,
              mb: 1,
            }}
          >
            {translate('pointsToRedeem')}
          </FormLabel>
          <Input
            type='number'
            value={points}
            size='lg'
            variant='outlined'
            startDecorator={<Toll />}
            slotProps={{
              input: {
                min: 0,
                max: config?.available || 0,
                placeholder: translate('enterPoints'),
              },
            }}
            onChange={e => handlePointsChange(e.target.value)}
            sx={{
              '--Input-decoratorChildHeight': '45px',
              fontSize: 'lg',
              fontWeight: 500,
              '&:focus-within': {
                borderColor: 'warning.500',
                boxShadow: '0 0 0 2px rgba(255, 193, 7, 0.2)',
              },
            }}
          />
          {points > config?.available && (
            <Typography
              level='body-xs'
              sx={{
                color: 'danger.500',
                mt: 0.5,
              }}
            >
              {translate('cannotExceedAvailablePoints')}
            </Typography>
          )}
        </FormControl>

        {/* Quick Selection Buttons */}
        <Box>
          <Typography
            level='body-sm'
            sx={{
              fontWeight: 600,
              mb: 1.5,
            }}
          >
            {translate('quickAdd')}
          </Typography>
          <Stack
            direction='row'
            spacing={1}
            justifyContent='center'
            flexWrap='wrap'
            useFlexGap
          >
            {predefinedPoints.map(point => (
              <IconButton
                key={point}
                variant='outlined'
                disabled={points + point > config?.available}
                onClick={() => addPredefinedPoints(point)}
                sx={{
                  borderRadius: '50%',
                  minWidth: 45,
                  minHeight: 45,
                  fontWeight: 600,
                  fontSize: 'sm',
                  '&:hover:not(:disabled)': {
                    transform: 'scale(1.05)',
                    boxShadow: 'sm',
                  },
                  '&:disabled': {
                    opacity: 0.3,
                  },
                  transition: 'all 0.2s ease',
                }}
              >
                +{point}
              </IconButton>
            ))}
          </Stack>
        </Box>

        {/* Summary Section */}
        {points > 0 && (
          <Card
            variant='soft'
            color='primary'
            sx={{
              p: 2,
              textAlign: 'center',
              background:
                'linear-gradient(135deg, rgba(25,118,210,0.1) 0%, rgba(25,118,210,0.05) 100%)',
            }}
          >
            <Typography
              level='body-sm'
              sx={{
                color: 'text.secondary',
              }}
            >
              {translate('youAreAboutToRedeem')}
            </Typography>
            <Typography
              level='h4'
              sx={{
                color: 'primary.600',
                fontWeight: 700,
              }}
            >
              {points} {translate('points_819f41')}
            </Typography>
            <Typography
              level='body-xs'
              sx={{
                color: 'text.secondary',
                mt: 0.5,
              }}
            >
              {translate('remaining')} {(config?.available || 0) - points}{' '}
              {translate('points_819f41')}
            </Typography>
          </Card>
        )}

        <Divider />

        {/* Action Buttons */}
        <Stack direction='row' spacing={2}>
          <Button
            size='lg'
            onClick={config?.onClose}
            variant='outlined'
            color='neutral'
            fullWidth
            sx={{
              '&:hover': {
                backgroundColor: 'neutral.50',
              },
            }}
          >
            {translate('cancel')}
          </Button>
          <Button
            size='lg'
            onClick={() =>
              config?.onSave({
                points: Number(points),
                userId: config?.user?.userId,
              })
            }
            disabled={!canRedeem}
            fullWidth
            startDecorator={<CreditCard />}
            sx={{
              transition: 'all 0.2s ease',
            }}
          >
            {translate('redeem')}
          </Button>
        </Stack>
      </Stack>
    </ResponsiveModal>
  )
}
export default RedeemPointsModal

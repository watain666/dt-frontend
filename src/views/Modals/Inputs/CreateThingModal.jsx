import { useTranslation } from 'react-i18next'
import { translate } from '../../../i18n/translate'
import {
  Box,
  Button,
  FormControl,
  FormHelperText,
  Input,
  Option,
  Select,
  Textarea,
  Typography,
} from '@mui/joy'
import { useEffect, useState } from 'react'
import { useResponsiveModal } from '../../../hooks/useResponsiveModal'
function CreateThingModal({ isOpen, onClose, onSave, currentThing }) {
  useTranslation('app')
  const { ResponsiveModal } = useResponsiveModal()
  const [name, setName] = useState(currentThing?.name || '')
  const [type, setType] = useState(currentThing?.type || 'number')
  const [state, setState] = useState(currentThing?.state || '')
  const [errors, setErrors] = useState({})
  useEffect(() => {
    if (type === 'boolean') {
      if (state !== 'true' && state !== 'false') {
        setState('false')
      }
    } else if (type === 'number') {
      if (isNaN(state)) {
        setState(0)
      }
    }
  }, [type])
  const isValid = () => {
    const newErrors = {}
    if (!name || name.trim() === '') {
      newErrors.name = translate('nameIsRequired')
    }
    if (type === 'number' && isNaN(state)) {
      newErrors.state = translate('stateMustBeANumber')
    }
    if (type === 'boolean' && !['true', 'false'].includes(state)) {
      newErrors.state = translate('stateMustBeTrueOrFalse')
    }
    if ((type === 'text' && !state) || state.trim() === '') {
      newErrors.state = translate('stateIsRequired')
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }
  const handleSave = () => {
    if (!isValid()) {
      return
    }
    onSave({
      name,
      type,
      id: currentThing?.id,
      state: state || null,
    })
    onClose()
  }
  return (
    <ResponsiveModal
      open={isOpen}
      onClose={onClose}
      size='lg'
      fullWidth={true}
      title={translate('thing', {
        value1: currentThing?.id ? translate('edit') : translate('create'),
      })}
    >
      <FormControl>
        <Typography>{translate('name')}</Typography>
        <Textarea
          placeholder={translate('thingName')}
          value={name}
          onChange={e => setName(e.target.value)}
          sx={{
            minWidth: 300,
          }}
        />
        <FormHelperText color='danger'>{errors.name}</FormHelperText>
      </FormControl>
      <FormControl>
        <Typography>{translate('type_3deb74')}</Typography>
        <Select
          value={type}
          sx={{
            minWidth: 300,
          }}
        >
          {['text', 'number', 'boolean'].map(type => (
            <Option value={type} key={type} onClick={() => setType(type)}>
              {translate(`formatting.types.${type}`)}
            </Option>
          ))}
        </Select>

        <FormHelperText color='danger'>{errors.type}</FormHelperText>
      </FormControl>
      {type === 'text' && (
        <FormControl>
          <Typography>{translate('value')}</Typography>
          <Input
            placeholder={translate('thingValue')}
            value={state || ''}
            onChange={e => setState(e.target.value)}
            sx={{
              minWidth: 300,
            }}
          />
          <FormHelperText color='danger'>{errors.state}</FormHelperText>
        </FormControl>
      )}
      {type === 'number' && (
        <FormControl>
          <Typography>{translate('value')}</Typography>
          <Input
            placeholder={translate('thingValue')}
            type='number'
            value={state || ''}
            onChange={e => {
              setState(e.target.value)
            }}
            sx={{
              minWidth: 300,
            }}
          />
        </FormControl>
      )}
      {type === 'boolean' && (
        <FormControl>
          <Typography>{translate('value')}</Typography>
          <Select sx={{ minWidth: 300 }} value={state}>
            {['true', 'false'].map(value => (
              <Option value={value} key={value} onClick={() => setState(value)}>
                {translate(`formatting.booleans.${value}`)}
              </Option>
            ))}
          </Select>
        </FormControl>
      )}

      <Box display={'flex'} justifyContent={'space-around'} mt={1}>
        <Button
          size='lg'
          onClick={handleSave}
          fullWidth
          sx={{
            mr: 1,
          }}
        >
          {currentThing?.id ? translate('update') : translate('create')}
        </Button>
        <Button size='lg' onClick={onClose} variant='outlined'>
          {currentThing?.id ? translate('cancel') : translate('close')}
        </Button>
      </Box>
    </ResponsiveModal>
  )
}
export default CreateThingModal

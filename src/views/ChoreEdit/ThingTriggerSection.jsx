import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
import { Widgets } from '@mui/icons-material'
import {
  Autocomplete,
  Box,
  Button,
  Card,
  Chip,
  FormControl,
  Input,
  Option,
  Select,
  TextField,
  Typography,
} from '@mui/joy'
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
const isValidTrigger = (thing, condition, triggerState) => {
  const newErrors = {}
  if (!thing || !triggerState) {
    newErrors.thing = translate('pleaseSelectAThingAndTriggerState')
    return false
  }
  if (thing.type === 'boolean') {
    if (['true', 'false'].includes(triggerState)) {
      return true
    } else {
      newErrors.type = translate('booleanTypeDoesNotRequireACondition')
      return false
    }
  }
  if (thing.type === 'number') {
    if (isNaN(triggerState)) {
      newErrors.triggerState = translate('triggerStateMustBeANumber')
      return false
    }
    if (['eq', 'neq', 'gt', 'gte', 'lt', 'lte'].includes(condition)) {
      return true
    }
  }
  if (thing.type === 'text') {
    if (typeof triggerState === 'string') {
      return true
    }
  }
  newErrors.triggerState = translate('triggerStateMustBeANumber')
  return false
}
const ThingTriggerSection = ({
  things,
  onTriggerUpdate,
  onValidate,
  selected,
  isAttepmtingToSave,
}) => {
  useTranslation('app')
  const [selectedThing, setSelectedThing] = useState(null)
  const [condition, setCondition] = useState(null)
  const [triggerState, setTriggerState] = useState(null)
  const navigate = useNavigate()
  useEffect(() => {
    if (selected) {
      setSelectedThing(things?.find(t => t.id === selected.thingId))
      setCondition(selected.condition)
      setTriggerState(selected.triggerState)
    }
  }, [things])
  useEffect(() => {
    if (selectedThing && triggerState) {
      onTriggerUpdate({
        thing: selectedThing,
        condition: condition,
        triggerState: triggerState,
      })
    }
    if (isValidTrigger(selectedThing, condition, triggerState)) {
      onValidate(true)
    } else {
      onValidate(false)
    }
  }, [selectedThing, condition, triggerState])
  return (
    <Card
      sx={{
        mt: 1,
      }}
    >
      <Typography level='h5'>
        {translate('triggerATaskWhenAThingStateChangesTo')}
      </Typography>
      {things?.length === 0 && (
        <Typography level='body-sm'>
          {translate('itSLookLikeYouDonTHaveAny')}
          <Button
            startDecorator={<Widgets />}
            size='sm'
            onClick={() => {
              navigate('/things')
            }}
          >
            {translate('goToThings')}
          </Button>{' '}
          {translate('toCreateAThing')}
        </Typography>
      )}
      <FormControl error={isAttepmtingToSave && !selectedThing}>
        <Autocomplete
          options={things}
          value={selectedThing}
          onChange={(e, newValue) => setSelectedThing(newValue)}
          getOptionLabel={option => option.name}
          renderOption={(props, option) => (
            <Box {...props}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  p: 1,
                }}
              >
                <Box
                  sx={{
                    alignSelf: 'flex-start',
                  }}
                >
                  <Typography level='body-lg' textColor='primary'>
                    {option.name}
                  </Typography>
                </Box>
                <Box>
                  <Typography level='body2' textColor='text.secondary'>
                    <Chip>
                      {translate('type')}{' '}
                      {translate(`formatting.types.${option.type}`)}
                    </Chip>{' '}
                    <Chip>
                      {translate('state')} {option.state}
                    </Chip>
                  </Typography>
                </Box>
              </Box>
            </Box>
          )}
          renderInput={params => (
            <TextField {...params} label={translate('selectAThing')} />
          )}
        />
      </FormControl>
      <Typography level='body-sm'>
        {translate('createAConditionToTriggerATaskWhenThe')}
      </Typography>
      {selectedThing?.type == 'boolean' && (
        <Box>
          <Typography level='body-sm'>
            {translate('whenTheStateOf')} {selectedThing.name}{' '}
            {translate('changesAsSpecifiedBelowTheTaskWillBecomeDue')}
          </Typography>
          <Select
            value={triggerState}
            onChange={e => {
              if (e?.target.value === 'true' || e?.target.value === 'false')
                setTriggerState(e.target.value)
              else setTriggerState('false')
            }}
          >
            {['true', 'false'].map(state => (
              <Option
                key={state}
                value={state}
                onClick={() => setTriggerState(state)}
              >
                {translate(`formatting.booleans.${state}`)}
              </Option>
            ))}
          </Select>
        </Box>
      )}
      {selectedThing?.type == 'number' && (
        <Box>
          <Typography level='body-sm'>
            {translate('whenTheStateOf')} {selectedThing.name}{' '}
            {translate('changesAsSpecifiedBelowTheTaskWillBecomeDue')}
          </Typography>

          <Box
            sx={{
              display: 'flex',
              gap: 1,
              direction: 'row',
            }}
          >
            <Typography level='body-sm'>{translate('stateIs')}</Typography>
            <Select
              value={condition}
              sx={{
                width: '50%',
              }}
            >
              {[
                {
                  name: translate('equal'),
                  value: 'eq',
                },
                {
                  name: translate('notEqual'),
                  value: 'neq',
                },
                {
                  name: translate('greaterThan'),
                  value: 'gt',
                },
                {
                  name: translate('greaterThanOrEqual'),
                  value: 'gte',
                },
                {
                  name: translate('lessThan'),
                  value: 'lt',
                },
                {
                  name: translate('lessThanOrEqual'),
                  value: 'lte',
                },
              ].map(condition => (
                <Option
                  key={condition.value}
                  value={condition.value}
                  onClick={() => setCondition(condition.value)}
                >
                  {condition.name}
                </Option>
              ))}
            </Select>
            <Input
              type='number'
              value={triggerState}
              onChange={e => setTriggerState(e.target.value)}
              sx={{
                width: '50%',
              }}
            />
          </Box>
        </Box>
      )}
      {selectedThing?.type == 'text' && (
        <Box>
          <Typography level='body-sm'>
            {translate('whenTheStateOf')} {selectedThing.name}{' '}
            {translate('changesAsSpecifiedBelowTheTaskWillBecomeDue')}
          </Typography>

          <Input
            value={triggerState}
            onChange={e => setTriggerState(e.target.value)}
            label={translate('enterTheTextToTriggerTheTask')}
          />
        </Box>
      )}
    </Card>
  )
}
export default ThingTriggerSection

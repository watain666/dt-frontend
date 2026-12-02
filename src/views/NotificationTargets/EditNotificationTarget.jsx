import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
const EditNotificationTarget = () => {
  useTranslation('app')
  const { id } = useParams()
  const [notificationTarget, setNotificationTarget] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  useEffect(() => {
    // const fetchNotificationTarget = async () => {
    //   try {
    //     const response = await fetch(`/api/notification-targets/${id}`)
    //     const data = await response.json()
    //     setNotificationTarget(data)
    //   } catch (error) {
    //     setError(error)
    //   } finally {
    //     setLoading(false)
    //   }
    // }
    // fetchNotificationTarget()
  }, [id])
  if (loading) {
    return <div>{translate('loading')}</div>
  }
  if (error) {
    return (
      <div>
        {translate('error_787aa1')} {error.message}
      </div>
    )
  }
  return (
    <div>
      <h1>{translate('editNotificationTarget')}</h1>
      <form>
        <label>
          {translate('name_71dd2e')}
          <input type='text' value={notificationTarget.name} />
        </label>
        <label>
          {translate('email_4c4e6b')}
          <input type='email' value={notificationTarget.email} />
        </label>
        <button type='submit'>{translate('save')}</button>
      </form>
    </div>
  )
}
export default EditNotificationTarget

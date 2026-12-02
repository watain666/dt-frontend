import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
const PrivacyPolicyView = () => {
  useTranslation('app')
  return (
    <div>
      <h1>{translate('privacyPolicy')}</h1>
      <p>{translate('favoroLLCWeUsOrOurOperatesTheDonetick')}</p>
      <h2>{translate('informationWeCollect')}</h2>
      <p>
        <strong>{translate('personalData')}</strong>{' '}
        {translate('whenYouRegisterForAnAccountOrUseThe')}
      </p>
      <p>
        <strong>{translate('usageData')}</strong>{' '}
        {translate('weCollectInformationOnHowYouUseTheService')}
      </p>
      <p>
        <strong>{translate('taskData')}</strong>{' '}
        {translate('weStoreTheTasksAndChoresYouCreateWithin')}
      </p>
      <h2>{translate('howWeUseYourInformation')}</h2>
      <p>
        <strong>{translate('provideAndMaintainTheService')}</strong>{' '}
        {translate('weUseYourInformationToOperateMaintainAndImprove')}
      </p>
      <p>
        <strong>{translate('communicateWithYou')}</strong>{' '}
        {translate('weMayUseYourEmailAddressToSendYou')}
      </p>
      <p>
        <strong>{translate('analyzeUsage')}</strong>{' '}
        {translate('weAnalyzeUsageDataToUnderstandHowTheService')}
      </p>
      <h2>{translate('howWeShareYourInformation')}</h2>
      <p>
        <strong>{translate('withYourConsent')}</strong>{' '}
        {translate('weWillNotShareYourPersonalDataWithThird')}
      </p>
      <p>
        <strong>{translate('serviceProviders')}</strong>{' '}
        {translate('weMayEngageThirdPartyCompaniesOrIndividualsTo')}
      </p>
      <p>
        <strong>{translate('complianceWithLaw')}</strong>{' '}
        {translate('weMayDiscloseYourPersonalDataIfRequiredTo')}
      </p>
      <h2>{translate('security')}</h2>
      <p>
        {translate('weValueYourPrivacyAndHaveImplementedReasonableSecurity')}
      </p>
      <h2>{translate('yourChoices')}</h2>
      <p>
        <strong>{translate('accountInformation')}</strong>{' '}
        {translate('youCanUpdateOrCorrectYourAccountInformationAt')}
      </p>
      <p>
        <strong>{translate('marketingCommunications')}</strong>{' '}
        {translate('youCanOptOutOfReceivingPromotionalEmailsBy')}
      </p>
      <h2>{translate('childrenSPrivacy')}</h2>
      <p>{translate('ourServiceIsNotIntendedForChildrenUnder13')}</p>
      <h2>{translate('changesToThisPrivacyPolicy')}</h2>
      <p>{translate('weMayUpdateOurPrivacyPolicyFromTimeTo')}</p>
      <h2>{translate('contactUs')}</h2>
      <p>{translate('ifYouHaveAnyQuestionsAboutThisPrivacyPolicy')}</p>
      <p>{translate('favoroLLC')}</p>
    </div>
  )
}
export default PrivacyPolicyView

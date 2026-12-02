import { useTranslation } from 'react-i18next'
import { translate } from '../../i18n/translate'
import React from 'react'
const TermsView = () => {
  useTranslation('app')
  return (
    <div
      style={{
        maxWidth: '800px',
        margin: '0 auto',
        padding: '20px',
        lineHeight: '1.6',
      }}
    >
      <h1>{translate('termsOfService')}</h1>
      <p>
        <em>{translate('effectiveDateJanuary12024')}</em>
      </p>

      <p>{translate('theseTermsOfServiceTermsGovernYourAccessTo')}</p>

      <div
        style={{
          backgroundColor: '#f5f5f5',
          padding: '15px',
          borderRadius: '5px',
          margin: '20px 0',
        }}
      >
        <h3>{translate('importantCloudVsSelfHostedServices')}</h3>
        <p>
          {translate('donetickIsAvailableInTwoDeploymentModelsWithDifferent')}
        </p>
        <ul>
          <li>
            <strong>{translate('cloudHostedService')}</strong>{' '}
            {translate('hostedAtDonetickComWhereWeProvideInfrastructureAnd')}
          </li>
          <li>
            <strong>{translate('selfHostedService')}</strong>{' '}
            {translate('openSourceSoftwareYouDeployOnYourOwnInfrastructure')}
          </li>
        </ul>
        <p>
          {translate('pleaseReviewTheApplicableSectionsCarefullyAsTheyDefine')}
        </p>
      </div>

      <h2>{translate('text1Definitions')}</h2>
      <ul>
        <li>
          <strong>{translate('cloudService')}</strong>{' '}
          {translate('refersToTheDonetickPlatformHostedAtDonetickCom')}
        </li>
        <li>
          <strong>{translate('selfHostedService_633b76')}</strong>{' '}
          {translate('refersToTheOpenSourceDonetickSoftwareDeployedOn')}
        </li>
        <li>
          <strong>{translate('content')}</strong>{' '}
          {translate('meansAllDataInformationTasksFilesAndOtherMaterials')}
        </li>
        <li>
          <strong>{translate('circle_5eba1f')}</strong>{' '}
          {translate('meansACollaborativeWorkspaceSharedBetweenUsersForTask')}
        </li>
      </ul>

      <h2>{translate('text2EligibilityAndAccountRegistration')}</h2>
      <ul>
        <li>{translate('youMustBeAtLeast13YearsOldTo')}</li>
        <li>{translate('usersUnder18MustHaveParentalConsent')}</li>
        <li>
          {translate('youAreResponsibleForMaintainingTheConfidentialityOfYour')}
        </li>
        <li>
          {translate(
            'youMustProvideAccurateAndCompleteInformationWhenCreating',
          )}
        </li>
        <li>{translate('onePersonOrLegalEntityMayMaintainOnlyOne')}</li>
      </ul>

      <h2>{translate('text3CloudHostedServiceTerms')}</h2>
      <p>
        <em>{translate('thisSectionAppliesOnlyToUsersOfTheCloud')}</em>
      </p>

      <h3>{translate('text31ServiceAvailabilityAndUptime')}</h3>
      <ul>
        <li>{translate('weStriveToMaintain995UptimeForThe')}</li>
        <li>
          {translate('scheduledMaintenanceWillBeAnnouncedAtLeast24Hours')}
        </li>
        <li>{translate('weReserveTheRightToTemporarilySuspendServiceFor')}</li>
        <li>{translate('noSLACreditsOrCompensationAreProvidedForDowntime')}</li>
      </ul>

      <h3>{translate('text32DataOwnershipAndResponsibility')}</h3>
      <ul>
        <li>
          <strong>{translate('yourData')}</strong>{' '}
          {translate('youRetainOwnershipOfAllContentYouCreateOr')}
        </li>
        <li>
          <strong>{translate('ourResponsibility')}</strong>{' '}
          {translate('weProvideSecureHostingBackupAndInfrastructureManagement')}
        </li>
        <li>
          <strong>{translate('dataPortability')}</strong>{' '}
          {translate('youCanExportYourDataAtAnyTimeThrough')}
        </li>
        <li>
          <strong>{translate('dataRetention')}</strong>{' '}
          {translate('weRetainYourDataFor90DaysAfterAccount')}
        </li>
      </ul>

      <h3>{translate('text33SubscriptionsAndBilling')}</h3>
      <ul>
        <li>
          {translate('cloudServiceSubscriptionsAreBilledMonthlyOrAnnuallyIn')}
        </li>
        <li>
          {translate(
            'subscriptionFeesWillAutomaticallyRenewUnlessCancelledBeforeThe',
          )}
        </li>
        <li>{translate('youMayCancelYourSubscriptionAtAnyTimeThrough')}</li>
        <li>{translate('uponCancellationYouRetainAccessUntilTheEndOf')}</li>
        <li>{translate('weMayModifySubscriptionPricesWith30DaysAdvance')}</li>
        <li>{translate('refundsAreConsideredOnACaseByCaseBasis')}</li>
      </ul>

      <h3>{translate('text34CloudServiceLimitations')}</h3>
      <ul>
        <li>{translate('storageLimitsApplyBasedOnYourSubscriptionTier')}</li>
        <li>{translate('apiRateLimitsMayBeEnforcedToEnsureService')}</li>
        <li>
          {translate('weMaySuspendAccountsThatExceedReasonableUsageLimits')}
        </li>
      </ul>

      <h2>{translate('text4SelfHostedServiceTerms')}</h2>
      <p>
        <em>
          {translate('thisSectionAppliesToUsersDeployingDonetickOnTheir')}
        </em>
      </p>

      <h3>{translate('text41OpenSourceLicense')}</h3>
      <ul>
        <li>{translate('theSelfHostedServiceIsProvidedUnderTheMIT')}</li>
        <li>{translate('youMayModifyDistributeAndUseTheSoftwareFor')}</li>
        <li>
          {translate('attributionToDonetickMustBeMaintainedInDerivativeWorks')}
        </li>
        <li>{translate('noWarrantyOrSupportIsProvidedForSelfHosted')}</li>
      </ul>

      <h3>{translate('text42UserResponsibility')}</h3>
      <ul>
        <li>
          <strong>{translate('infrastructure')}</strong>{' '}
          {translate('youAreSolelyResponsibleForHostingMaintenanceSecurityAnd')}
        </li>
        <li>
          <strong>{translate('dataProtection')}</strong>{' '}
          {translate('youAreTheDataControllerAndResponsibleForCompliance')}
        </li>
        <li>
          <strong>{translate('updates')}</strong>{' '}
          {translate('youAreResponsibleForApplyingSecurityUpdatesAndPatches')}
        </li>
        <li>
          <strong>{translate('support')}</strong>{' '}
          {translate('noTechnicalSupportIsProvidedForSelfHostedInstallations')}
        </li>
      </ul>

      <h3>{translate('text43LimitationOfOurResponsibility')}</h3>
      <ul>
        <li>
          {translate('weProvideNoGuaranteesAboutThePerformanceOrSecurity')}
        </li>
        <li>{translate('weAreNotResponsibleForAnyDataLossSecurity')}</li>
        <li>
          {translate(
            'technicalSupportIsLimitedToCommunityForumsAndDocumentation',
          )}
        </li>
      </ul>

      <h2>{translate('text5AcceptableUsePolicy')}</h2>
      <p>
        <em>{translate('appliesToBothCloudAndSelfHostedServices')}</em>
      </p>

      <h3>{translate('youMayNotUseOurServicesTo')}</h3>
      <ul>
        <li>{translate('violateAnyApplicableLawsOrRegulations')}</li>
        <li>{translate('infringeOnIntellectualPropertyRights')}</li>
        <li>{translate('transmitMaliciousCodeOrConductSecurityAttacks')}</li>
        <li>{translate('harassAbuseOrHarmOtherUsers')}</li>
        <li>{translate('distributeSpamOrUnwantedCommunications')}</li>
        <li>
          {translate(
            'attemptToReverseEngineerOurProprietarySystemsCloudService',
          )}
        </li>
        <li>{translate('resellOrRedistributeTheServiceWithoutPermission')}</li>
      </ul>

      <h2>{translate('text6ContentAndData')}</h2>

      <h3>{translate('text61YourContentRights')}</h3>
      <ul>
        <li>{translate('youRetainOwnershipOfAllContentYouCreate')}</li>
        <li>{translate('youGrantUsTheNecessaryRightsToOperateThe')}</li>
        <li>{translate('youAreResponsibleForEnsuringYouHaveRightsTo')}</li>
      </ul>

      <h3>{translate('text62ContentRestrictions')}</h3>
      <ul>
        <li>{translate('contentMustNotViolateAnyLawsOrThirdParty')}</li>
        <li>
          {translate('contentMustNotContainMaliciousCodeOrHarmfulMaterials')}
        </li>
        <li>{translate('weMayRemoveContentThatViolatesTheseTermsCloud')}</li>
      </ul>

      <h2>{translate('text7PrivacyAndSecurity')}</h2>
      <ul>
        <li>{translate('yourPrivacyIsImportantToUsPleaseReviewOur')}</li>
        <li>
          {translate('weImplementIndustryStandardSecurityMeasuresCloudService')}
        </li>
        <li>
          {translate('youAreResponsibleForSecurityInSelfHostedDeployments')}
        </li>
        <li>
          {translate('reportSecurityVulnerabilitiesToSecurityDonetickCom')}
        </li>
      </ul>

      <h2>{translate('text8IntellectualProperty')}</h2>
      <ul>
        <li>{translate('theDonetickNameLogoAndProprietaryFeaturesAreOur')}</li>
        <li>{translate('theOpenSourceCodebaseIsLicensedUnderMITLicense')}</li>
        <li>
          {translate('youMayNotUseOurTrademarksWithoutWrittenPermission')}
        </li>
      </ul>

      <h2>{translate('text9ThirdPartyIntegrations')}</h2>
      <ul>
        <li>
          {translate(
            'donetickIntegratesWithThirdPartyServicesTelegramDiscordWebhooks',
          )}
        </li>
        <li>{translate('yourUseOfTheseIntegrationsIsSubjectToTheir')}</li>
        <li>
          {translate('weAreNotResponsibleForThirdPartyServiceAvailability')}
        </li>
      </ul>

      <h2>{translate('text10LiabilityAndWarranties')}</h2>

      <h3>{translate('text101DisclaimerOfWarranties')}</h3>
      <p>{translate('ourServicesAreProvidedAsIsAndAsAvailable')}</p>

      <h3>{translate('text102CloudServiceLiability')}</h3>
      <ul>
        <li>{translate('ourTotalLiabilityForTheCloudServiceIsLimited')}</li>
        <li>{translate('weAreNotLiableForIndirectIncidentalSpecialOr')}</li>
        <li>
          {translate(
            'weMaintainAppropriateInsuranceAndImplementSecurityBestPractices',
          )}
        </li>
      </ul>

      <h3>{translate('text103SelfHostedServiceLiability')}</h3>
      <ul>
        <li>{translate('weProvideNoWarrantiesOrGuaranteesForSelfHosted')}</li>
        <li>{translate('ourLiabilityIsLimitedToTheMaximumExtentPermitted')}</li>
        <li>{translate('youAssumeAllRisksAssociatedWithSelfHosting')}</li>
      </ul>

      <h2>{translate('text11Indemnification')}</h2>
      <p>{translate('youAgreeToIndemnifyAndHoldUsHarmlessFrom')}</p>

      <h2>{translate('text12Termination')}</h2>

      <h3>{translate('text121TerminationByYou')}</h3>
      <ul>
        <li>{translate('youMayTerminateYourAccountAtAnyTime')}</li>
        <li>{translate('cloudServiceAccessContinuesUntilTheEndOfYour')}</li>
        <li>{translate('selfHostedServiceYouMayStopUsingTheSoftware')}</li>
      </ul>

      <h3>{translate('text122TerminationByUs')}</h3>
      <ul>
        <li>{translate('weMayTerminateAccountsThatViolateTheseTerms')}</li>
        <li>{translate('weMayDiscontinueTheCloudServiceWith90Days')}</li>
        <li>
          {translate(
            'weWillProvideDataExportCapabilitiesBeforeTerminationWhen',
          )}
        </li>
      </ul>

      <h2>{translate('text13ChangesToTheseTerms')}</h2>
      <ul>
        <li>{translate('weMayUpdateTheseTermsFromTimeToTime')}</li>
        <li>{translate('materialChangesWillBeAnnouncedViaEmailOrIn')}</li>
        <li>
          {translate('continuedUseAfterChangesConstitutesAcceptanceOfNewTerms')}
        </li>
        <li>
          {translate('forSignificantChangesWeMayRequireExplicitAcceptance')}
        </li>
      </ul>

      <h2>{translate('text14DisputeResolution')}</h2>
      <ul>
        <li>
          {translate(
            'weEncourageResolvingDisputesInformallyByContactingUsFirst',
          )}
        </li>
        <li>{translate('theseTermsAreGovernedByTheLawsOfDelaware')}</li>
        <li>{translate('anyDisputesWillBeResolvedInTheCourtsOf')}</li>
        <li>{translate('youMayPursueSmallClaimsCourtForEligibleDisputes')}</li>
      </ul>

      <h2>{translate('text15Miscellaneous')}</h2>
      <ul>
        <li>
          {translate('ifAnyProvisionIsFoundUnenforceableTheRemainderRemains')}
        </li>
        <li>{translate('ourFailureToEnforceAnyRightDoesNotWaive')}</li>
        <li>{translate('theseTermsConstituteTheEntireAgreementBetweenUs')}</li>
        <li>{translate('weMayAssignTheseTermsYouMayNotWithout')}</li>
      </ul>

      <h2>{translate('text16ContactInformation')}</h2>
      <p>{translate('ifYouHaveQuestionsAboutTheseTermsPleaseContact')}</p>
      <ul>
        <li>
          <strong>{translate('email_4c4e6b')}</strong>{' '}
          {translate('legalDonetickCom')}
        </li>
        <li>
          <strong>{translate('support')}</strong>{' '}
          {translate('supportDonetickCom')}
        </li>
        <li>
          <strong>{translate('address')}</strong>{' '}
          {translate('favoroLLCAddressToBeProvided')}
        </li>
      </ul>

      <hr
        style={{
          margin: '40px 0',
        }}
      />
      <p
        style={{
          fontSize: '14px',
          color: '#666',
        }}
      >
        <strong>{translate('lastUpdated_c26d95')}</strong>{' '}
        {translate('january12024')}
        <br />
        {translate('theseTermsOfServiceAreEffectiveImmediatelyForNew')}
      </p>
    </div>
  )
}
export default TermsView

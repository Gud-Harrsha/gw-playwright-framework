import { test, expect, request } from "@playwright/test";
import * as cheerio from "cheerio";
import AutomationScreeningTestData from "../src/testData/AutomationScreeningTestData.json";


test("Verify_Quote_Generation_For_Existing_Account", async({ page }) => {

    // baseURL & endpoint
    const baseURL = "https://dev.techieassociates.com";
    const endpoint = "/pc/PolicyCenter.do";

    // Create the fresh API Context for sending HTTP request
    const apiContext = await request.newContext({baseURL});

    // Make the GET call & extract the csrfToken before Login
    const launchResponse = await apiContext.get(endpoint);
    const $launch = cheerio.load(await launchResponse.text());

    // Verify that we are in Login Page or not?
    const pageTitle = $launch('title').text();
    expect(pageTitle).toContain('Guidewire PolicyCenter');

    const csrfToken = $launch('#csrfToken').attr('value');
    if(!csrfToken) throw new Error("csrfToken not found on Login Page");
    console.log("Before Login csrfToken: ", csrfToken);

    // Step 1: Log in to PolicyCenter.
    const loginResponse = await apiContext.post(endpoint, {
        form : {
            'Login-LoginScreen-LoginDV-username' : 'su',
            'Login-LoginScreen-LoginDV-password' : 'gw',
            csrfToken,
            eventSource : 'Login-LoginScreen-LoginDV-submit_act'
        }
    });

    const $login = cheerio.load(await loginResponse.text());
    const desktopText = $login('[aria-label="Desktop"]').text();
    expect(desktopText).toBe("Desktop");

    const csrfToken1 = $login('#csrfToken').attr('value');
    if(!csrfToken1) throw new Error("csrfToken is not found after login");
    console.log("After Login csrfToken: ", csrfToken1);

    // Step 2: Search for an existing account using an account number.
    const searchAcctNumberResponse = await apiContext.post(endpoint, {
        form : {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : AutomationScreeningTestData.acctNo,
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter' : 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter' : 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter' : 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter' : 'NamedFilter/Open with activity for me',
            csrfToken : csrfToken1,
            eventSource : 'TabBar-AccountTab-AccountTab_AccountNumberSearchItem_Button_act'
        }
    });

    const $acctSummaryTitleValidation = cheerio.load(await searchAcctNumberResponse.text());
    const acctSummartTitle = $acctSummaryTitleValidation("#AccountFile_Summary-ttlBar").text();
    expect(acctSummartTitle).toContain("Account Summary");

    // Step 3: Create a new submission for that account.
    const newSubmissionResponse = await apiContext.post(endpoint, {
        form : {
            'AccountFile_Summary-AccountSummaryDashboard-CurrentPoliciesTileLV-CurrentPolicyTermsListViewTile-CurrentPolicyTermsListViewTile_LV-displayPolicyPeriodByStatus' : 'PolicyFilters.InForceOrScheduledStatusFilter/In Force/Scheduled',
            csrfToken : csrfToken1,
            eventSource : 'AccountFile-AccountFileMenuActions-AccountFileMenuActions_Create-AccountFileMenuActions_NewSubmission_act'
        }
    });

    const $newSubmissionTitleValidation = cheerio.load(await newSubmissionResponse.text());
    const newSubmissionTitle = $newSubmissionTitleValidation("#NewSubmission-NewSubmissionScreen-ttlBar").text();
    expect(newSubmissionTitle).toBe("New Submissions");

    // Extract the Organization, ProducerCode
    const organization = $newSubmissionTitleValidation('input[name="NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer"]').attr('value');
    const producerCode = $newSubmissionTitleValidation('select[name="NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode"] option:selected').attr('value');
    const quoteType = $newSubmissionTitleValidation('select[name="NewSubmission-NewSubmissionScreen-ProductSettingsDV-QuoteType"] option:selected').attr('value');
    const defaultBaseState = $newSubmissionTitleValidation('select[name="NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultBaseState"] option:selected').attr('value');
    const defaultEffDate = $newSubmissionTitleValidation('input[name="NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate"]').attr('value');

    // Step 4: Select the submission.
    const selectProductResponse = await apiContext.post(endpoint, {
        form : {
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer' : organization!,
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode' : producerCode!,
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-CreateSingle' : true,
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-QuoteType' : quoteType!,
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultBaseState' : defaultBaseState!,
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate_date' : defaultEffDate!,
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate' : defaultEffDate!,
            csrfToken : csrfToken1,
            eventSource : 'NewSubmission-NewSubmissionScreen-ProductOffersDV-ProductSelectionLV-4-addSubmission_act'
        }
    });

    const { cookies } = await apiContext.storageState();
    await page.context().addCookies(cookies);
    await page.goto("https://dev.techieassociates.com/pc/PolicyCenter.do");

    const $qualificationTitleValidation = cheerio.load(await selectProductResponse.text());
    const qualificationTitle = $qualificationTitleValidation('#SubmissionWizard-SubmissionWizard_PreQualificationScreen-ttlBar').text();
    expect(qualificationTitle).toBe('Qualification');

    // Extract the value for Policy Type
    const policyTypeElements = $qualificationTitleValidation('select[name="SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType"] option');
    let policyTypeValue;
    for(let element of policyTypeElements) {
        if($qualificationTitleValidation(element).text() === AutomationScreeningTestData.policyType) {
            policyTypeValue = $qualificationTitleValidation(element).attr('value');
        }
    }

    // Step 5: Enter the required policy information.
    const afterSelectingPolicyTypeResponse = await apiContext.post(endpoint, {
        form : {
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType' : policyTypeValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput' : false,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput' : false,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput' : false,
            csrfToken : csrfToken1,
            eventSource : '_refresh_',
            pocTrigger : 'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType'
        }
    });

    const $validatePolicyType = cheerio.load(await afterSelectingPolicyTypeResponse.text());
    expect($validatePolicyType('select[name="SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType"] option:selected').text()).toBe(AutomationScreeningTestData.policyType);

    // Extract the value for Coverage Form
    const coverageFormElements = $validatePolicyType('select[name="SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm"] option');
    let coverageFormValue;
    for(let element of coverageFormElements) {
        if($validatePolicyType(element).text() === AutomationScreeningTestData.coverageForm) {
            coverageFormValue = $validatePolicyType(element).attr('value');
        }
    }

    const afterSelectingCovFormResponse = await apiContext.post(endpoint, {
        form : {
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType' : policyTypeValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm' : coverageFormValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput' : false,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput' : false,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput' : false,
            csrfToken : csrfToken1,
            eventSource : '_refresh_',
            pocTrigger : 'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm'
        }
    });

    const $validateCovForm = cheerio.load(await afterSelectingCovFormResponse.text());
    expect($validateCovForm('select[name="SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm"] option:selected').text()).toBe(AutomationScreeningTestData.coverageForm);

    const afterSelectingWhoOccupiesThisDwellingResponse = await apiContext.post(endpoint, {
        form : {
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType' : policyTypeValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm' : coverageFormValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput' : false,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput' : false,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput' : AutomationScreeningTestData.whoOccupiesThisDwelling,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput' : false,
            csrfToken : csrfToken1,
            eventSource : '_refresh_',
            pocTrigger : 'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput'
        }
    });

    const $validateWhoOccupiesThisDwelling = cheerio.load(await afterSelectingWhoOccupiesThisDwellingResponse.text());
    expect($validateWhoOccupiesThisDwelling('select[name="SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput"] option:selected').text()).toBe(AutomationScreeningTestData.whoOccupiesThisDwelling);

    const doYouOccupyThisDwellingFullTimeValue = AutomationScreeningTestData.doYouOccupyThisDwellingFullTime === "Yes" ? "true" : "false";
    

    const doYouOccupyThisDwellingFullTimeResponse = await apiContext.post(endpoint, {
        form : {
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType' : policyTypeValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm' : coverageFormValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput' : false,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput' : false,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput' : AutomationScreeningTestData.whoOccupiesThisDwelling,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput' : doYouOccupyThisDwellingFullTimeValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-4-QuestionModalInput-BooleanRadioInput' : false,
            csrfToken : csrfToken1,
            eventSource : '_refresh_',
            pocTrigger : 'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput'
        }
    });

    const $validatedoYouOccupyThisDwellingFullTime = cheerio.load(await doYouOccupyThisDwellingFullTimeResponse.text());
    expect($validatedoYouOccupyThisDwellingFullTime('input[name="SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput"]:checked').attr('value')).toBe(doYouOccupyThisDwellingFullTimeValue);

    const clickOnNextToPolicyInfoScreenResponse = await apiContext.post(endpoint, {
        form : {
             'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType' : policyTypeValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm' : coverageFormValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput' : false,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput' : false,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput' : AutomationScreeningTestData.whoOccupiesThisDwelling,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput' : doYouOccupyThisDwellingFullTimeValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-4-QuestionModalInput-BooleanRadioInput' : false,
            csrfToken : csrfToken1,
            eventSource : 'SubmissionWizard-Next_act',
        }
    });

    const $validatePolicyInfoTitle = cheerio.load(await clickOnNextToPolicyInfoScreenResponse.text());
    expect($validatePolicyInfoTitle('#SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-ttlBar').text()).toBe('Policy Info');

    // Extract values in Policy Info Screen
    const termTypeValue = $validatePolicyInfoTitle('select[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-TermType"] option:selected').attr('value');
    const policyEffDate = $validatePolicyInfoTitle('input[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate"]').attr('value');
    const writtenDateValue = $validatePolicyInfoTitle('input[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate"]').attr('value');
    const UWCompanyValue = $validatePolicyInfoTitle('select[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-UWCompanyInputSet-UWCompany"] option:selected').attr('value');
    
    const clickOnNextToDwellingScreenResponse = await apiContext.post(endpoint, {
        form : {
           'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-TermType' : termTypeValue!,
           'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate_date' :  policyEffDate!,
           'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate' : policyEffDate!,
           'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate_date' : writtenDateValue!,
           'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate' : writtenDateValue!,
           'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-Producer' : organization!,
           'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-ProducerCode' : producerCode!,
           'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-UWCompanyInputSet-UWCompany' : UWCompanyValue!,
            csrfToken : csrfToken1,
            eventSource : 'SubmissionWizard-Next_act'
        }
    });

    const $validateDwellingTitle = cheerio.load(await clickOnNextToDwellingScreenResponse.text());
    expect($validateDwellingTitle('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-ttlBar').text()).toBe('Dwelling');

    const fireProtectionClassElements = $validateDwellingTitle('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingProtectionInputSet-ProtectionClass"] option');
    let fireProtectionClassValue;
    for(let element of fireProtectionClassElements) {
        if($validateDwellingTitle(element).text() === AutomationScreeningTestData.fireProtectionClass) {
            fireProtectionClassValue = $validateDwellingTitle(element).attr('value');
        }
    }

    // Extract the Values from Dwelling Screen
    const locationValue = $validateDwellingTitle('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-Location"] option:selected').attr('value');
    const territoryCodeForHomeownersLine = $validateDwellingTitle('input[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-TerritoryCodeInputSet-0-TerritoryCode"]').attr('value');

    const clickOnNextToDwellingConstructionScreenResponse = await apiContext.post(endpoint, {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-Location' : locationValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-TerritoryCodeInputSet-0-TerritoryCode' : territoryCodeForHomeownersLine!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingProtectionInputSet-ProtectionClass' : fireProtectionClassValue!,
            csrfToken : csrfToken1,
            eventSource : 'SubmissionWizard-Next_act'
        }
    });

    const $validateDwellingConstructionTitle = cheerio.load(await clickOnNextToDwellingConstructionScreenResponse.text());
    expect($validateDwellingConstructionTitle('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingConstructionScreen-ttlBar').text()).toBe('Dwelling Construction');

    const clickOnNextToCoveragesScreenResponse = await apiContext.post(endpoint, {
        form : {
            csrfToken : csrfToken1,
            eventSource : 'SubmissionWizard-Next_act'
        }
    });

    const $validateCoveragesTitle = cheerio.load(await clickOnNextToCoveragesScreenResponse.text());
    expect($validateCoveragesTitle('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-ttlBar').text()).toBe('Coverages');

    // Extract the values from Coverages Screen
    const covAValuationMethodValue = $validateCoveragesTitle('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod"] option:selected').attr('value');
    const covBLimitPct = $validateCoveragesTitle('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit"] option:selected').attr('value');
    const covCLimiPct = $validateCoveragesTitle('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit"] option:selected').attr('value');
    const selfStorageUnitsValue = $validateCoveragesTitle('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits"] option:selected').attr('value');
    const propertyAtOtherResidenceValue = $validateCoveragesTitle('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence"] option:selected').attr('value');
    const covDLimitPct = $validateCoveragesTitle('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit"] option:selected').attr('value');
    const allPerilsValue = $validateCoveragesTitle('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput"] option:selected').attr('value');
    const covELimitValue = $validateCoveragesTitle('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput"] option:selected').attr('value');
    const covFLimitValue = $validateCoveragesTitle('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput"] option:selected').attr('value');

    // Change the CovA Limit
    const changeCovALimitResponse = await apiContext.post(endpoint, {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit' : AutomationScreeningTestData.covALimit,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod' : covAValuationMethodValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit' : covBLimitPct!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit' : covCLimiPct!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits' : selfStorageUnitsValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence' : propertyAtOtherResidenceValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit' : covDLimitPct!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : allPerilsValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : covELimitValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : covFLimitValue!,
            csrfToken : csrfToken1,
            eventSource : '_refresh_',
            pocTrigger : 'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit'
        }
    });

    const $validatecovALimit = cheerio.load(await changeCovALimitResponse.text());
    expect(Number($validatecovALimit('input[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit"]').attr('value')?.replace(/[,]/g, ''))).toBe(AutomationScreeningTestData.covALimit);

    const covCValuationMethodResponse = await apiContext.post(endpoint, {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit' : AutomationScreeningTestData.covALimit,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod' : covAValuationMethodValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance' : AutomationScreeningTestData.coinsurance,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit' : covBLimitPct!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit' : covCLimiPct!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod' : AutomationScreeningTestData.covCValuationMethod,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits' : selfStorageUnitsValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence' : propertyAtOtherResidenceValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit' : covDLimitPct!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : allPerilsValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : covELimitValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : covFLimitValue!,
            csrfToken : csrfToken1,
            eventSource : '_refresh_',
            pocTrigger : 'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod'
        }
    });

    const $validateCoInsuranceValue = cheerio.load(await covCValuationMethodResponse.text());
    expect($validateCoInsuranceValue('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance"] option:selected').text()).toBe(AutomationScreeningTestData.coinsurance);
    expect($validateCoInsuranceValue('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod"] option:selected').text()).toBe(AutomationScreeningTestData.covCValuationMethod);
    
    const lossOfRentalIncomeValue = AutomationScreeningTestData.lossOfRentalIncome === "Yes" ? "true" : "false";

    const afterSelectingProhibitedUse_CivilAuthorityResponse = await apiContext.post(endpoint, {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit' : AutomationScreeningTestData.covALimit,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod' : covAValuationMethodValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance' : AutomationScreeningTestData.coinsurance,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit' : covBLimitPct!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit' : covCLimiPct!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod' : AutomationScreeningTestData.covCValuationMethod,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits' : selfStorageUnitsValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence' : propertyAtOtherResidenceValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit' : covDLimitPct!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent' : lossOfRentalIncomeValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse' : AutomationScreeningTestData.prohibitedUse_CivilAuthority,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : allPerilsValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : covELimitValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : covFLimitValue!,
            csrfToken : csrfToken1,
            eventSource : '_refresh_',
            pocTrigger : 'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse' 
        }
    });

    const $validateLossOfRentalIncome = cheerio.load(await afterSelectingProhibitedUse_CivilAuthorityResponse.text());
    expect($validateLossOfRentalIncome('input[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent"]:checked').next('span').text().trim()).toBe(AutomationScreeningTestData.lossOfRentalIncome);
    expect($validateLossOfRentalIncome('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse"] option:selected').text()).toBe(AutomationScreeningTestData.prohibitedUse_CivilAuthority)

    // Step 6: Click the Quote button.
    const clickOnQuoteBttnResponse = await apiContext.post(endpoint, {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit' : AutomationScreeningTestData.covALimit,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod' : covAValuationMethodValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance' : AutomationScreeningTestData.coinsurance,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit' : covBLimitPct!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit' : covCLimiPct!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod' : AutomationScreeningTestData.covCValuationMethod,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits' : selfStorageUnitsValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence' : propertyAtOtherResidenceValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit' : covDLimitPct!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent' : lossOfRentalIncomeValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse' : AutomationScreeningTestData.prohibitedUse_CivilAuthority,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : allPerilsValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : covELimitValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput' : true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : covFLimitValue!,
            csrfToken : csrfToken1,
            eventSource : 'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-Quote_act',
        }
    });
    const $validateQuoteTitle = cheerio.load(await clickOnQuoteBttnResponse.text());
    expect($validateQuoteTitle('#SubmissionWizard-SubmissionWizard_QuoteScreen-ttlBar').text()).toBe('Quote');

    // Step 7: Verify that the quote is generated successfully.
    expect(Number($validateQuoteTitle('#SubmissionWizard-SubmissionWizard_QuoteScreen-Quote_SummaryDV-TotalCost .gw-value-readonly-wrapper').text().replace(/[$]/g, ''))).toBeGreaterThan(0);
    
    // Step 8: Validate that the submission status is "Quoted".
    expect($validateQuoteTitle('#SubmissionWizard-JobWizardInfoBar-JobLabel').text()).toContain('Quoted');
});
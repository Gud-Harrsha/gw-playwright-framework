import {test, expect, request} from '@playwright/test'

import dotenv from 'dotenv'
dotenv.config()

import * as cheerio from 'cheerio'

import ScreeningHOPData from '../src/testData/ScreeningHOPData.json'

test('New Homeowner Policy Submission for an Existing Account', async({page}) => {
    let baseURL = "https://dev.techieassociates.com";
    const endPoint = "/pc/PolicyCenter.do";

    // creating APIRequestContext using request
    const apiContext = await request.newContext({baseURL});
    
    // sending HTTP GET request to the server, launch Login Page
    const launchResponse = await apiContext.get(endPoint);
    const launchResponseText = await launchResponse.text();
    const $launchPage = cheerio.load(launchResponseText);

    // Extracting the Page Title using cheerio
    const pageTitle= $launchPage('title').text().trim();
    expect(pageTitle).toContain('Guidewire PolicyCenter');

    // extracting the csrfToken
    const csrfToken = $launchPage('#csrfToken').attr('value');

    if(!csrfToken)
    {
        throw new Error("csrfToken was not found");
    }

    console.log("csrfToken: ",csrfToken);

    // Login to Policy center using Valid Credentials
    const loginResponse = await apiContext.post(endPoint, {
        form : {
            'Login-LoginScreen-LoginDV-username' : process.env.PC_Username!,
            'Login-LoginScreen-LoginDV-password' : process.env.PC_Password!,
            csrfToken : csrfToken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
        }
    })

    const loginResponseText = await loginResponse.text();
    const $login = cheerio.load(loginResponseText);

    const desktopValidate = $login('[aria-label="Desktop"]').text().trim();
    expect(desktopValidate).toBe('Desktop');

    const csrfToken1 = $login('#csrfToken').attr('value');

    if(!csrfToken1)
    {
        throw new Error("csrfToken1 was not found");
    }

    console.log("csrfToken1: ",csrfToken1)

    const { cookies }= await apiContext.storageState();
    await page.context().addCookies(cookies)
    await page.goto('https://dev.techieassociates.com/pc/PolicyCenter.do');

    // Take one valid Exitsting Account Number and Search
    const accountSummary = await apiContext.post(endPoint, {
        form : {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : ScreeningHOPData.Account_Number,
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter' : 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter' : 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter' : 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter' : 'NamedFilter/Open with activity for me',
            csrfToken : csrfToken1,
            eventSource: 'TabBar-AccountTab-AccountTab_AccountNumberSearchItem_Button_act'
        }
    })

    const accountSummaryText = await accountSummary.text();
    const $accountSummary = cheerio.load(accountSummaryText);
    const accountSummaryValidate = $accountSummary('#AccountFile_Summary-AccountSummaryDashboard-AccountDetailsDetailViewTile-AccountDetailsDetailViewTile_DV-AccountNumber .gw-value-readonly-wrapper').text().trim();
    expect(accountSummaryValidate).toContain(ScreeningHOPData.Account_Number);

    // click on New Submission from Policy Action Menu
    const newSubmissionPageResponse = await apiContext.post(endPoint, {
        form : {
            'AccountFile_Summary-AccountSummaryDashboard-CurrentPoliciesTileLV-CurrentPolicyTermsListViewTile-CurrentPolicyTermsListViewTile_LV-displayPolicyPeriodByStatus' : 'PolicyFilters.InForceOrScheduledStatusFilter/In Force/Scheduled',
            csrfToken : csrfToken1,
            eventSource: 'AccountFile-AccountFileMenuActions-AccountFileMenuActions_Create-AccountFileMenuActions_NewSubmission_act'
        }
    })

    const newSubmissionPageResponseText = await newSubmissionPageResponse.text();
    const $newSubmissionScreen = cheerio.load( newSubmissionPageResponseText);
    const newSUbmissionScreenValidate = $newSubmissionScreen('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
    expect(newSUbmissionScreenValidate).toBe('New Submissions');

    // Extracting the values from New Submission Screen such has Organization, producer code, Quote Type, Base State, Effective Date
    const organization = $newSubmissionScreen('input[name="NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer"]').attr('value');
    console.log(organization);

    const producerCode = $newSubmissionScreen('select[name="NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode"] option:selected').attr('value');
    console.log(producerCode);

    const quoteType = $newSubmissionScreen('select[name="NewSubmission-NewSubmissionScreen-ProductSettingsDV-QuoteType"] option:selected').attr('value');
    console.log(quoteType);

    const defaultBaseState = $newSubmissionScreen('select[name="NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultBaseState"] option:selected').attr('value');
    console.log(defaultBaseState);

    const defaultEffDate = $newSubmissionScreen('input[name="NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate"]').attr('value');
    console.log(defaultEffDate);

    // Select Line of Business as Homeowners
    const qualificationScreen = await apiContext.post(endPoint, {
        form: {
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer' : organization!,
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode' : producerCode!,
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-CreateSingle' : 'true',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-QuoteType' : quoteType!,
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultBaseState' : defaultBaseState!,
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate_date' : defaultEffDate!,
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate' : defaultEffDate!,
            csrfToken : csrfToken1,
            eventSource: 'NewSubmission-NewSubmissionScreen-ProductOffersDV-ProductSelectionLV-5-addSubmission_act'
        }
    })

    const qualificationScreenText = await qualificationScreen.text();
    const $qualification = cheerio.load(qualificationScreenText);
    const qualificationScreenValidate = $qualification('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
    expect(qualificationScreenValidate).toBe('Qualification');

    // Extract Policy Type Value
    const value = $qualification('select[name="SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType"] option')
    let policyTypeValue;
    for(const policy of value)
    {
        if($qualification(policy).text().trim() === ScreeningHOPData.Policy_Type)
        {
            policyTypeValue = $qualification(policy).attr('value');
        }
    }
    console.log(policyTypeValue);

    // Select Policy Type from drop down
    const policyType = await apiContext.post(endPoint, { 
        form : {
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType' : policyTypeValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput' : 'false',
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput' : 'false',
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput' : 'false',
            csrfToken : csrfToken1,
            eventSource: '_refresh_'
        }
    })

    const policyTypeText = await policyType.text();
    const $policyType = cheerio.load(policyTypeText);
    const policyTypeValidate = $policyType('select[name="SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType"] option:selected').attr('value');
    expect(policyTypeValidate).toBe('hopdwelling');

    // Extract the Coverage Form Value
    const coverageForm = $policyType('select[name="SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm"] option')
    let coverageFormValue;
    for(const coverage of coverageForm)
    {
        if($policyType(coverage).text().trim() === ScreeningHOPData.Coverage_Form)
        {
            coverageFormValue = $policyType(coverage).attr('value');
        }
    }
    console.log(coverageFormValue);

    // select Coverage Form drop down
    const coverageResponse = await apiContext.post(endPoint, {
        form : {
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType' : policyTypeValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm' : coverageFormValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput' : 'false',
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput' : 'false',
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput' : 'false',
            csrfToken : csrfToken1,
            eventSource : '_refresh_'
        }
    })

    const coverageResponseText = await coverageResponse.text();
    const $coverageForm = cheerio.load(coverageResponseText);
    const coverageFormValidate = $coverageForm('select[name="SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm"] option:selected').attr('value');
    expect(coverageFormValidate).toBe('ho2');

    // extract who occupies this dwelling value
    const whoOccupyDwelling = $qualification('select[name="SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput"] option')
    let whoOccupyDwellingValue;
    for(const occupyDwelling of whoOccupyDwelling)
    {
        if($qualification(occupyDwelling).text().trim() === ScreeningHOPData.whoOccupiesDwelling)
        {
            whoOccupyDwellingValue = $qualification(occupyDwelling).attr('value');
        }
    }
    console.log(whoOccupyDwellingValue);


    // select who occupies this dwelling
    const whoOccupyDwellingResponse = await apiContext.post(endPoint, {
        form : {
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType' : policyTypeValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm' : coverageFormValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput' : 'false',
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput' : 'false',
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput' : whoOccupyDwellingValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput' : 'false',
            csrfToken : csrfToken1,
            eventSource: '_refresh_'
        }
    })

    const whoOccupyDwellingResponseText = await whoOccupyDwellingResponse.text();
    const $whoOccupyDwelling = cheerio.load(whoOccupyDwellingResponseText);
    const whoOccupyValidate = $whoOccupyDwelling('select[name="SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput"] option:selected').attr('value');
    expect(whoOccupyValidate).toBe('Myself');

    const doYouOccupyDwellingFullTime = ScreeningHOPData.doYouOccupyDwellingFullTime! ? "true" : "false"

    // select the radio button value do you occupy this dwelling full time yes/no
    const doYouOccupyDwellingFullTimeResponse = await apiContext.post(endPoint, {
        form : {
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType' : policyTypeValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm' : coverageFormValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput' : 'false',
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput': 'false',
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput' : whoOccupyDwellingValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput' : doYouOccupyDwellingFullTime,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-4-QuestionModalInput-BooleanRadioInput' : 'false',
            csrfToken : csrfToken1,
            eventSource : '_refresh_'
        }
    })

    const doYouOccupyDwellingFullTimeResponseText = await doYouOccupyDwellingFullTimeResponse.text();
    const $doYouOccupyDwelling = cheerio.load(doYouOccupyDwellingFullTimeResponseText);
    const doYouOccupyValidate = $doYouOccupyDwelling('input[name="SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput"]:checked').attr('value');
    expect(doYouOccupyValidate).toBe(doYouOccupyDwellingFullTime);

    // After entering all the details click on Next from Qualification Screen
    const policyInforesponse = await apiContext.post(endPoint, {
        form : {
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType' : policyTypeValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm' : coverageFormValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput' : 'false',
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput': 'false',
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput' : whoOccupyDwellingValue!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput' : doYouOccupyDwellingFullTime,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-4-QuestionModalInput-BooleanRadioInput' : 'false',
            csrfToken : csrfToken1,
            eventSource : 'SubmissionWizard-Next_act'
        }
    })

    const policyInforesponseText = await policyInforesponse.text();
    const $policyInfo = cheerio.load(policyInforesponseText);
    const policyInfoValidate = $policyInfo('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
    expect(policyInfoValidate).toBe('Policy Info');

    // Extracting the Policy Info Values such as Term Type, Effective Date
    const termType = $policyInfo('select[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-TermType"] option:selected').attr('value');
    console.log(termType);

    const effectiveDate = $policyInfo('input[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate"]').attr('value');
    console.log(effectiveDate);

    const underWritingCompanies = $policyInfo('select[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-UWCompanyInputSet-UWCompany"] option:selected').attr('value');
    console.log(underWritingCompanies);

    // click on next Button from Policy Info screen
    const dwellingResponse = await apiContext.post(endPoint, {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-TermType' : termType!,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate_date' : effectiveDate!,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate' : effectiveDate!,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate_date' : effectiveDate!,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate' : effectiveDate!,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-Producer' : organization!,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-ProducerCode' : producerCode!,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-UWCompanyInputSet-UWCompany' : underWritingCompanies!,
            csrfToken : csrfToken1,
            eventSource : 'SubmissionWizard-Next_act'
        }
    })

    const dwellingResponseText = await dwellingResponse.text();
    const $dwelling = cheerio.load(dwellingResponseText);
    const dwellingScreenValidate = $dwelling('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
    expect(dwellingScreenValidate).toBe('Dwelling');

    // Extracting the location, territory code, Fire Protection class values
    const location = $dwelling('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-Location"] option:selected').attr('value');
    console.log(location);
    
    const territoryCode = $dwelling('input[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-TerritoryCodeInputSet-0-TerritoryCode"]').attr('value');
    console.log(territoryCode);

    const fireProtectionClass = $dwelling('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingProtectionInputSet-ProtectionClass"] option')
    let fireProtectionValue;
    for(const fire of fireProtectionClass)
    {
        if($dwelling(fire).text().trim() === ScreeningHOPData.FireProtectionValue)
        {
            fireProtectionValue = $dwelling(fire).attr('value');
        }
    }
    
    console.log(fireProtectionValue);


    // select Fire Protection Class and click on next
    const dwellingConstructionResponse = await apiContext.post(endPoint, {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-Location' : location!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-TerritoryCodeInputSet-0-TerritoryCode' : territoryCode!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingProtectionInputSet-ProtectionClass' : fireProtectionValue!,
            csrfToken : csrfToken1,
            eventSource: 'SubmissionWizard-Next_act'
        }
    })

    const dwellingConstructionResponseText = await dwellingConstructionResponse.text();
    const $dwellingConstruction = cheerio.load(dwellingConstructionResponseText);
    const dwellingConstructionValidate = $dwellingConstruction('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
    expect(dwellingConstructionValidate).toBe('Dwelling Construction');

    // click on Next button from Dwelling Construction screen
    const coveragesResponse = await apiContext.post(endPoint, {
        form : {
            csrfToken : csrfToken1,
            eventSource: 'SubmissionWizard-Next_act'
        }
    })

    const coveragesResponseText = await coveragesResponse.text();
    const $coverages = cheerio.load(coveragesResponseText);
    const coveragesScreenValidate = $coverages('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
    expect(coveragesScreenValidate).toBe('Coverages');

    // Extracting the Coverages Screen Values
    const covALimit = $coverages('input[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit"]').attr('value');
    console.log(covALimit);

    const valuationMethod= $coverages('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod"] option:selected').attr('value');
    console.log(valuationMethod);

    const coInsurance = $coverages('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance"] option')
    let coInsuranceValue;
    for(const coInsure of coInsurance)
    {
        if($coverages(coInsure).text().trim() === ScreeningHOPData.CoInsurance)
        {
            coInsuranceValue = $coverages(coInsure).attr('value');
        }
    }
    console.log(coInsuranceValue);

    const covBLimit = $coverages('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit"] option:selected').attr('value');
    console.log(covBLimit);

    const covCLimit = $coverages('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit"] option:selected').attr('value');
    console.log(covCLimit);

    const selfStorageUnits = $coverages('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits"] option:selected').attr('value');
    console.log(selfStorageUnits);

    const propertyAtResidence = $coverages('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence"] option:selected').attr('value');
    console.log(propertyAtResidence);

    const covDLimit = $coverages('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit"] option:selected').attr('value');
    console.log(covDLimit);
    
    const prohibitedUse = $coverages('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse"] option')
    let prohibitedValue;
    for(const prohibited of prohibitedUse)
    {
        if($coverages(prohibited).text().trim() === ScreeningHOPData.ProhobitedUse)
        {
            prohibitedValue = $coverages(prohibited).attr('value');
        }
    }
    console.log(prohibitedValue);

    const allPreils = $coverages('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput"] option:selected').attr('value');
    console.log(allPreils);

    const covELimit = $coverages('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput"] option:selected').attr('value');
    console.log(covELimit);

    const covFLimit = $coverages('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput"] option:selected').attr('value');
    console.log(covFLimit);

    const personalInjury = ScreeningHOPData.PersonalInjury ? "true" : "false";

    // select Loss Of Rental Income as yes/No
    const prohibitedValueResponse = await apiContext.post(endPoint, {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit' : covALimit!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod' : valuationMethod!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit' : coInsuranceValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit' : covCLimit!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits' : selfStorageUnits!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence' : propertyAtResidence!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit' : covDLimit!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse' : prohibitedValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : allPreils!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : covELimit!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : personalInjury,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : covFLimit!,
            csrfToken : csrfToken1,
            eventSOurce: '_refresh_'
        }
    })

    const prohibitedValueResponseText = await prohibitedValueResponse.text();
    const $prohibited = cheerio.load(prohibitedValueResponseText);
    const prohibitedValueResponseValidate = $prohibited('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse"] option:selected').attr('value');
    expect(prohibitedValueResponseValidate).toBe('14 Days');

    // click on next from Coverages
    const modifiersResponse = await apiContext.post(endPoint, {
        form :
         {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit' : covALimit!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod' : valuationMethod!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance' : coInsuranceValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit' : covBLimit!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit' : covCLimit!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits' : selfStorageUnits!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence' : propertyAtResidence!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit' : covDLimit!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse' : prohibitedValue!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : allPreils!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : covELimit!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox': 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : covFLimit!,
            csrfToken : csrfToken1,
            eventSource : 'SubmissionWizard-Next_act'
         }
    })

    const modifiersResponseText = await modifiersResponse.text();
    const $modifiers = cheerio.load(modifiersResponseText);
    const modifiersScreenValidate = $modifiers('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
    expect(modifiersScreenValidate).toBe('Modifiers');

    // click on Next Button from Modifiers
    const riskAnalysisResponse = await apiContext.post(endPoint, {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-LineModifiers-HOPModifiersInputSet-0-BooleanModifier' : 'false',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-LineModifiers-HOPModifiersInputSet-1-BooleanModifier' : 'false',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-0-BooleanModifier' : 'false',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-1-BooleanModifier' : 'false',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-2-BooleanModifier' : 'false',
            csrfToken : csrfToken1,
            eventSource: 'SubmissionWizard-Next_act'
        }
    })

    const riskAnalysisResponseText = await riskAnalysisResponse.text();
    const $riskAnalysis = cheerio.load(riskAnalysisResponseText);
    const riskAnalysisValidate = $riskAnalysis('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
    expect(riskAnalysisValidate).toBe('Risk Analysis');

    // Extracting the View Issues Blocking value
    const viewIssuesBlocking= $riskAnalysis('select[name="SubmissionWizard-Job_RiskAnalysisScreen-RiskAnalysisCV-RiskEvaluationPanelSet-UserViewFilter"] option:selected').attr('value');
    console.log(viewIssuesBlocking);

    // click on Quote
    const quoteResponse = await apiContext.post(endPoint, {
        form : {
            'View Issues Blocking' : viewIssuesBlocking!,
            csrfToken : csrfToken1,
            eventSource : 'SubmissionWizard-Job_RiskAnalysisScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-Quote_act'
        }
    })

    const quoteResponseText = await quoteResponse.text();
    const $quote = cheerio.load(quoteResponseText);
    const quoteScreenValidate = $quote('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
    expect(quoteScreenValidate).toBe('Quote');

    const totalCostValidate = Number($quote('#SubmissionWizard-SubmissionWizard_QuoteScreen-Quote_SummaryDV-TotalCost .gw-value-readonly-wrapper').text().trim().replace(/[$(),]/g, ""));
    expect(totalCostValidate).toBeGreaterThan(0);
    
    const quotedStatus = $quote('#SubmissionWizard-JobWizardInfoBar-JobLabel .gw-label').text().trim();
    expect(quotedStatus).toBe('Submission (Quoted)');



})

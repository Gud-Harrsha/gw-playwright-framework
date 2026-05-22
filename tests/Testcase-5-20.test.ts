import {test, expect, request} from '@playwright/test'
import * as cheerio from 'cheerio'
import dotenv from 'dotenv'
import Logindata from "../src/pages/utilities/Logindata.json"
dotenv.config();
test("Verify that user is able to create PA Policy", async({page}) => {
    // Step 1: Create the  Fresh API Context
    const apiContext = await request.newContext({});
 
    // Step 2: Launch the Login Page
     const launchResponse = await apiContext.get('/pc/PolicyCenter.do');
     const $launch = cheerio.load(await launchResponse.text());
     const username_title =  $launch('#Login-LoginScreen-LoginDV-username_Input');
     expect(username_title.length).toBe(1);
 
     // Step 3: Extract the csrfToken
     const csrfToken = $launch('#csrfToken').attr('value');
     if(!csrfToken) throw new Error('csrfToken is not found');
     console.log('CsrfToken:', csrfToken);
     // Step 4: Login into PolicyCenter
     const loginResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
                'Login-LoginScreen-LoginDV-username' : process.env.pc_username!,
            'Login-LoginScreen-LoginDV-password' : process.env.pc_password!,
            csrfToken,
            eventSource : 'Login-LoginScreen-LoginDV-submit_act'
        }
     });
 
     const  $login = cheerio.load(await loginResponse.text());
      const desktopElement = $login('#TabBar-DesktopTab');
      expect(desktopElement.length).toBe(1);
     
      const csrfToken1 = $login('#csrfToken').attr('value');
     if(!csrfToken1) throw new Error('csrfToken is not found');
     console.log('CsrfToken:', csrfToken1);
 
     // Step New Policy
     const newSubmissionResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
            QuickJump : '',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter' : 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter' : 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter' : 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter' : 'NamedFilter/Open with activity for me',
            csrfToken : csrfToken1!,
            eventSource : 'TabBar-PolicyTab-PolicyTab_NewSubmission_act'
 
        }
     });
     
     const $newSubmissionTitleExtract = cheerio.load(await newSubmissionResponse.text());
     const newSubmissionTitle = $newSubmissionTitleExtract('#NewSubmission-NewSubmissionScreen-ttlBar').text().trim() ?? '';
     expect(newSubmissionTitle).toBe('New Submissions');
 
     // Step Search the Account First & Last Name
     const enterAcctInfoScreenResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
            QuickJump : '',
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-Account' : '',
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer' : '',
            csrfToken : csrfToken1!,
            eventSource : 'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-Account-SelectAccount_act'
        }
     });
     const $enterAcctInfoScreenTitleExtract = cheerio.load(await enterAcctInfoScreenResponse.text());
     const enterAcctInfoScreenTitle = $enterAcctInfoScreenTitleExtract('#NewAccountPopup-NewAccountScreen-ttlBar .gw-TitleBar--title').text().trim() ?? '';
     expect(enterAcctInfoScreenTitle).toBe('Enter Account Information');
 
 
     // Search Response after entering first & last name
     const searchResponse  = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
            QuickJump : '',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-GlobalContactNameInputSet-Name' : '',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-CompanyNameExact' : 'true',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName' : 'Nikhil',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-LastName' : 'Test',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-FirstNameExact' : 'true',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-LastNameExact' : 'true',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : '',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : '',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-County' : '',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : '',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : '',
            csrfToken : csrfToken1!,
            eventSource : 'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-SearchAndResetInputSet-SearchLinksInputSet-Search_act'
        }
     });
 
     const $searchResultTitleExtract = cheerio.load(await searchResponse.text());
     const searchResultsTitle = $searchResultTitleExtract('#NewAccountPopup-NewAccountScreen-NewAccountSearchResultsLV--label').text().trim() ?? '';
     expect(searchResultsTitle).toBe('Search Results');
 
     const acctNumber = $searchResultTitleExtract('#NewAccountPopup-NewAccountScreen-NewAccountSearchResultsLV-0-AccountNumber').text().trim();
     expect(acctNumber.length).toBe(10);
 
     // selecting the account
     const selectedAcctResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form:{
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
            QuickJump : '',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-GlobalContactNameInputSet-Name' : '',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-CompanyNameExact' : 'true',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName' : 'Nikhil',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-LastName' : 'Test',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-FirstNameExact' : 'true',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-LastNameExact' : 'true',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : '',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : '',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-County' : '',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : '',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : '',
            csrfToken : csrfToken1,
            eventSource : 'NewAccountPopup-NewAccountScreen-NewAccountSearchResultsLV-0-_Select_act'
        }
     });
 
     const $actNumberValidate = cheerio.load(await selectedAcctResponse.text());
     const recievedActNumber= $actNumberValidate('#NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-Account .gw-picker-input').attr('value');
     expect(recievedActNumber).toBe(acctNumber);
 
     // step 5 User either enters the Producer Organization Name or retrieves the Producer Organization Name using the Search feature
 
    const OrganizationResponse = await apiContext.post('/pc/PolicyCenter.do' ,{
        form: {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
            QuickJump : '',
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-Account' : acctNumber,
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer' : '',
            csrfToken : csrfToken1,
            eventSource: 'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer-SelectOrganization_act'
        }
    });
 
    const $organizationTitle = cheerio.load(await OrganizationResponse.text());
    const organizationExtract = $organizationTitle('#OrganizationSearchPopup-OrganizationSearchPopupScreen-ttlBar .gw-TitleBar--title').text().trim();
    expect(organizationExtract).toBe('Organizations');
 
    // enter the orginazation name and search
    const OrganizationSearchResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
             'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
            QuickJump : '',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name' : 'Enigma Fire & Casualty',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-Type' : '',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : '',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : '',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : '',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : '',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-Tier' : '',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-ProducerCode' : '',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-BranchCode' : '',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-PolicyNumber' : '',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-AccountNumber' : '',
            csrfToken : csrfToken1,
            eventSource : 'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-SearchAndResetInputSet-SearchLinksInputSet-Search_act'
        }
    });
 
    const $organizationSearchTitleExtract = cheerio.load(await OrganizationSearchResponse.text());
    const producerOrgName = $organizationSearchTitleExtract('#OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchResultsLV .gw-value-readonly-wrapper').text().trim();
    expect(producerOrgName).toContain('Enigma Fire & Casualty');
 
    // select the organization using select button
    const selectedOrgName = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
            QuickJump : '',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name' : 'Enigma Fire & Casualty',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-Type' : '',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : '',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : '',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : '',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : '',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-Tier' : '',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-ProducerCode' : '',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-BranchCode' : '',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-PolicyNumber' : '',
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-AccountNumber' : '',
            csrfToken: csrfToken1,
            eventSource: 'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchResultsLV-0-_Select_act'
        }
    });
 
    const $selectedOrgNameText = cheerio.load(await selectedOrgName.text());
    const validateNewSubScreen = $selectedOrgNameText('#NewSubmission-NewSubmissionScreen-ttlBar').text().trim();
    expect(validateNewSubScreen).toBe('New Submissions');
 
    // selecting the producer code
    const producerCodeResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
             'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
            QuickJump : '',
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-Account' : acctNumber,
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer' : 'Enigma Fire & Casualty',
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode' : 'ProducerCode:4',
            csrfToken : csrfToken1,
            eventSource : '_refresh_',
            pocTrigger : 'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode'
        }
    });
 
 
    const $producerCodeText = cheerio.load(await producerCodeResponse.text());
    const producerCodeValidate = $producerCodeText('#NewSubmission-NewSubmissionScreen-ProductSettingsDV-SelectProducts').text().trim();
    expect(producerCodeValidate).toBe('Product Offers');
 
    //step 6: User selects the Quick Quote from the Quote Type drop down and clicks PA
    const quickQUoteResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
             'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
            QuickJump : '',
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-Account' : acctNumber,
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer' : 'Enigma Fire & Casualty',
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode' : 'ProducerCode:4',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-CreateSingle' : 'true',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-QuoteType' : 'Quick',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultBaseState' : 'NY',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate_era' : '',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate_date' : '05/20/2026',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate_time' : '',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate_ampm' : '',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDat' : '05/20/2026',
            csrfToken : csrfToken1,
            eventSource: '_refresh_',
            pocTrigger: 'NewSubmission-NewSubmissionScreen-ProductSettingsDV-QuoteType'
           
        }
    });
 
    // select the personal auto
    const ProductSelectResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
            QuickJump : '',
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-Account' : acctNumber,
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer' : 'Enigma Fire & Casualty',
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode' : 'ProducerCode:4',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-CreateSingle' : 'true',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-QuoteType' : 'Quick',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultBaseState' : 'NY',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate_era' : '',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate_date' : '05/20/2026',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate_time' : '',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate_ampm' : '',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDat' : '05/20/2026',
            csrfToken : csrfToken1,
            eventSource: 'NewSubmission-NewSubmissionScreen-ProductOffersDV-ProductSelectionLV-8-addSubmission_act',
        }
    });
 
    const $validateQuickQuoteInfoScrExtract = cheerio.load(await ProductSelectResponse.text());
    const quickQuoteInfo = $validateQuickQuoteInfoScrExtract('#QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-ttlBar').text().trim() ?? '';
    expect(quickQuoteInfo).toBe('Quick Quote Information');
   
    // adding the driver
    const selectDriversResponse  = await apiContext.post('/pc/policyCenter.do', {
        form : {
         'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
            QuickJump : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-TermType' : 'HalfYear',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-BaseState' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-EffectiveDate_era' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-EffectiveDate_date' : '05/20/2026',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-EffectiveDate_time' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-EffectiveDate_ampm' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-EffectiveDate' : '05/20/2026',
            csrfToken : csrfToken1,
            eventSource : 'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-AddDriverButton-AddExistingContact-0-UnassignedDriver_act'  
        }
    });
   
   
    // Select the Vehicle
    const addVehicleResponse = await apiContext.post('/pc/policyCenter.do', {
        form : {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
            QuickJump : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-TermType' : 'HalfYear',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-BaseState' : 'NY',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-EffectiveDate_era' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-EffectiveDate_date' : '05/20/2026',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-EffectiveDate_time' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-EffectiveDate_ampm' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-EffectiveDate' : '05/20/2026',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-GlobalPersonNameInputSet-FirstName' : 'Nikhil',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-GlobalPersonNameInputSet-LastName' : 'Test',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-DateOfBirth_era' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-DateOfBirth_date' : '03/21/1999',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-DateOfBirth_time' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-DateOfBirth_ampm' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-DateOfBirth' : '03/21/1999',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-MaritalStatus' : 'S',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-NumberOfAccidents' : '0',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-NumberOfViolations' : '0',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-YearLicensed' : '2019',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-TrainingClassType' : 'DriversTraining',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-DateCompletedTrainingClass_era' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-DateCompletedTrainingClass_date' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-DateCompletedTrainingClass_time' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-DateCompletedTrainingClass_ampm' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-DateCompletedTrainingClass' : '',
            csrfToken : csrfToken1,
            eventSource : 'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-VehicleDetails1-PAQuickQuoteVehiclePanelSet-AddVehicleButton_act'
        }
    });
 
    // Extract the Primary Driver System Generated Id
    const $primaryDriverNumExtract = cheerio.load(await addVehicleResponse.text());
    let primaryDriverUno : string = '';
    let i = 0;
    while(primaryDriverUno === ''){
    let extractedText = $primaryDriverNumExtract("select[name='QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-VehicleDetails1-PAQuickQuoteVehiclePanelSet-PrimaryDriver'] option").eq(i).attr('value');
    if(extractedText?.includes("PolicyDriver:")){
        primaryDriverUno = extractedText;
        console.log(primaryDriverUno);
    }
       i++;
    }
 
    expect(primaryDriverUno).toBeDefined();
 
    // After Select the new Vehicle details
 
    const newVehicleResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
           'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
            QuickJump : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-TermType' : 'HalfYear',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-BaseState' : 'NY',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-EffectiveDate_era' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-EffectiveDate_date' : '05/20/2026',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-EffectiveDate_time' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-EffectiveDate_ampm' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-EffectiveDate' : '05/20/2026',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-GlobalPersonNameInputSet-FirstName' : 'Nikhil',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-GlobalPersonNameInputSet-LastName' : 'Test',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-DateOfBirth_era' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-DateOfBirth_date' : '03/21/1999',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-DateOfBirth_time' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-DateOfBirth_ampm': '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-DateOfBirth' : '03/21/1999',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-MaritalStatus' : 'S',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-NumberOfAccidents' : '0',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-NumberOfViolations' : '0',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-YearLicensed' : '2019',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-TrainingClassType': 'DriversTraining',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-DateCompletedTrainingClass_era' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-DateCompletedTrainingClass_date' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-DateCompletedTrainingClass_time' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-DateCompletedTrainingClass_ampm' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-DriverDetails1-PAQuickQuoteDriverPanelSet-DateCompletedTrainingClass' : '',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-VehicleDetails1-PAQuickQuoteVehiclePanelSet-Year' : '2001',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-VehicleDetails1-PAQuickQuoteVehiclePanelSet-Make' : 'Honda',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-VehicleDetails1-PAQuickQuoteVehiclePanelSet-Model' : 'Accord LX',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-VehicleDetails1-PAQuickQuoteVehiclePanelSet-CostNew' : '1,233',
            'QuickSubmissionWizard-LOBWizardStepGroup-LineQuickWizardStepSet-PAQuickSubmission_InfoScreen-VehicleDetails1-PAQuickQuoteVehiclePanelSet-PrimaryDriver' : primaryDriverUno!,
            csrfToken : csrfToken1,
            eventSource : 'QuickSubmissionWizard-Next_act'
        }
    });
 
   
    const $newVehicleResponseText = cheerio.load(await newVehicleResponse.text());
    const quoteExtraction = $newVehicleResponseText('#QuickSubmissionWizard-QuickSubmission_QuoteScreen-ttlBar').text().trim();
    expect(quoteExtraction).toBe('Quote');
 
    // click on quote
    const quoteResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
            QuickJump : '',
            'QuickSubmissionWizard-QuickSubmission_QuoteScreen-OfferingSelection' : 'Basic Program',
            'QuickSubmissionWizard-QuickSubmission_QuoteScreen-QuickSubmission_QuoteDetailsPanelSet-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'QuickSubmissionWizard-QuickSubmission_QuoteScreen-QuickSubmission_QuoteDetailsPanelSet-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-LiabilityTermInput' : '250/500/100',
            'QuickSubmissionWizard-QuickSubmission_QuoteScreen-QuickSubmission_QuoteDetailsPanelSet-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'QuickSubmissionWizard-QuickSubmission_QuoteScreen-QuickSubmission_QuoteDetailsPanelSet-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : '5,000',
            'QuickSubmissionWizard-QuickSubmission_QuoteScreen-QuickSubmission_QuoteDetailsPanelSet-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'QuickSubmissionWizard-QuickSubmission_QuoteScreen-QuickSubmission_QuoteDetailsPanelSet-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-2-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-PackageTermInput' : '25/50',
            'QuickSubmissionWizard-QuickSubmission_QuoteScreen-QuickSubmission_QuoteDetailsPanelSet-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'QuickSubmissionWizard-QuickSubmission_QuoteScreen-QuickSubmission_QuoteDetailsPanelSet-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'QuickSubmissionWizard-QuickSubmission_QuoteScreen-QuickSubmission_QuoteDetailsPanelSet-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : '$25 / Day',
            'QuickSubmissionWizard-QuickSubmission_QuoteScreen-QuickSubmission_QuoteDetailsPanelSet-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-OptionTermInput' : '$2,000 / Mth',
            'QuickSubmissionWizard-QuickSubmission_QuoteScreen-QuickSubmission_QuoteDetailsPanelSet-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-2-CovTermInputSet-OptionTermInput' : '$50,000',
            'QuickSubmissionWizard-QuickSubmission_QuoteScreen-QuickSubmission_QuoteDetailsPanelSet-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-3-CovTermInputSet-OptionTermInput' : '',
            'QuickSubmissionWizard-QuickSubmission_QuoteScreen-QuickSubmission_QuoteDetailsPanelSet-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-4-CovTermInputSet-BooleanTermInput' : 'false',
            'QuickSubmissionWizard-QuickSubmission_QuoteScreen-QuickSubmission_QuoteDetailsPanelSet-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-5-CovTermInputSet-BooleanTermInput' : 'false',
            'QuickSubmissionWizard-QuickSubmission_QuoteScreen-QuickSubmission_QuoteDetailsPanelSet-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-6-CovTermInputSet-OptionTermInput' : '$2,000',
            'QuickSubmissionWizard-QuickSubmission_QuoteScreen-QuickSubmission_QuoteDetailsPanelSet-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-7-CovTermInputSet-OptionTermInput' : '',
            csrfToken : csrfToken1,
            eventSource: 'QuickSubmissionWizard-QuickSubmission_QuoteScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-Quote_act'
        }
    });
 
    const $quoteResponseText= cheerio.load(await quoteResponse.text());
    const quoteStatus = $quoteResponseText('.gw-Wizard--titles .gw-Wizard--SubTitle').text().trim() ?? '';
    expect(quoteStatus).toBe('Quoted');
    console.log("status: ", quoteStatus);
 
    // return to quote screen
    const returnToQuote = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
            QuickJump : '',
            csrfToken : csrfToken1,
            eventSource: 'UWBlockProgressIssuesPopup-__crumb___act'
        }
    });
 
    const $returnToQuoteText = cheerio.load(await returnToQuote.text());
    const totalCostExtract = $returnToQuoteText('#QuickSubmissionWizard-QuickSubmission_QuoteScreen-TotalCost').text().trim();
    expect(!(totalCostExtract === '')).toBeTruthy();
    console.log("Total cost: ",totalCostExtract);
})

test("Release Lock button validation in Risk Analysis screen", async({page}) => {
    dotenv.config();
     const apiContext = await request.newContext({});
    const launchResponse = await apiContext.post('/pc/PolicyCenter.do');
 
    const $launch = cheerio.load(await launchResponse.text());
    const username_title = $launch('#Login-LoginScreen-LoginDV-username_Input');
    expect(username_title.length).toBe(1);
    const csrfToken = $launch('#csrfToken').attr('value');
    if(!csrfToken) throw new Error('csrfToken is not found');
    console.log('csrfToken: ', csrfToken);
 
    const loginResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
             'Login-LoginScreen-LoginDV-username' : process.env.pc_username!,
            'Login-LoginScreen-LoginDV-password' : process.env.pc_password!,
            csrfToken,
            eventSource : 'Login-LoginScreen-LoginDV-submit_act'
        }
    });
    const $login = cheerio.load(await loginResponse.text());
    const desktop = $login('#TabBar-DesktopTab');
    expect(desktop.length).toBe(1);
    const csrftoken2 =  $login('#csrfToken').attr('value');
    if(!csrftoken2) throw new Error('csrfToken is not found');
    console.log('csrfToken2: ', csrftoken2);
 
    
    
    


    //const loginValidation = $loginresponsetext('#Underwriter_MySummary-ttlBar .gw-TitleBar--title').text()
    //expect(loginValidation).toContain("My Summary")
    
    // Step2: Searching for submission number

    const submissionresponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': Logindata.submission_number,
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            QuickJump: '',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter': 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter': 'NamedFilter/Open with activity for me',
            csrfToken: csrftoken2!,
            eventSource: 'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem_Button_act'
        }
    })

    // Step 2 validation: Lands in Offerings screen

    const $submissionresponsetext = cheerio.load(await submissionresponse.text())
    const submissionvalidation = $submissionresponsetext('#SubmissionWizard-OfferingScreen-ttlBar .gw-TitleBar--title').text()
    expect(submissionvalidation).toContain("Offerings") 
  

    // Step 3: Moving to Risk Analysis screen

    const screenresponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            QuickJump: '',
            'SubmissionWizard-OfferingScreen-OfferingSelection': '',
            csrfToken: csrftoken2!,
            eventSource: 'SubmissionWizard-RiskAnalysis_act'

        }
    })

    // Step 3 Validation: Proof that you are in risk Analysis screen

    const $screenresponsetext = cheerio.load(await screenresponse.text())
    const screenvalidation = $screenresponsetext('#SubmissionWizard-Job_RiskAnalysisScreen-0 .gw-TitleBar--title').text()
    expect(screenvalidation).toContain("Risk Analysis")
    

    // const lockForReviewValidation = $screenresponsetext('#SubmissionWizard-Job_RiskAnalysisScreen-RiskAnalysisCV_tb-LockForReview .gw-label').text()
    // expect(lockForReviewValidation).toContain("Lock for Review")

    
        const {cookies} = await apiContext.storageState()
        await page.context().addCookies(cookies)
        await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)

    // // Step 4: Click on Lock for review button

    const lockForReviewResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            QuickJump: '',
            'SubmissionWizard-Job_RiskAnalysisScreen-RiskAnalysisCV-RiskEvaluationPanelSet-UserViewFilter': 'Me',
            csrfToken: csrftoken2!,
            eventSource: 'SubmissionWizard-Job_RiskAnalysisScreen-RiskAnalysisCV_tb-LockForReview_act'
        }
    })

    await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)

    // Step 4 Validation: Release lock button should appear in Risk Analysis screen
    
    const $lockForrReviewResponseText = cheerio.load(await lockForReviewResponse.text());

    const releaselockvalidation = $lockForrReviewResponseText("div[aria-label='Release Lock']")
    console.log("releaselockvalidation:",releaselockvalidation)
    console.log("releaselockvalidation Length:",releaselockvalidation.length)

    expect(releaselockvalidation.length).toBe(1);



})
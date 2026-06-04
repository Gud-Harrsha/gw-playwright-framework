import {request, expect} from '@playwright/test'
import dotenv from 'dotenv'
dotenv.config();
import * as cheerio from 'cheerio'
import {GenerateResponse} from '../src/pages/generateResponse'
import LoginData from '../src/pages/Utilities/LoginData.json'
import {test1 as test} from '../src/pages/Utilities/apiContext'
import { Policy_newSubmission } from '../src/pages/Policy_newSubmission';
import { start } from 'node:repl';
import { info } from 'node:console';
 
test('Validate End_To _End Policy Creation flow', async({apiContext, page    }) =>{
    const baseURL = 'https://dev.techieassociates.com';
   
        // launch the login page
        const launchResponse = await apiContext.get('/pc/PolicyCenter.do');
   
        const login = new GenerateResponse(apiContext);
   
        const launchResponseText = await launchResponse.text();
        const $launchText = cheerio.load(launchResponseText);
        const csrfToken = $launchText('#csrfToken').attr('value');
   
        if(!csrfToken)
        {
            throw new Error("csrfToken not found");
        }
        console.log(csrfToken);
   
        // step 1: Login to PolicyCenter Application with valid credentials
        const form = {
            'Login-LoginScreen-LoginDV-username' : process.env.PC_USERNAME!,
            'Login-LoginScreen-LoginDV-password' : process.env.PC_PASSWORD!,
            csrfToken,
            eventSource : 'Login-LoginScreen-LoginDV-submit_act'
        }
   
        const loginResponse = await login.makePostCall(form);
   
        const loginResponseText = await loginResponse.text();
        const $loginText = cheerio.load(loginResponseText);
        const csrfToken1 = $loginText('#csrfToken').attr('value');
   
        if(!csrfToken1)
        {
            throw new Error("csrfToken1 not found");
        }
        console.log(csrfToken1);
   
        const { cookies } = await apiContext.storageState();
        await page.context().addCookies(cookies);
        await page.goto(`${baseURL}/pc/PolicyCenter.do`);
 
        // step 2 User clicks on Policy Tab and selects New Submission from the values in the drop down
    //  const newSubmissionResponse = await apiContext.post('/pc/PolicyCenter.do', {
    //     form : {
    //         'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter' : 'NamedFilter/All open',
    //         'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter' : 'NamedFilter/Open with activity for me',
    //         'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter' : 'NamedFilter/Open with activity for me',
    //         'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter' : 'NamedFilter/Open with activity for me',
    //         csrfToken : csrfToken1,
    //         eventSource : 'TabBar-PolicyTab-PolicyTab_NewSubmission_act'
 
    //     }
    //  });
 
    const newSubmissionResponse = await Policy_newSubmission.newSubmission(csrfToken1, apiContext);
 
     
     const $newSubmissionTitleExtract = cheerio.load(await newSubmissionResponse.text());
     const newSubmissionTitle = $newSubmissionTitleExtract('#NewSubmission-NewSubmissionScreen-ttlBar').text().trim() ?? '';
     expect(newSubmissionTitle).toBe('New Submissions');
 
     // Step 3: User either enters the Account Number or retrieves the Account Number using the Search feature
     const enterAcctInfoScreenResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            csrfToken : csrfToken1,
            eventSource : 'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-Account-SelectAccount_act'
        }
     });
     const $enterAcctInfoScreenTitleExtract = cheerio.load(await enterAcctInfoScreenResponse.text());
     const enterAcctInfoScreenTitle = $enterAcctInfoScreenTitleExtract('#NewAccountPopup-NewAccountScreen-ttlBar .gw-TitleBar--title').text().trim() ?? '';
     expect(enterAcctInfoScreenTitle).toBe('Enter Account Information');
 
      // Search Response after entering first & last name
     const searchResponse  = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-CompanyNameExact' : 'true',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName' : LoginData.sub_FirstName,
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-LastName' : LoginData.sub_LastName,
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-FirstNameExact' : 'true',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-LastNameExact' : 'true',
            csrfToken : csrfToken1,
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
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-CompanyNameExact' : 'true',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName' : LoginData.sub_FirstName,
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-LastName' : LoginData.sub_LastName,
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-FirstNameExact' : 'true',
            'NewAccountPopup-NewAccountScreen-NewAccountSearchDV-LastNameExact' : 'true',
            csrfToken : csrfToken1,
            eventSource : 'NewAccountPopup-NewAccountScreen-NewAccountSearchResultsLV-0-_Select_act'
        }
     });
 
     const $actNumberValidate = cheerio.load(await selectedAcctResponse.text());
     const recievedActNumber= $actNumberValidate('#NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-Account .gw-picker-input').attr('value');
     expect(recievedActNumber).toBe(acctNumber);
 
     // step 4 User either enters the Producer Organization Name or retrieves the Producer Organization Name using the Search feature
    const OrganizationResponse = await apiContext.post('/pc/PolicyCenter.do' ,{
        form: {
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-Account' : acctNumber,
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
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name' : LoginData.sub_OrgName,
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
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name' : LoginData.sub_OrgName,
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
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-Account' : acctNumber,
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer' : LoginData.sub_OrgName,
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode' : LoginData.sub_ProducerCode,
            csrfToken : csrfToken1,
            eventSource : '_refresh_',
            pocTrigger : 'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode'
        }
    });
 
 
    const $producerCodeText = cheerio.load(await producerCodeResponse.text());
    const producerCodeValidate = $producerCodeText('#NewSubmission-NewSubmissionScreen-ProductSettingsDV-SelectProducts').text().trim();
    expect(producerCodeValidate).toBe('Product Offers');
 
    // step 4: User selects the Full Application from the Quote Type dropdown and select Personal Auto
    const offerings = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-Account' : LoginData.sub_AccountNumber,
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer' : LoginData.sub_OrgName,
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode' : LoginData.sub_ProducerCode,
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-CreateSingle' : 'true',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-QuoteType' : 'Full',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultBaseState' : 'NY',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate_date' : '05/28/2026',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate' : '05/28/2026',
            csrfToken : csrfToken1,
            eventSource: 'NewSubmission-NewSubmissionScreen-ProductOffersDV-ProductSelectionLV-8-addSubmission_act'
        }
    });
 
    const offeringsText = await offerings.text();
    const $offeringText = cheerio.load(offeringsText);
    const offeringTitle = $offeringText('#SubmissionWizard-OfferingScreen-ttlBar .gw-TitleBar--title').text().trim();
    expect(offeringTitle).toBe('Offerings');
 
    // select offering Selection
    const offeringSelection = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'SubmissionWizard-OfferingScreen-OfferingSelection' : LoginData.sub_offerSelection,
            csrfToken : csrfToken1,
            eventSource : '_refresh_'
        }
    });
 
    const offeringSelectionText = await offeringSelection.text();
    const $offeringSelection = cheerio.load(offeringSelectionText);
    const offeringSelectionInput = $offeringSelection("select[name='SubmissionWizard-OfferingScreen-OfferingSelection'] option:selected").text().trim();
    expect(offeringSelectionInput).toContain('Basic Program');
 
 
    // from offering screen click on Next
    const qualification = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'SubmissionWizard-OfferingScreen-OfferingSelection' : 'Basic Program',
            csrfToken : csrfToken1,
            eventSource: 'SubmissionWizard-Next_act'
        }
    });
 
    const qualificationText = await qualification.text();
    const $qualificationText = cheerio.load(qualificationText);
    const qualificationTitle = $qualificationText('#SubmissionWizard-SubmissionWizard_PreQualificationScreen-ttlBar .gw-TitleBar--title').text().trim();
    expect(qualificationTitle).toBe('Qualification');
 
    // from Qualification screen to click on next
    const policyInfo = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-ChoiceSelectInput_NoPost' : LoginData.sub_chioceSelection,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput_NoPost' : 'false',
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-BooleanRadioInput_NoPost' : 'false',
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput' : 'false',
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-4-QuestionModalInput-BooleanRadioInput_NoPost' : 'false',
            csrfToken : csrfToken1,
            eventSource: 'SubmissionWizard-Next_act'
        }
    });
 
    const policyInfoText = await policyInfo.text();
    const $policyText = cheerio.load(policyInfoText);
    const policyInfoTitle = $policyText('#SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-ttlBar .gw-TitleBar--title').text().trim();
    expect(policyInfoTitle).toBe('Policy Info');
 
    // step 5: Enter all the mandatory fields in Policy Info screen and click on next
    const drivers = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-TermType' : 'HalfYear',
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate_date' : '05/28/2026',
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate' : '05/28/2026',
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate_date' : '05/28/2026',
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate' : '05/28/2026',
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-Producer' : LoginData.sub_OrgName,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-ProducerCode' : LoginData.sub_ProducerCode,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-UWCompanyInputSet-UWCompany' : 'UWCompany:1',
            csrfToken : csrfToken1,
            eventSource: 'SubmissionWizard-Next_act'
        }
    });
 
    const driversText = await drivers.text();
    const $driversText = cheerio.load(driversText);
    const driversTitle = $driversText('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-ttlBar .gw-TitleBar--title').text().trim();
    expect(driversTitle).toBe('Drivers');
 
    // step 6: click on add Driver and select New Person or From Address Book or Existing Driver
    const addDriver = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            csrfToken : csrfToken1,
            eventSource: 'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriversLV_tb-AddDriver-AddExistingContact-0-UnassignedDriver_act'
        }
    });
 
    const addDriverText = await addDriver.text();
    const $addDriver = cheerio.load(addDriverText);
    const driverValidate = $addDriver('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-PolicyContactRoleNameInputSet-0 .gw-label').text().trim();
    expect(driverValidate).toBe('Person');
 
    // extract values
    const firstName = $addDriver("input[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-PolicyContactRoleNameInputSet-GlobalPersonNameInputSet-FirstName']").attr('value');
    console.log("FirstName: ", firstName);
    const lastName = $addDriver("input[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-PolicyContactRoleNameInputSet-GlobalPersonNameInputSet-LastName']").attr('value');
    console.log("lastName: ",lastName);
    const addressLine1 = $addDriver("input[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1']").attr('value');
    console.log("addressLine1: ",addressLine1);
    const country = $addDriver("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country'] option:selected").attr('value');
    console.log("country: ",country);
    const city  = $addDriver("input[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City']").attr('value');
    console.log("city: ",city);
    const county  = $addDriver("[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-County']").attr('value');
    console.log("county: ",county);
    const state  = $addDriver("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State'] option:selected").attr('value');
    console.log("state: ",state);
    const addressType = $addDriver('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-AddressType"] option:selected').attr('value');
    console.log("addressType: ",addressType);
    const licenseNo = $addDriver('input[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-LicenseInputSet-LicenseNumber"]').attr('value');
    console.log("licenseNo: ", licenseNo);
    const licenseState = $addDriver('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-LicenseInputSet-LicenseState"] option:selected').attr('value');
    console.log("licenseState: ", licenseState);
 
 
 
    // step 7: Enter Mandatory fields and click on Next
    const vehicles = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-PolicyContactRoleNameInputSet-GlobalPersonNameInputSet-FirstName' : firstName!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-PolicyContactRoleNameInputSet-GlobalPersonNameInputSet-LastName' : lastName!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-PolicyContactRoleNameInputSet-DateOfBirth_date' : '12/31/1981',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-PolicyContactRoleNameInputSet-DateOfBirth' : '12/31/1981',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : country!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : addressLine1!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : city!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-County' : county!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : state!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : LoginData.sub_zipCode,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-AddressType' : addressType!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-LicenseInputSet-LicenseNumber' : licenseNo!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PADriversScreen-PADriversPanelSet-DriversListDetailPanel-DriverDetailsCV-PolicyContactDetailsDV-LicenseInputSet-LicenseState' : licenseState!,
            csrfToken : csrfToken1,
            eventSource: 'SubmissionWizard-Next_act'
        }
    });
 
    const vehiclesText = await vehicles.text();
    const $vehicletext = cheerio.load(vehiclesText);
    const vehiclePageValidate = $vehicletext('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-ttlBar .gw-TitleBar--title').text().trim();
    expect(vehiclePageValidate).toBe('Vehicles');
 
    // step 8: click on create Vehicle
    const vehicleDetails = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            csrfToken : csrfToken1,
            eventSource: 'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel_tb-Add_act'
        }
    });
 
    const vehicleDetailsText = await vehicleDetails.text();
    const $vehicleDetails = cheerio.load(vehicleDetailsText);
    const vehicleDetailsValidate = $vehicleDetails('.gw-label').text().trim();
    expect(vehicleDetailsValidate).toContain('Vehicle Details');
 
    const garagedAtLocation = $vehicleDetails("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-PAGarageLocationInputSet-PAGarageLocationInput'] option:selected").attr('value');
    console.log("garagedAtLocation: ", garagedAtLocation);
 
    // step 9: Enter the mandatory details
    const createVehicle = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-Type_DV' : 'auto',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-Vin_DV' : LoginData.sub_vin,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-PAGarageLocationInputSet-PAGarageLocationInput' : garagedAtLocation!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-LeaseOrRent_DV' : 'false',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-PAVehicleModifiersInputSet-0-BooleanModifier' : 'false',
            csrfToken : csrfToken1,
            eventSource: '_refresh_'
        }
    });
 
    const createVehicleText = await createVehicle.text();
    const $createVehicle = cheerio.load(createVehicleText);
    const createVehicleValidate = $createVehicle('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesLV-0-Make .gw-value-readonly-wrapper').text().trim();
    expect(createVehicleValidate).toContain('Toyota');
 
    const modulelYear = $createVehicle("input[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-Year_DV']").attr('value');
    console.log("modelYear: ",modulelYear);
    const make = $createVehicle("input[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-Make_DV']").attr('value');
    console.log("make: ", make);
    const model = $createVehicle("input[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-Model_DV']").attr('value');
    console.log("model: ", model);
    const color = $createVehicle("input[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-Color_DV']").attr('value');
    console.log("color: ", color);
    const licenseState1 = $createVehicle("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-LicenseState_DV'] option:selected").attr('value');
    console.log("licenseState: ", licenseState);
   
 
    // Assign Drivers to vehicle
    const assignDrivers = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-Type_DV' : 'auto',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-Vin_DV' : LoginData.sub_vin,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-Year_DV' : modulelYear!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-Make_DV' : make!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-Model_DV' : model!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-Color_DV' : 'White',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-LicenseState_DV' : licenseState!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-PAGarageLocationInputSet-PAGarageLocationInput' : garagedAtLocation!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-LeaseOrRent_DV' : 'false',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-PAVehicleModifiersInputSet-0-BooleanModifier' : 'false',
            csrfToken : csrfToken1,
            eventSource: 'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-PersonalAuto_AssignDriversInputSet-DriverPctLV_tb-AddDriver-0-Driver_act'
        }
    });
 
    const assignDriversText = await assignDrivers.text();
    const $assignDrivers = cheerio.load(assignDriversText);
    const assignDriversValidate = $assignDrivers('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-PersonalAuto_AssignDriversInputSet-DriverPctLV-0-Driver_button').text().trim();
    expect(assignDriversValidate).toBe('Test Automation');
 
    // after entering all the details click on Next
    const paCoverages = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-Type_DV' : 'auto',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-Vin_DV' : LoginData.sub_vin,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-Year_DV' : modulelYear!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-Make_DV' : make!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-Model_DV' : model!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-Color_DV' : color!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-LicenseState_DV' : licenseState1!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-PAGarageLocationInputSet-PAGarageLocationInput' : garagedAtLocation!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-PersonalAuto_AssignDriversInputSet-DriverPctLV-0-Percentage' : '100',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-CostNew_DV' : '3,000',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-LeaseOrRent_DV' : 'false',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PAVehiclesScreen-PAVehiclesPanelSet-VehiclesListDetailPanel-VehiclesDetailsCV-PersonalAuto_VehicleDV-PAVehicleModifiersInputSet-0-BooleanModifier' : 'false',
            csrfToken : csrfToken1,
            eventSource: 'SubmissionWizard-Next_act'
        }
    });
 
    const paCoveragesText = await paCoverages.text();
    const $paCoverages = cheerio.load(paCoveragesText);
    const paCoveragesValidate = $paCoverages('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-ttlBar').text().trim();
    expect(paCoveragesValidate).toBe('PA Coverages');
 
    const autoLiabilityPackage = $paCoverages("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-LiabilityTermInput'] option:selected").attr('value');
    console.log("autoLiabilityPackage: ",autoLiabilityPackage);
    const medicalLimit = $paCoverages("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput'] option:selected").attr('value');
    console.log("medicalLimit: ",medicalLimit);
    const unInsuredMotorist = $paCoverages("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-2-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-PackageTermInput'] option:selected").attr('value');
    console.log("unInsuredMotorist: ",unInsuredMotorist);
    const pipExpense = $paCoverages("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput'] option:selected").attr('value');
    console.log("pipExpense: ",pipExpense);
    const pipIncome = $paCoverages("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-OptionTermInput'] option:selected").attr('value');
    console.log("pipIncome: ",pipIncome);
    const pipAggregate = $paCoverages("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-2-CovTermInputSet-OptionTermInput'] option:selected").attr('value');
    console.log("pipAggregate: ",pipAggregate);
    const death = $paCoverages("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-6-CovTermInputSet-OptionTermInput'] option:selected").attr('value');
    console.log("death: ",death);
 
    // step 10: select the Coverages
    const selectCoverage = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-LiabilityTermInput' : autoLiabilityPackage!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : medicalLimit!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox': 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-2-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-PackageTermInput' : unInsuredMotorist!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : pipExpense!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-OptionTermInput' : pipIncome!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-2-CovTermInputSet-OptionTermInput' : pipAggregate!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-4-CovTermInputSet-BooleanTermInput' : 'false',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-5-CovTermInputSet-BooleanTermInput' : 'false',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-6-CovTermInputSet-OptionTermInput' : death!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PAPerVehiclePanelSet-VehicleCoverageDetailsCV-PersonalAuto_VehicleCoverageDetailDV-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            csrfToken : csrfToken1,
            eventSource: '_refresh_'
 
 
        }
    });
 
    const selectCoverageText = await selectCoverage.text();
    const $selectCoverage = cheerio.load(selectCoverageText);
    const comprehensive = $selectCoverage('.gw-InputGroup--header .gw-InputGroup--header--label').text().trim();
    expect(comprehensive).toContain('Comprehensive');
 
    // extract value
     const comprehensiveDeductible = $selectCoverage("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PAPerVehiclePanelSet-VehicleCoverageDetailsCV-PersonalAuto_VehicleCoverageDetailDV-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput'] option:selected").attr('value');
    console.log("comprehensiveDeductible: ",comprehensiveDeductible);
 
    // click on next
    const riskAnalysis = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
             'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-LiabilityTermInput' : autoLiabilityPackage!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : medicalLimit!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox': 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-2-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-PackageTermInput' : unInsuredMotorist!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PALiabCategoryIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : pipExpense!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-OptionTermInput' : pipIncome!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-2-CovTermInputSet-OptionTermInput' : pipAggregate!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-4-CovTermInputSet-BooleanTermInput' : 'false',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-5-CovTermInputSet-BooleanTermInput' : 'false',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PersonalAuto_AllVehicleCoveragesDV-PAPipCategoryIterator-0-CoverageInputSet-CovPatternInputGroup-6-CovTermInputSet-OptionTermInput' : death!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PAPerVehiclePanelSet-VehicleCoverageDetailsCV-PersonalAuto_VehicleCoverageDetailDV-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-PersonalAutoScreen-PAPerVehiclePanelSet-VehicleCoverageDetailsCV-PersonalAuto_VehicleCoverageDetailDV-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : comprehensiveDeductible!,
            csrfToken : csrfToken1,
            eventSource: 'SubmissionWizard-Next_act'
        }
    });
 
    const riskAnalysisText = await riskAnalysis.text();
    const $riskAnalysis = cheerio.load(riskAnalysisText);
    const riskAnalysisValidation = $riskAnalysis('.gw-TitleBar--title').text().trim();
    expect(riskAnalysisValidation).toBe('Risk Analysis');
 
    // step 11: approve UW issues and click on next
    const policyReview = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'SubmissionWizard-Job_RiskAnalysisScreen-RiskAnalysisCV-RiskEvaluationPanelSet-UserViewFilter' : 'Me',
            csrfToken : csrfToken1,
            eventSource: 'SubmissionWizard-Next_act'
        }
    });
 
    const policyReviewText = await policyReview.text();
    const $policyReview = cheerio.load(policyReviewText);
    const policyReviewValidation = $policyReview('#SubmissionWizard-SubmissionWizard_PolicyReviewScreen-ttlBar .gw-TitleBar--title').text().trim();
    expect(policyReviewValidation).toBe('Policy Review');
 
    // Pre-Quote Issues
    const preQuoteIssue = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            csrfToken : csrfToken1,
            eventSource : 'SubmissionWizard-SubmissionWizard_PolicyReviewScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-Quote_act'
        }
    });
 
    const preQuoteIssueText = await preQuoteIssue.text();
    const $preQuote = cheerio.load(preQuoteIssueText);
    const preQuoteValidation = $preQuote('#UWBlockProgressIssuesPopup-IssuesScreen-PreQuoteIssueTitle .gw-TitleBar--title').text().trim();
    expect(preQuoteValidation).toBe('Pre-Quote Issues');
 
    // go to riskAnalysis screen and approve the UW issue
    const uwRiskAnalysis = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            csrfToken : csrfToken1,
            eventSource: 'SubmissionWizard-RiskAnalysis_act'
        }
    });
 
    const uwRiskAnalysisText = await uwRiskAnalysis.text();
    const $uwRiskAnalysis = cheerio.load(uwRiskAnalysisText);
    const uwRiskAnalysisValidate = $uwRiskAnalysis('#SubmissionWizard-Job_RiskAnalysisScreen-RiskAnalysisCV-EvaluationIssuesCardTab .gw-label').text().trim();
    expect(uwRiskAnalysisValidate).toBe('UW Issues');
 
    // approve state of Garaging issue
    const stateOfGaraging = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'SubmissionWizard-Job_RiskAnalysisScreen-RiskAnalysisCV-RiskEvaluationPanelSet-UserViewFilter' : 'Me',
            csrfToken : csrfToken1,
            eventSource: 'SubmissionWizard-Job_RiskAnalysisScreen-RiskAnalysisCV-RiskEvaluationPanelSet-1-UWIssueRowSet-SpecialApprove_act'
        }
    });
 
    const stateOfGaragingText = await stateOfGaraging.text();
    const $stateOfGaraging = cheerio.load(stateOfGaragingText);
    const stateofGarageValidate = $stateOfGaraging('#RiskApprovalDetailsPopup-ttlBar .gw-TitleBar--title').text().trim();
    expect(stateofGarageValidate).toBe('Risk Approval Details');
 
    // select ok
    const approvedUwIssue = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'RiskApprovalDetailsPopup-0-IssueDetailsDV-UWApproval-UWApprovalLV-ReferenceValue' : 'NY',
            'RiskApprovalDetailsPopup-0-IssueDetailsDV-UWApproval-UWApprovalLV-EditBeforeBind' : 'false',
            'RiskApprovalDetailsPopup-0-IssueDetailsDV-UWApproval-UWApprovalLV-BlockingPoint' : 'NonBlocking',
            'RiskApprovalDetailsPopup-0-IssueDetailsDV-UWApproval-UWApprovalLV-Duration' : 'ThreeYears',
            csrfToken : csrfToken1,
            eventSource: 'RiskApprovalDetailsPopup-Update_act'
        }
    });
 
    const approvedUwIssueText = await approvedUwIssue.text();
    const $approvedissue = cheerio.load(approvedUwIssueText);
    const alreadyApproved = $approvedissue('.gw-value-readonly-wrapper').text().trim();
    expect(alreadyApproved).toBe('Already Approved');
 
    // step 12: after approving UW issue click on Bind Option and select Issue Policy and confirmation pop-up opens click on Ok
    const issuePolicy = await apiContext.post('/pc/PolicyCenter.do',{
        form : {
            'SubmissionWizard-Job_RiskAnalysisScreen-RiskAnalysisCV-RiskEvaluationPanelSet-UserViewFilter' : 'Me',
            csrfToken : csrfToken1,
            eventSource : 'SubmissionWizard-Job_RiskAnalysisScreen-JobWizardToolbarButtonSet-BindOptions-BindAndIssue_act'
        }
    });
 
    const issuePolicyText = await issuePolicy.text();
 
    const $issuePolicy = cheerio.load(issuePolicyText);
    const submissionBoundValidation = $issuePolicy('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
    expect(submissionBoundValidation).toBe('Submission Bound');
 
    // step 13: click on View Your Policy #
    const policySummary = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            csrfToken : csrfToken1,
            eventSource: 'JobComplete-JobCompleteScreen-JobCompleteDV-ViewPolicy_act'
        }
    });
 
    const policySummaryText = await policySummary.text();
    const $policySummary = cheerio.load(policySummaryText);
    const policySummaryValidation = $policySummary('#PolicyFile_Summary-ttlBar .gw-TitleBar--title').text().trim();
    expect(policySummaryValidation).toContain('Policy Summary');
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
 
});
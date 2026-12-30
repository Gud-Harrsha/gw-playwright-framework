import{expect,  request} from '@playwright/test'
import dotenv from'dotenv'
dotenv.config();
import Logindata from '../src/utilities/Logindata.json'
import * as cheerio from 'cheerio'
import {test} from '../src/Custom_Fixtures/myFixture'

const Names = [
    'Harrsha Hilarious Guduru',
    // 'Aura Advance Arun',
    // 'Nikhil Nexus Nice',
    // 'Bombastic Base Bhavya',
    // 'All-in-one Alchemist Atharva'
]

for(let name of Names){
    test(`Account Creation for ${name}`, async({myFixture, page}) =>{
        let baseURL = "https://dev.techieassociates.com";
    
        // fresh API request Context
        const apiContext = await request.newContext({baseURL});
    
        // launch Login Page
        const launchresponse = await apiContext.get('/pc/PolicyCenter.do');
    
        const launchresponseText = await launchresponse.text();
        const $responseText= cheerio.load(launchresponseText);
        const csrfToken = $responseText('#csrfToken').attr('value');
        if(!csrfToken)
        {
            throw new Error("csrfToken not found");
        }
        console.log(csrfToken);
    
        // step 1: Login to PolicyCenter Application with valid credentials with valid privileges
        const loginResponse = await apiContext.post('/pc/PolicyCenter.do', {
            form: {
                'Login-LoginScreen-LoginDV-username': process.env.PC_USERNAME!,
                'Login-LoginScreen-LoginDV-password': process.env.PC_PASSWORD!,
                csrfToken,
                eventSource: 'Login-LoginScreen-LoginDV-submit_act'
            }
        });
    
        //  const { cookies } = await apiContext.storageState();
        // await page.context().addCookies(cookies);
        // await page.goto(`${baseURL}/pc/PolicyCenter.do`);
    
        const loginResponseText = await loginResponse.text();
        const $loginText = cheerio.load(loginResponseText);
        const csrfToken1 = $loginText('#csrfToken').attr('value');
        if(!csrfToken1)
        {
            throw new Error("csrfToken1 not found");
        }
        console.log(csrfToken1);
    
        // step 2: Click on ‘New Account ‘option from Actions Menu
        const accountInfo = await apiContext.post('/pc/PolicyCenter.do', {
            form: {
                'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
                'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
                'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
                QuickJump : '',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter' : 'NamedFilter/All open',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter' : 'NamedFilter/Open with activity for me',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter' : 'NamedFilter/Open with activity for me',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter' : 'NamedFilter/Open with activity for me',
                csrfToken : csrfToken1,
                eventSource: 'TabBar-AccountTab-AccountTab_NewAccount_act'
    
            }
        });
    
        const accountInfoText = await accountInfo.text();
        const $accountText = cheerio.load(accountInfoText);
        const accountTitle = $accountText('#NewAccount-NewAccountScreen-ttlBar').text().trim();
        expect(accountTitle).toBe('Enter Account Information');

        // Extra Step - Extracting the first and last names from Full Name
        const parts = name.split(" ")
        const firstName = parts.slice(0, -1).join(' ')
        const lastName = parts[parts.length - 1]


    
        // step 3: "Enter the required information and Click on 'Search' button
        const searchAccount = await apiContext.post('/pc/PolicyCenter.do', {
            form: {
                'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
                'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
                'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
                QuickJump : '',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalContactNameInputSet-Name' : '',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-CompanyNameExact' : 'true',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName' : firstName,
                'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-LastName' : lastName,
                'NewAccount-NewAccountScreen-NewAccountSearchDV-FirstNameExact' :'true',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-LastNameExact' : 'true',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : '',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : '',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-County' : '',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : '',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : '',
                csrfToken : csrfToken1,
                eventSource: 'NewAccount-NewAccountScreen-NewAccountSearchDV-SearchAndResetInputSet-SearchLinksInputSet-Search_act'
            }
        });
        
        
        const {cookies} = await apiContext.storageState()
        await page.context().addCookies(cookies)
        await page.goto('https://dev.techieassociates.com/pc/PolicyCenter.do')
    
        // step 4: Select ‘Company’ from the drop down
        const createAccount = await apiContext.post('/pc/PolicyCenter.do', {
            form: {
                'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
                'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
                'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
                QuickJump : '',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalContactNameInputSet-Name' : '',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-CompanyNameExact' : 'true',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName' : firstName,
                'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-LastName' : lastName,
                'NewAccount-NewAccountScreen-NewAccountSearchDV-FirstNameExact' : 'true',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-LastNameExact' : 'true',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : '',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : '',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-County' : '',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : '',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : '',
                csrfToken : csrfToken1,
                eventSource: 'NewAccount-NewAccountScreen-NewAccountButton-NewAccount_Company_act'
            }
        });
    
        const createAccountText = await createAccount.text();
        const $createAccountText = cheerio.load(createAccountText);
        const createAcc = $createAccountText('#CreateAccount-CreateAccountScreen-ttlBar').text().trim();
        expect(createAcc).toBe('Create account');
    
        // step 5: Enters all the mandatory details.
        const response3 = apiContext.post('/pc/PolicyCenter.do', {
            form: {
                __autocomplete : '{"textSoFar":"Jack","caretPos":4,"widgetId":"CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City","additionalArgs":{}}',
                csrfToken : csrfToken1
            }
        })
    
        const fields1 = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
                'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
                'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
                QuickJump : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalContactNameInputSet-Name' : name,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-Phone-GlobalPhoneInputSet-NationalSubscriberNumber' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-FaxPhone-GlobalPhoneInputSet-NationalSubscriberNumber' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-EmailAddress1' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-EmailAddress2' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : 'US',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : '12627 San Jose Blvd, STE 804',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine2' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine3' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : 'Jacksonville',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-County' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressDescription' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-OrgType' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-DescriptionOfBusines' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-OfficialIDInputSet-OfficialIDDV_Input' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-Nickname' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-IndustryCode' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer' : '',
                csrfToken : csrfToken1,
                eventSource: '_refresh_',
                pocTrigger: 'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City'
    
            }
        });
    
        const fields2 = await apiContext.post('/pc/PolicyCenter.do',{
            form: {
                'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
                'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
                'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
                QuickJump : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalContactNameInputSet-Name' : name,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-Phone-GlobalPhoneInputSet-NationalSubscriberNumber' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-FaxPhone-GlobalPhoneInputSet-NationalSubscriberNumber' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-EmailAddress1' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-EmailAddress2' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : 'US',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : '12627 San Jose Blvd, STE 804',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine2' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine3' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : 'Jacksonville',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-County' : 'Duval',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : 'FL',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : '32205',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType' : 'billing',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressDescription' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-OrgType' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-DescriptionOfBusiness' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-OfficialIDInputSet-OfficialIDDV_Input' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-Nickname' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-IndustryCode' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer' : '',
                csrfToken : csrfToken1,
                eventSource: 'CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer-SelectOrganization_act'
            }
        });
    
        const fields2Text = await fields2.text();
        const $fields2Text = cheerio.load(fields2Text);
        const orginizationTitle = $fields2Text('#OrganizationSearchPopup-OrganizationSearchPopupScreen-ttlBar .gw-TitleBar--title').text().trim();
        expect(orginizationTitle).toBe('Organizations');
    
        const organizationName = await apiContext.post('/pc/PolicyCenter.do', {
            form: {
                'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
                'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
                'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
                QuickJump : '',
                'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name' : 'Enigma',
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
                eventSource: 'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-SearchAndResetInputSet-SearchLinksInputSet-Search_act'
        
            }
        });
    
        const organizationNameText = await organizationName.text();
        const $organizationText = cheerio.load(organizationNameText);
        const orgName = $organizationText('#OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchResultsLV-0-Name .gw-value-readonly-wrapper').text().trim();
        expect(orgName).toBe('Enigma Fire & Casualty');
    
        // select the organization
        const selectOrganization = await apiContext.post('/pc/PolicyCenter.do', {
            form: {
                'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
                'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
                'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
                QuickJump : '',
                'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name' : 'Enigma',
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
                eventSource: 'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchResultsLV-0-_Select_act'
            }
        });
    
        // step 6: Click on Update.
        const accountSummary = await apiContext.post('/pc/PolicyCenter.do', {
            form: {
                'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
                'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
                'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
                QuickJump : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalContactNameInputSet-Name' : name,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-Phone-GlobalPhoneInputSet-NationalSubscriberNumber' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-FaxPhone-GlobalPhoneInputSet-NationalSubscriberNumber' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-EmailAddress1' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-EmailAddress2' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : 'US',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : '12627 San Jose Blvd, STE 804',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine2' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine3' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : 'Jacksonville',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-County' : 'Duval',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : 'FL',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : '32205',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType' : 'billing',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressDescription' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-OrgType' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-DescriptionOfBusiness' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-OfficialIDInputSet-OfficialIDDV_Input' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-Nickname' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-IndustryCode' : '',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer' : 'Enigma Fire & Casualty',
                'CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-ProducerCode' : 'ProducerCode:4',
                csrfToken : csrfToken1,
                eventSource: 'CreateAccount-CreateAccountScreen-ForceDupCheckUpdate_act'
            }
        });

        const accountSummaryText = await accountSummary.text();
        const $accountSummaryText = cheerio.load(accountSummaryText);
        const accountSummaryTitle = $accountSummaryText('#AccountFile_Summary-ttlBar .gw-TitleBar--title').text().trim()
        expect(accountSummaryTitle).toContain('Account Summary: ');

        // Handling dynamic titles using a list of titles
        const acceptableTitles = ["Account Summary", "Account Summary: Techie"];
        //expect(acceptableTitles.some(title => accountSummaryTitle.includes(title))).toBeTruthy()
        expect(acceptableTitles.some(title => accountSummaryTitle.includes(title))).toBeTruthy()
    
    })
}
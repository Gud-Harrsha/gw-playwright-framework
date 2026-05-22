import {test, expect, request} from '@playwright/test'
import * as cheerio from 'cheerio'
import dotenv from 'dotenv'
import Logindata from "../src/pages/utilities/Logindata.json"

test('Billing Contact Validation', async({page}) => {
    dotenv.config();
    const baseURL = 'https://dev.techieassociates.com'
    let apiContext = await request.newContext({baseURL}) // invisible http client creation
    let response = await apiContext.get('/pc/PolicyCenter.do') // API response received from server after making get http request

    //Session-specific token
    let responsetext = await response.text()
    let $responsetext = cheerio.load(responsetext)
    const csrftoken = $responsetext('#csrfToken').attr('value')
        if(!csrftoken)
    {
        throw new Error("csrf not found....");
    }

    console.log(csrftoken)

    // Step1: Log into the PC

    let loginresponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'Login-LoginScreen-LoginDV-username': process.env.pc_username!,
            'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
            csrftoken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
        }
    })
    
    //
    let loginresponsetext = await loginresponse.text()
    let $loginresponsetext = cheerio.load(loginresponsetext)
    let csrftoken2 = $loginresponsetext('#csrfToken').attr('value')

    // Step 2: Accessing Account Summary screen

    let Accountresponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': Logindata.Account_number,
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter': 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter': 'NamedFilter/Open with activity for me',
            QuickJump: '',
            csrfToken: csrftoken2!,
            eventSource: 'TabBar-AccountTab-AccountTab_AccountNumberSearchItem_Button_act'
        }
    })

         let {cookies} = await apiContext.storageState()
     await page.context().addCookies(cookies)
     await page.goto(`${baseURL}/pc/PolicyCenter.do`)

    let Accountresponsetext = await Accountresponse.text()
    let $Accountresponsetext = cheerio.load(Accountresponsetext)
    let data =  $Accountresponsetext('#AccountFile_Summary-ttlBar .gw-TitleBar--title').text()
    console.log(data)
    expect(data).toContain('Account Summary: Test Automation1')

    //Step 3: Accessing Contacts screen

    let Contactsresponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            QuickJump: '',
            'AccountFile_Summary-AccountSummaryDashboard-CurrentPoliciesTileLV-CurrentPolicyTermsListViewTile-CurrentPolicyTermsListViewTile_LV-displayPolicyPeriodByStatus' : 'PolicyFilters.InForceOrScheduledStatusFilter/In Force/Scheduled',
            eventSource: 'AccountFile-MenuLinks-AccountFile_AccountFile_Contacts_act'
        }
    })

    // Step 4: Click on Add new person to add new billing contact 

    let addcontactresponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            QuickJump: '',
            'AccountFile_Contacts-AccountFile_ContactsScreen-AccountContactsLV-roleFilters': 'StandardBeanFilter/Display All Roles',
            'AccountFile_Contacts-AccountFile_ContactsScreen-AccountContactsLV-personCompanyFilters': 'StandardBeanFilter/Persons and Companies',
            csrfToken: csrftoken2!,
            eventSource: 'AccountFile_Contacts-AccountFile_ContactsScreen-AccountContactsLV_tb-addContactButton-4-roleType-1-contactType_act'
        }
    })

    // Step 5: Payload

    let fieldresponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            '__autocomplete': '{"textSoFar":"Lake Mary","caretPos":9,"widgetId":"NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City","additionalArgs":{}}',
            csrfToken: csrftoken2!
        }
    })

    // Step 6: Payload

    let fieldresponse2 = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            QuickJump: '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-GlobalPersonNameInputSet-FirstName': Logindata.BC_firstname,
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-GlobalPersonNameInputSet-LastName': Logindata.BC_lastname,
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-DateOfBirth_era': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-DateOfBirth_date': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-DateOfBirth_time': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-DateOfBirth_ampm': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-DateOfBirth': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-MaritalStatus': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-PrimaryPhone': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-HomePhone-GlobalPhoneInputSet-NationalSubscriberNumber': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-WorkPhone-GlobalPhoneInputSet-NationalSubscriberNumber': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-CellPhone-GlobalPhoneInputSet-NationalSubscriberNumber': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-FaxPhone-GlobalPhoneInputSet-NationalSubscriberNumber': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-EmailAddress1': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-EmailAddress2': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country': 'US',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1': '557 International Parkway',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine2': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine3': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City': 'Lake Mary',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-County': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State': 'FL',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressType': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressDescription': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-LicenseInputSet-LicenseNumber': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-OfficialIDInputSet-OfficialIDDV_Input': '',
            csrfToken: csrftoken2!,
            eventSource: '_refresh_',
            'pocTrigger': 'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City'
        }
    })

    // Step 7: Payload

    let fieldresponse3 = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            QuickJump: '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-GlobalPersonNameInputSet-FirstName': Logindata.BC_firstname,
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-GlobalPersonNameInputSet-LastName': Logindata.BC_lastname,
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-DateOfBirth_era': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-DateOfBirth_date': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-DateOfBirth_time': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-DateOfBirth_ampm': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-DateOfBirth': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-MaritalStatus': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-PrimaryPhone': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-HomePhone-GlobalPhoneInputSet-NationalSubscriberNumber': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-WorkPhone-GlobalPhoneInputSet-NationalSubscriberNumber': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-CellPhone-GlobalPhoneInputSet-NationalSubscriberNumber': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-FaxPhone-GlobalPhoneInputSet-NationalSubscriberNumber': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-EmailAddress1': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-EmailAddress2': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country': 'US',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1': '557 International Parkway',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine2': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine3': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City': 'Lake Mary',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-County': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State': 'FL',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode': '12345',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressType': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressDescription': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-LicenseInputSet-LicenseNumber': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-LicenseInputSet-LicenseState': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-OfficialIDInputSet-OfficialIDDV_Input': '',
            csrfToken: csrftoken2!,
            eventSource: '_refresh_',
            'pocTrigger': 'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State'
        }
    })

    // Step 8: Autocomplete payload

    let fieldresponse4 = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            '__autocomplete': '{"textSoFar":"12345","caretPos":5,"widgetId":"NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode","additionalArgs":{}}',
            csrfToken: csrftoken2!
        }
    })

    // Step 9: 

    let fieldresponse5 = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            QuickJump: '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-GlobalPersonNameInputSet-FirstName': Logindata.BC_firstname,
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-GlobalPersonNameInputSet-LastName': Logindata.BC_lastname,
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-DateOfBirth_era': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-DateOfBirth_date': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-DateOfBirth_time': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-DateOfBirth_ampm': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-DateOfBirth': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-MaritalStatus': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-PrimaryPhone': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-HomePhone-GlobalPhoneInputSet-NationalSubscriberNumber': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-WorkPhone-GlobalPhoneInputSet-NationalSubscriberNumber': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-CellPhone-GlobalPhoneInputSet-NationalSubscriberNumber': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-FaxPhone-GlobalPhoneInputSet-NationalSubscriberNumber': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-EmailAddress1': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-EmailAddress2': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country': 'US',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1': '557 International Parkway',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine2': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine3': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City': 'Lake Mary',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-County': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State': 'FL',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode': '12345',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressType': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressDescription': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-LicenseInputSet-LicenseNumber': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-LicenseInputSet-LicenseState': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-OfficialIDInputSet-OfficialIDDV_Input': '',
            csrfToken: csrftoken2!,
            eventSource: '_refresh_',
            'pocTrigger': 'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode'
        }
    })

    // Step 10:

    let fieldresponse6 = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            QuickJump: '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-GlobalPersonNameInputSet-FirstName': Logindata.BC_firstname,
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-GlobalPersonNameInputSet-LastName': Logindata.BC_lastname,
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-DateOfBirth_era': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-DateOfBirth_date': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-DateOfBirth_time': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-DateOfBirth_ampm': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-DateOfBirth': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-MaritalStatus': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-PrimaryPhone': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-HomePhone-GlobalPhoneInputSet-NationalSubscriberNumber': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-WorkPhone-GlobalPhoneInputSet-NationalSubscriberNumber': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-CellPhone-GlobalPhoneInputSet-NationalSubscriberNumber': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-FaxPhone-GlobalPhoneInputSet-NationalSubscriberNumber': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-EmailAddress1': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-ContactNameInputSet-EmailAddress2': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country': 'US',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1': '557 International Parkway',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine2': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine3': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City': 'Lake Mary',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-County': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State': 'FL',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode': '12345',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressType': 'billing',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-AddressDescription': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-LicenseInputSet-LicenseNumber': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-LicenseInputSet-LicenseState': '',
            'NewAccountContactPopup-ContactDetailScreen-AccountContactCV-AccountContactDV-OfficialIDInputSet-OfficialIDDV_Input': '',
            csrfToken: csrftoken2!,
            eventSource: 'NewAccountContactPopup-ContactDetailScreen-ForceDupCheckUpdate_act'



        }
    })


    let fieldresponse6text = await fieldresponse6.text()
    let  $fieldresponse6text = cheerio.load(fieldresponse6text)
    let newdata = $fieldresponse6text('#AccountFile_Contacts-AccountFile_ContactsScreen-AccountContactsLV-1-Name .gw-value-readonly-wrapper').text().trim();
    expect(newdata).toBe('Arun SV account')

})

test('Verified user login validation', async({page}) => {
    //dotenv.config();
    const baseURL = 'https://dev.techieassociates.com'
    let apiContext = await request.newContext({baseURL}) // invisible http client creation
    let response = await apiContext.get('/pc/PolicyCenter.do') // API response received from server after making get http request

    //Session-specific token
    let responsetext = await response.text()
    let $responsetext = cheerio.load(responsetext)
    const csrftoken = $responsetext('#csrfToken').attr('value')
        if(!csrftoken)
    {
        throw new Error("csrf not found....");
    }

    console.log(csrftoken)

    // Step1: Log into the PC

    let loginresponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'Login-LoginScreen-LoginDV-username': Logindata.username,
            'Login-LoginScreen-LoginDV-password': Logindata.password,
            csrftoken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
        }
    })
    
    //
    let loginresponsetext = await loginresponse.text()
    let $loginresponsetext = cheerio.load(loginresponsetext)
    let data4 = $loginresponsetext('#Underwriter_MySummary-ttlBar .gw-TitleBar--title').text()
    expect(data4).toContain('My Summary')

        const { cookies } = await apiContext.storageState();
    await page.context().addCookies(cookies);

    // Step 2: Navigate to application
    await page.goto(`${baseURL}/pc/PolicyCenter.do`);    
})

test('MyActivities screen validation', async({page}) => {
    //dotenv.config();
    const baseURL = 'https://dev.techieassociates.com'
    let apiContext = await request.newContext({baseURL}) // invisible http client creation
    let response = await apiContext.get('/pc/PolicyCenter.do') // API response received from server after making get http request

    //Session-specific token
    let responsetext = await response.text()
    let $responsetext = cheerio.load(responsetext)
    const csrftoken = $responsetext('#csrfToken').attr('value')
        if(!csrftoken)
    {
        throw new Error("csrf not found....");
    }

    console.log(csrftoken)

    // Step1: Log into the PC

    let loginresponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'Login-LoginScreen-LoginDV-username': Logindata.username,
            'Login-LoginScreen-LoginDV-password': Logindata.password,
            csrftoken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
        }
    })

    let loginresponsetext = await loginresponse.text()
    let $loginresponsetext = cheerio.load(loginresponsetext)
    const csrftoken2 = $loginresponsetext('#csrfToken').attr('value')
    
    // Step 2: Accessing My Activities Screen

    let Activitiesresponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            QuickJump: '',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter': 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter': 'NamedFilter/Open with activity for me',
            csrfToken: csrftoken2!,
            eventSource: 'Desktop-MenuLinks-Desktop_DesktopActivities_act' 
        }
    })

    let Activitiesresponsetext = await Activitiesresponse.text()
    let $Activitiesresponsetext = cheerio.load(Activitiesresponsetext)
    let data8 = $Activitiesresponsetext('#DesktopActivities-DesktopActivitiesScreen-0 .gw-TitleBar--title').text()
    expect(data8).toContain('My Activities')
    
    const { cookies } = await apiContext.storageState();
    await page.context().addCookies(cookies);

    // Step 2: Navigate to application
    await page.goto(`${baseURL}/pc/PolicyCenter.do`);    
    await apiContext.dispose()

})

test("My renewals screen validation", async({page}) => {
    const baseURL = 'https://dev.techieassociates.com/'
    let apiContext = await request.newContext({baseURL}) // invisible http client is created
    let response = await apiContext.get('/pc.PolicyCenter.do') // invisible http client is used to make a  get request to the server
    
    let responsetext = await response.text() // html content of the API response is extracted as a string 
    let $responsetext = cheerio.load(responsetext) // cheerio object is created which will be used to extract the value of required attribute
    const csrftoken = $responsetext('#csrfToken').attr('value')?? ''  //csrftoken extraction is done

    // Step 1: Logging into PC

    let loginresponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'Login-LoginScreen-LoginDV-username': Logindata.username,
            'Login-LoginScreen-LoginDV-password': Logindata.password,
            csrftoken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
        }
    })

    let loginresponsetext = await loginresponse.text()
    let $loginresponsetext = cheerio.load(loginresponsetext)
    let csrftoken2 = $loginresponsetext('#csrfToken').attr('value')

    // Step 2:  Accessing My Renewals screen

    let Renewalsresponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            QuickJump: '',
            'DesktopActivities-DesktopActivitiesScreen-DesktopActivitiesLV-activitiesFilter': 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter': 'NamedFilter/Open with activity for me',
            csrfToken: csrftoken2!,
            eventSource: 'Desktop-MenuLinks-Desktop_DesktopRenewals_act'

        }
    })

    let Renewalsresponsetext = await Renewalsresponse.text()
    let $Renewalsresponsetext = cheerio.load(Renewalsresponsetext)
    let Renewaldata = $Renewalsresponsetext('#DesktopRenewals-DesktopRenewalsScreen-DesktopRenewalsLV-InsuredHeader .gw-label').text()
    expect(Renewaldata).toContain('Primary Insured')

    const {cookies} = await apiContext.storageState()
    await page.context().addCookies(cookies)
    await page.goto(`${baseURL}/pc/PolicyCenter.do`)
})
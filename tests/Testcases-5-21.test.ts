import {test, expect, request} from '@playwright/test'
// When you import request, you get the APIRequest factory.
//This factory has the .newContext() method, which allows you to create a 
//customized API context with options like baseURL, headers, auth, etc.
import * as cheerio from 'cheerio'
import dotenv from 'dotenv'
import Logindata from '../src/pages/utilities/Logindata.json'
import { APIResponse } from 'src/pages/APIResponse'

test("Table columns validation present in Account File Policy Transactions screen", async({page}) => {
    dotenv.config()

    // Accessing LoginPage
    const apiContext = await request.newContext({})
    const loginPageResponse = await apiContext.get('./pc/PolicyCenter.do')

    const loginPageResponseText = await loginPageResponse.text() //html data extraction

    // LoginPage validation    
    const $loginPageResponseText = cheerio.load(loginPageResponseText) 
    const loginPageData = $loginPageResponseText('#Login-LoginScreen-LoginDV-username_Input .gw-label').text()
    expect(loginPageData).toContain("Username")

    // csrf token extraction
    const csrftoken = $loginPageResponseText('#csrfToken').attr('value')
    if(!csrftoken) throw new Error('csrf token not found')
    console.log('csrftoken: ', csrftoken)   

    // Step1: Logging into PC
    const loginResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            //QuickJump: '',
            'Login-LoginScreen-LoginDV-username': process.env.pc_username!,
            'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
            csrftoken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
        }
    })

    // Step 1 Validation
    const loginResponseText = await loginResponse.text()
    const $loginResponseText = cheerio.load(loginResponseText)
    const loginValidation = $loginResponseText('#Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile .gw-TitleText').text()
    expect(loginValidation).toContain("My Activities")

    // csrftoken extraction
    const csrftoken2 = $loginResponseText('#csrfToken').attr('value')
    if(!csrftoken2) throw new Error('csrf token not found')
    console.log('csrftoken2: ', csrftoken2)

    // Step 2: Accessing Account Summary Screen
    const accResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': Logindata.acc_num,
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            //QuickJump: '',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter': 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter': 'NamedFilter/Open with activity for me',
            csrfToken: csrftoken2!,
            eventSource: 'TabBar-AccountTab-AccountTab_AccountNumberSearchItem_Button_act'
        }
    })

    // Step 2 Validation
    const $accResponseText = cheerio.load(await accResponse.text())
    const accResponseValidation = $accResponseText('#AccountFile_Summary-ttlBar .gw-TitleBar--title').text()
    expect(accResponseValidation).toContain("Account Summary")

    // Step 3: Accessing Policy Transactions Screen
    const policyTransResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            //QuickJump: '',
            'AccountFile_Summary-AccountSummaryDashboard-CurrentPoliciesTileLV-CurrentPolicyTermsListViewTile-CurrentPolicyTermsListViewTile_LV-displayPolicyPeriodByStatus': 'PolicyFilters.InForceOrScheduledStatusFilter/In Force/Scheduled',
            csrfToken: csrftoken2!,
            eventSource: 'AccountFile-MenuLinks-AccountFile_AccountFile_WorkOrders_act'

        }
    })

    // Cookies extraction and browser context validation 
    const {cookies} = await apiContext.storageState()
    await page.context().addCookies(cookies)
    await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)

    //Step 3  Every field Validation
    const $policyTransResponseText = cheerio.load(await policyTransResponse.text())
    const createDateValidation = $policyTransResponseText('#AccountFile_WorkOrders-AccountFile_WorkOrdersScreen-AccountWorkOrdersLV-CreateDateHeader .gw-label').text()
    expect(createDateValidation).toContain("Create Date")
    const policyValidation = $policyTransResponseText('#AccountFile_WorkOrders-AccountFile_WorkOrdersScreen-AccountWorkOrdersLV-PolicyNumberHeader .gw-label').text()
    expect(policyValidation).toContain("Policy #")
    const productValidation = $policyTransResponseText('#AccountFile_WorkOrders-AccountFile_WorkOrdersScreen-AccountWorkOrdersLV-ProductHeader .gw-label').text()
    expect(productValidation).toContain("Product")
    const transValidation = $policyTransResponseText('#AccountFile_WorkOrders-AccountFile_WorkOrdersScreen-AccountWorkOrdersLV-WorkOrderNumberHeader .gw-label').text()
    expect(transValidation).toContain("Transaction #")
    const typeValidation = $policyTransResponseText('#AccountFile_WorkOrders-AccountFile_WorkOrdersScreen-AccountWorkOrdersLV-WorkOrderTypeHeader .gw-label').text()
    expect(typeValidation).toContain("Type")
    const statusValidation = $policyTransResponseText('#AccountFile_WorkOrders-AccountFile_WorkOrdersScreen-AccountWorkOrdersLV-StatusHeader .gw-label').text()
    expect(statusValidation).toContain("Status")
    const dateCompletedValidation = $policyTransResponseText('#AccountFile_WorkOrders-AccountFile_WorkOrdersScreen-AccountWorkOrdersLV-CompletionDateHeader .gw-label').text()
    expect(dateCompletedValidation).toContain("Date Completed")

})

test(' Filtering the Transactions by Type', async({page}) => {
    dotenv.config()

    // Accessing LoginPage
    const apiContext = await request.newContext({})
    const loginPageResponse = await apiContext.get('./pc/PolicyCenter.do')
    expect(loginPageResponse.status()).toBe(200) // Assertion: Verifying whether PC is successfully accessed or not.

    const loginPageResponseText = await loginPageResponse.text() //html data extraction

    // LoginPage validation    
    const $loginPageResponseText = cheerio.load(loginPageResponseText) 
    const loginPageData = $loginPageResponseText('#Login-LoginScreen-LoginDV-username_Input .gw-label').text()
    expect(loginPageData).toContain("Username")
    

    // csrf token extraction
    const csrftoken = $loginPageResponseText('#csrfToken').attr('value')
    if(!csrftoken) throw new Error('csrf token not found')
    console.log('csrftoken: ', csrftoken)   

    // Step1: Logging into PC
    // const loginResponse = await apiContext.post('/pc/PolicyCenter.do', {
    //     form : {
    //         //QuickJump: '',
    //         'Login-LoginScreen-LoginDV-username': process.env.ppc_username!,
    //         'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
    //         csrftoken,
    //         eventSource: 'Login-LoginScreen-LoginDV-submit_act'
    //     }
    // })
    const form = {
        'Login-LoginScreen-LoginDV-username': process.env.ppc_username!,
            'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
            csrftoken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
    }
    const login = new APIResponse()
    const loginResponse = await login.postCall(apiContext, form) 

    

    // Step 1 Validation
    const loginResponseText = await loginResponse.text()
    const $loginResponseText = cheerio.load(loginResponseText)
    const loginValidation = $loginResponseText('#Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile .gw-TitleText').text()
    expect(loginValidation).toContain("My Activities")

    // csrftoken extraction
    const csrftoken2 = $loginResponseText('#csrfToken').attr('value')
    if(!csrftoken2) throw new Error('csrf token not found')
    console.log('csrftoken2: ', csrftoken2)

    // Step 2: Accessing Account Summary Screen
    const accResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': Logindata.acc_num,
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            //QuickJump: '',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter': 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter': 'NamedFilter/Open with activity for me',
            csrfToken: csrftoken2!,
            eventSource: 'TabBar-AccountTab-AccountTab_AccountNumberSearchItem_Button_act'
        }
    })

    // Step 2 Validation
    const $accResponseText = cheerio.load(await accResponse.text())
    const accResponseValidation = $accResponseText('#AccountFile_Summary-ttlBar .gw-TitleBar--title').text()
    expect(accResponseValidation).toContain("Account Summary")

    // Step 3: Accessing Policy Transactions Screen
    const policyTransResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            //QuickJump: '',
            'AccountFile_Summary-AccountSummaryDashboard-CurrentPoliciesTileLV-CurrentPolicyTermsListViewTile-CurrentPolicyTermsListViewTile_LV-displayPolicyPeriodByStatus': 'PolicyFilters.InForceOrScheduledStatusFilter/In Force/Scheduled',
            csrfToken: csrftoken2!,
            eventSource: 'AccountFile-MenuLinks-AccountFile_AccountFile_WorkOrders_act'

        }
    })

    // Step 3 Validation 
    const $policyTransResponseText = cheerio.load(await policyTransResponse.text())
    const policyTransValidation = $policyTransResponseText('#AccountFile_WorkOrders-AccountFile_WorkOrdersScreen-AccountWorkOrdersLV-WorkOrderTypeHeader .gw-label').text()
    expect(policyTransValidation).toContain("Type")

    // Step 4: Filtering the transactions by Type
    const filteredResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            'AccountFile_WorkOrders-AccountFile_WorkOrdersScreen-WorkOrdersCompletenessFilter': 'All',
            'AccountFile_WorkOrders-AccountFile_WorkOrdersScreen-WorkOrderTypeFilter': 'Submission',
            'AccountFile_WorkOrders-AccountFile_WorkOrdersScreen-ProductFilter': 'All',
            csrfToken: csrftoken2!,
            eventSource: '_refresh_',
            pocTrigger: 'AccountFile_WorkOrders-AccountFile_WorkOrdersScreen-WorkOrderTypeFilter'
        }
    }) 

    // Extracting and loading cookies into browser context
    const {cookies} = await apiContext.storageState()
    await page.context().addCookies(cookies)
    await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`, {
        timeout: 60000,           // Increased to 60 seconds
    waitUntil: 'domcontentloaded'
    })

//     // Wait for menu to load
// await page.waitForLoadState('domcontentloaded');

// // Click on Work Orders tab (Most Reliable Method)
// await page.locator('text=Work Orders, [id*="WorkOrders"], a:has-text("Work Orders")').first().click({ timeout: 15000 });

// // Wait for the Work Orders screen to load
// await expect(page.locator('#AccountFile_WorkOrders-AccountFile_WorkOrdersScreen-WorkOrderTypeFilter')).toBeVisible({ 
//     timeout: 20000})

    // Step 4 validation
    const $filteredResponseText = cheerio.load(await filteredResponse.text())
    const filteredResponseValidation = $filteredResponseText("select[name='AccountFile_WorkOrders-AccountFile_WorkOrdersScreen-WorkOrderTypeFilter'] option").eq(1).attr('value');
    console.log(filteredResponseValidation);
    expect(filteredResponseValidation).toBe("Submission");
    

})
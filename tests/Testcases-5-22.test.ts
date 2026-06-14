import {test, request, expect} from '@playwright/test' // Importing the test function from the test module present in playwright library
import dotenv from 'dotenv' // Importing dotenv object from dotenv module, so that I can inject the environment variables declared in .env file
import * as cheerio from 'cheerio'
import Logindata from '../src/pages/utilities/Logindata.json'

test("Validate  the ability to filter the Transactions by Product", async({page}) => { // Here page fixture is being destructured.
    dotenv.config()

    const apiContext = await request.newContext()
    const response =  await apiContext.get('/pc/PolicyCenter.do') // making a get request to access the application

    // Login-page validation(VS-code)

    //const responseText = response.text()
    const $responseText = cheerio.load(await response.text())
    const loginPageValidation = $responseText('#Login-LoginScreen-LoginDV-username_Input .gw-label').text()
    expect(loginPageValidation).toContain("Username")

    // csrf token extraction
    const csrftoken = $responseText('#csrfToken').attr('value')
    if(!csrftoken) throw new Error("csrf token not found")
    console.log('csrftoken: ', csrftoken)

    // Step 1: Logging into PC

     const loginResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'Login-LoginScreen-LoginDV-username': process.env.pc_username!,
            'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
            csrftoken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
        }
     })

     // csrftoken extraction after logging in
     const $loginResponseText = cheerio.load(await loginResponse.text())
     const csrftoken2 = $loginResponseText('#csrfToken').attr('value')
     if(!csrftoken2) throw new Error("csrf token not found")
    console.log('csrftoken1: ', csrftoken2)

     // DesktopPage validation using My Summary label

     const desktopPageValidation = $loginResponseText('#Underwriter_MySummary-ttlBar .gw-TitleBar--title').text()
     expect(desktopPageValidation).toContain('My Summary')


    // Step 2: Accessing Account Summary Screen

    const accResponse = await apiContext.post('pc/PolicyCenter.do', {
        form : {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': Logindata.acc_num_1,
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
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
    const accValidation = $accResponseText('#AccountFile_Summary-ttlBar .gw-TitleBar--title').text()
    expect(accValidation).toContain("Account Summary")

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
        const policyTransValidation = $policyTransResponseText('#AccountFile_WorkOrders-AccountFile_WorkOrdersScreen-AccountWorkOrdersLV-StatusHeader .gw-label').text()
        expect(policyTransValidation).toContain("Status")

    // Step 4: Selecting a specific option in Product dropdown menu which filters the transactions

    const productResponse = await apiContext.post('pc/PolicyCenter.do', {
        form : {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': Logindata.acc_num,
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            'AccountFile_WorkOrders-AccountFile_WorkOrdersScreen-WorkOrdersCompletenessFilter': 'All',
            'AccountFile_WorkOrders-AccountFile_WorkOrdersScreen-WorkOrderTypeFilter': 'All',
            'AccountFile_WorkOrders-AccountFile_WorkOrdersScreen-ProductFilter': 'Personal Auto',
            csrfToken: csrftoken2!,
            eventSource: 'AccountFile_WorkOrders-AccountFile_WorkOrdersScreen-ProductFilter'
        }
    })

    // const {cookies} = await apiContext.storageState()
    // await page.context().addCookies(cookies)
    // await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)

    // Step 4 Validation(VS Code)
    console.log(await productResponse.text())
    const $filteredResponseText = cheerio.load(await productResponse.text())
    const filteredResponseValidation = $filteredResponseText("select[name='AccountFile_WorkOrders-AccountFile_WorkOrdersScreen-ProductFilter'] option[selected]").attr('value');
    console.log(filteredResponseValidation);
    expect(filteredResponseValidation).toBe("Personal Auto");

        // Step 4 validation (Browser Context)

    // const {cookies} = await apiContext.storageState()
    // await page.context().addCookies(cookies)
    // await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)    

})

test("CancelPolicy and navigate to Account Summary screen", async({page}) => {
    dotenv.config()

    const apiContext = await request.newContext()
    const response =  await apiContext.get('/pc/PolicyCenter.do') // making a get request to access the application

    // Login-page validation(VS-code)

    //const responseText = response.text()
    const $responseText = cheerio.load(await response.text())
    const loginPageValidation = $responseText('#Login-LoginScreen-LoginDV-username_Input .gw-label').text()
    expect(loginPageValidation).toContain("Username")

    // csrf token extraction
    const csrftoken = $responseText('#csrfToken').attr('value')
    if(!csrftoken) throw new Error("csrf token not found")
    console.log('csrftoken: ', csrftoken)

    // Step 1: Logging into PC

     const loginResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'Login-LoginScreen-LoginDV-username': process.env.pc_username!,
            'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
            csrftoken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
        }
     })

     // csrftoken extraction after logging in
     const $loginResponseText = cheerio.load(await loginResponse.text())
     const csrftoken2 = $loginResponseText('#csrfToken').attr('value')
     if(!csrftoken2) throw new Error("csrf token not found")
    console.log('csrftoken1: ', csrftoken2)


     // DesktopPage validation using My Summary label

     const desktopPageValidation = $loginResponseText('#Underwriter_MySummary-ttlBar .gw-TitleBar--title').text()
     expect(desktopPageValidation).toContain('My Summary')

    // Step 2: Accessing Policy Summary Screen
    const polResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': Logindata.pol_num,
            //QuickJump: '',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter': 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter': 'NamedFilter/Open with activity for me',
            csrfToken: csrftoken2!,
            eventSource: 'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem_Button_act'
        }
    })

   // step 2 Validation
    const $polResponseText = cheerio.load(await polResponse.text())
    const polValidation = $polResponseText('#PolicyFile_Summary-ttlBar .gw-TitleBar--title').text().trim();
    expect(polValidation).toContain("Policy Summary")

    // Step 3: Accessing Start Cancellation For Policy #7463589728 screen

    const cancelResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_era': '',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': '05/20/2026',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_time': '',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_ampm': '',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': '05/20/2026',
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            csrfToken: csrftoken2!,
            eventSource: 'PolicyFile-PolicyFileMenuActions-PolicyFileMenuActions_NewWorkOrder-PolicyFileMenuActions_CancelPolicy_act'
        }
    })
    // const {cookies} = await apiContext.storageState()
    // await page.context().addCookies(cookies)
    // await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`) 

    // Step 3 Validating
    const $cancelResponseText = cheerio.load(await cancelResponse.text())
    
console.log(
  'Title:',
  $cancelResponseText('.gw-TitleBar--title').text()
);
    const cancelResponseValidation = $cancelResponseText('#StartCancellation-StartCancellationScreen-CancelPolicyDV-CalcMethod_Input .gw-label').text()
    expect(cancelResponseValidation).toContain('Refund Method')

    // Step 4: Providing Insured as a value to Source field

    const sourceResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_era': '',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': '05/20/2026',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_time': '',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_ampm': '',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': '05/20/2026',
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            'StartCancellation-StartCancellationScreen-CancelPolicyDV-Source': 'insured',
            'StartCancellation-StartCancellationScreen-CancelPolicyDV-Reason': '',
            'StartCancellation-StartCancellationScreen-CancelPolicyDV-ReasonDescription': '',
            'StartCancellation-StartCancellationScreen-CancelPolicyDV-CalcMethod': '',
            csrfToken: csrftoken2!,
            eventSource: '_refresh_',
            pocTrigger: 'StartCancellation-StartCancellationScreen-CancelPolicyDV-Source'   
        }
    })

    // step 4 Validation

    const $sourceResponseText = cheerio.load(await sourceResponse.text())
    const sourceValidation = $sourceResponseText('select[name=StartCancellation-StartCancellationScreen-CancelPolicyDV-Source] option[selected]').attr('value')
    expect(sourceValidation).toBe("insured")

    // Step 5: Select the Reason as Policy not-taken 

    const reasonResponse = await apiContext.post('pc/PolicyCenter.do', {
        form : {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_era': '',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': '05/20/2026',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_time': '',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_ampm': '',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': '05/20/2026',
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            'StartCancellation-StartCancellationScreen-CancelPolicyDV-Source': 'insured',
            'StartCancellation-StartCancellationScreen-CancelPolicyDV-Reason': 'nottaken',
            'StartCancellation-StartCancellationScreen-CancelPolicyDV-ReasonDescription': '',
            'StartCancellation-StartCancellationScreen-CancelPolicyDV-CalcMethod': '',
            csrfToken: csrftoken2!,
            eventSource: '_refresh_',
            pocTrigger: 'StartCancellation-StartCancellationScreen-CancelPolicyDV-Reason'   
        }
    })

    // Step 5 Validation

    const $reasonResponseText = cheerio.load(await reasonResponse.text())
    const reasonValidation = $reasonResponseText('select[name=StartCancellation-StartCancellationScreen-CancelPolicyDV-Reason] option[selected]').attr('value')
    expect(reasonValidation).toBe("nottaken")

    //Step 6 click on Start cancellation Button

    const buttonResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': '05/20/2026',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': '05/20/2026',
            'StartCancellation-StartCancellationScreen-CancelPolicyDV-Source': 'insured',
            'StartCancellation-StartCancellationScreen-CancelPolicyDV-Reason': 'nottaken',
            csrfToken: csrftoken2!,
            eventSource: 'StartCancellation-StartCancellationScreen-NewCancellation_act'
        }
    })

    // Step 6 Validation

    const $buttonResponseText = cheerio.load(await buttonResponse.text())
    const startCancellation = $buttonResponseText('#CancellationWizard-CancellationWizard_QuoteScreen-ttlBar .gw-TitleBar--title').text()
    expect(startCancellation).toContain('Confirmation')

    // Step 7 Click on Bind Options and select cancel now

    const bindResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            csrfToken: csrftoken2!,
            eventSource: 'CancellationWizard-CancellationWizard_QuoteScreen-JobWizardToolbarButtonSet-BindOptions-CancelNow_act'
        }
    })
    


    // Step 7 Validation

    const $bindResponseText = cheerio.load(await bindResponse.text())
    const cancelNow = $bindResponseText('#JobComplete-JobCompleteScreen-ttlBar .gw-TitleBar--title').text()
    expect(cancelNow).toContain('Cancellation Bound')

})


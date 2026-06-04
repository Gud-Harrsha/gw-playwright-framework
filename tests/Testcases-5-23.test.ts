import {test, request, expect} from '@playwright/test' // Importing the test function from the test module present in playwright library
import dotenv from 'dotenv' // Importing dotenv object from dotenv module, so that I can inject the environment variables declared in .env file
import * as cheerio from 'cheerio'
import Logindata from '../src/pages/utilities/Logindata.json'





test("Validating Policy Cancellation process", async({page}) => {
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

     // Step 2: Entering Policy number
     
     const policyResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': Logindata.pol_num,
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter': 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter': 'NamedFilter/Open with activity for me',
            csrfToken: csrftoken2!,
            eventSource: 'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem_Button_act'
        }
     })

    // Step 2 Validation ("Accessing Policy Summary screen")

    const $policyResponseText = cheerio.load(await policyResponse.text())
    const polValidation = $policyResponseText('#PolicyFile_Summary-ttlBar .gw-TitleBar--title').text()
    expect(polValidation).toContain('Policy Summary: 1351775142')

    // Step 3: Click on Actions and then Cancel Policy

    const actionsResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': '05/27/2026',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': '05/27/2026',
            csrfToken: csrftoken2!,
            eventSource: 'PolicyFile-PolicyFileMenuActions-PolicyFileMenuActions_NewWorkOrder-PolicyFileMenuActions_CancelPolicy_act'
        }
    })

// Step 3 Validation (Accessing Start Cancellation For Policy #1351775142 screen)
    const $actionsResponseText = cheerio.load(await actionsResponse.text())
    const cancelValidation = $actionsResponseText('#StartCancellation-StartCancellationScreen-ttlBar .gw-TitleBar--title').text()
    //expect(cancelValidation).toContain("Start Cancellation For Policy #1351775142")

    // step 4: Selecting source

    const sourceResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': '05/27/2026',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': '05/27/2026',
            'StartCancellation-StartCancellationScreen-CancelPolicyDV-Source': 'insured',
            csrfToken: csrftoken2!,
            eventSource: '_refresh_',
            pocTrigger: 'StartCancellation-StartCancellationScreen-CancelPolicyDV-Source'
        }
    })

    // Step 4 Validation

    const $sourceResponseText = cheerio.load(await sourceResponse.text())
    const sourceValidation = $sourceResponseText('select[name=StartCancellation-StartCancellationScreen-CancelPolicyDV-Source] option[selected]').attr('value')
    //expect(sourceValidation).toBe("insured")

    // Step 5: Selecting Reason

    const reasonResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': '05/27/2026',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': '05/27/2026',
            'StartCancellation-StartCancellationScreen-CancelPolicyDV-Source': 'insured',
            'StartCancellation-StartCancellationScreen-CancelPolicyDV-Reason': 'nottaken',
            csrfToken : csrftoken2!,
            eventSource: '_refresh_',
            pocTrigger: 'StartCancellation-StartCancellationScreen-CancelPolicyDV-Reason'
        }
    })

    // Step 5 Validation  

    const $reasonResponseText = cheerio.load(await reasonResponse.text())
    const reasonValidation = $reasonResponseText('select[name=StartCancellation-StartCancellationScreen-CancelPolicyDV-Reason] option[selected]').text()
    //expect(reasonValidation).toContain("Policy not-taken")

    // Step 6: Clicking on Start Cancellation Button

    const cancelResponse = await apiContext.post('pc/PolicyCenter.do', {
        form : {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': '05/27/2026',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': '05/27/2026',
            'StartCancellation-StartCancellationScreen-CancelPolicyDV-Source': 'insured',
            'StartCancellation-StartCancellationScreen-CancelPolicyDV-Reason': 'nottaken',
            csrfToken : csrftoken2!,
            eventSource: 'StartCancellation-StartCancellationScreen-NewCancellation_act'    
        }
    })

      

    // Step 6 Validation

    const $cancelResponseText = cheerio.load(await cancelResponse.text())
    const cancelpolValidation = $cancelResponseText('#CancellationWizard-CancellationWizard_QuoteScreen-ttlBar .gw-TitleBar--title').text()
    //expect(cancelpolValidation).toContain('Confirmation')

    // Step 7 Click on Bind Options and then Cancel Now and click OK

    const cancelNowResponse = await apiContext.post('pc/PolicyCenter.do', {
        form : {
            csrfToken: csrftoken2!,
            eventSource: 'CancellationWizard-CancellationWizard_QuoteScreen-JobWizardToolbarButtonSet-BindOptions-CancelNow_act'
        }
    })

      const {cookies} = await apiContext.storageState()
    await page.context().addCookies(cookies)
    await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)



   // Step 7 validation 
    console.log(cancelNowResponse.text())
    const $cancelNowResponseText = cheerio.load(await cancelNowResponse.text())
    const cancelNowValidation = $cancelNowResponseText('#JobComplete-JobCompleteScreen-ttlBar').text()
    expect(cancelNowValidation).toContain("Cancellation Bound")

})
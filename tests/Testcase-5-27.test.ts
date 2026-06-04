import {test, request, expect} from '@playwright/test'
import dotenv from 'dotenv'
import * as cheerio from 'cheerio'
import Logindata from '../src/pages/utilities/Logindata.json'
test('Print the quote details', async({page}) => {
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

         // Step 2: Provide Policy Number

         const policyResponse = await apiContext.post('pc/PolicyCenter.do', {
            form : {
                'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': Logindata.pol_num2,
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter': 'NamedFilter/All open',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter': 'NamedFilter/Open with activity for me',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter': 'NamedFilter/Open with activity for me',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter': 'NamedFilter/Open with activity for me',
                csrfToken: csrftoken2!,
                eventSource: 'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem_Button_act'
            }
         })

         // Step 2 Validation(Accessing Policy Summary screen)
         //console.log('policyResponse: ', policyResponse)
         const $polResponseText = cheerio.load(await policyResponse.text())
         //console.log("$polResponseText: ", $polResponseText)
         const polValidation = $polResponseText('#PolicyFile_Summary-ttlBar .gw-TitleBar--title').text()
         //console.log("polValidation: ", polValidation)
         expect(polValidation).toContain('Policy Summary')

         // Step 3: Click on Cancel Policy

         const actionsResponse = await apiContext.post('/pc/PolicyCenter.do', {
                 form : {
                     'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': '05/27/2026',
                     'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': '05/27/2026',
                     csrfToken: csrftoken2!,
                     eventSource: 'PolicyFile-PolicyFileMenuActions-PolicyFileMenuActions_NewWorkOrder-PolicyFileMenuActions_CancelPolicy_act'
                 }
             })

         
          //Step 3 Validation (Accessing Start Cancellation For Policy #6118096369 screen)
             const $actionsResponseText = cheerio.load(await actionsResponse.text())
             const cancelValidation = $actionsResponseText('#StartCancellation-StartCancellationScreen-ttlBar .gw-TitleBar--title').text()
             expect(cancelValidation).toContain("Start Cancellation For Policy #6118096369")

        // Step 4 : Giving Source input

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
            expect(sourceValidation).toBe("insured")
        
         // Step 5: Giving Reason input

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
             expect(reasonValidation).toContain("Policy not-taken")

        // Step 6: Click on Start Cancellation Button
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
            expect(cancelpolValidation).toContain('Confirmation')
})

test('Reinstatement transaction functionality verification', async({page}) => {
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

         // Step 2: Provide Policy Number

         const policyResponse = await apiContext.post('pc/PolicyCenter.do', {
            form : {
                'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': Logindata.pol_num2,
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter': 'NamedFilter/All open',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter': 'NamedFilter/Open with activity for me',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter': 'NamedFilter/Open with activity for me',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter': 'NamedFilter/Open with activity for me',
                csrfToken: csrftoken2!,
                eventSource: 'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem_Button_act'
            }
         })

         // Step 2 Validation(Accessing Policy Summary screen)
         //console.log('policyResponse: ', policyResponse)
         const $polResponseText = cheerio.load(await policyResponse.text())
         //console.log("$polResponseText: ", $polResponseText)
         const polValidation = $polResponseText('#PolicyFile_Summary-ttlBar .gw-TitleBar--title').text()
         //console.log("polValidation: ", polValidation)
         expect(polValidation).toContain('Policy Summary')

         // Step 3: Click on Actions and then on Reinstate Policy
         const actionResponse = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': '05/27/2026',
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': '05/27/2026',
                csrfToken: csrftoken2!,
                eventSource: 'PolicyFile-PolicyFileMenuActions-PolicyFileMenuActions_NewWorkOrder-PolicyFileMenuActions_ReinstatePolicy_act'
            }
         })

        // Step 3 Validation: Accessing Start Reinstatement screen
         const $actionResponseText = cheerio.load(await actionResponse.text())
         const actionValidation = $actionResponseText('#ReinstatementWizard-ReinstatementWizard_ReinstatePolicyScreen-ttlBar .gw-TitleBar--title').text()
         //expect(actionValidation).toContain('Start Reinstatement')

         // Step 4: Selecting Other for Reason field in Start Reinstatement screen and then click on Quote

         const quoteResponse = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'ReinstatementWizard-ReinstatementWizard_ReinstatePolicyScreen-ReinstatePolicyDV-ReasonCode': 'other',
                csrfToken: csrftoken2!,
                eventSource: 'ReinstatementWizard-ReinstatementWizard_ReinstatePolicyScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-Quote_act'
            }
         })

        // Step 4 Quote screen validation
        const $quoteResponseText = cheerio.load(await quoteResponse.text())
        const quoteValidation = $quoteResponseText("[aria-label='Reinstate']").text()
        expect(quoteValidation).toContain("Reinstate")

         // Step 5: Click on Reinstate
         
         const reinstateResponse = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                csrfToken: csrftoken2!,
                eventSource: 'ReinstatementWizard-ReinstatementWizard_QuoteScreen-JobWizardToolbarButtonSet-Reinstate_act'
            }
         })


        // Step 5 Validation

        const $reinstateResponseText = cheerio.load(await reinstateResponse.text())
        const reinstateValidation = $reinstateResponseText('#JobComplete-JobCompleteScreen-ttlBar .gw-TitleBar--title').text()
        expect(reinstateValidation).toContain("Reinstatement Bound")

        // Step 6 Click on View your Policy
        const vypResponse =  await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                csrfToken: csrftoken2!,
                eventSource: 'JobComplete-JobCompleteScreen-JobCompleteDV-ViewPolicy_act'
            } 
        })

        
        const {cookies} = await apiContext.storageState()
        await page.context().addCookies(cookies)
        await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)

        // Step 6 Validation(Going back to Policy Summary screen)
        // const $vypResponseText = cheerio.load(await vypResponse.text())
        // const screenvalidation = $

})
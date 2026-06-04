import {test, request, expect} from '@playwright/test'
import dotenv from 'dotenv'
import * as cheerio from 'cheerio'
import Logindata from '../src/pages/utilities/Logindata.json'

test("Homeowners Coverage Modification", async({page}) => {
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
    console.log('csrftoken2: ', csrftoken2)
        
    // DesktopPage validation using My Summary label
        
    const desktopPageValidation = $loginResponseText('#Underwriter_MySummary-ttlBar .gw-TitleBar--title').text()
    expect(desktopPageValidation).toContain('My Summary')

    //Step 2: Provide Policy Number

         const policyResponse = await apiContext.post('pc/PolicyCenter.do', {
            form : {
                'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': Logindata.pol_num3,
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

    // Step 3: Click on Actions and then on Change Policy
    const changeResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': '06/02/2026',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': '06/02/2026',
            csrfToken: csrftoken2!,
            eventSource: 'PolicyFile-PolicyFileMenuActions-PolicyFileMenuActions_NewWorkOrder-PolicyFileMenuActions_ChangePolicy_act'
        }
    })

    // Step 3 Validation: Land on Start Policy change screen
    const $changeResponseText = cheerio.load(await changeResponse.text())
    const changeValidation = $changeResponseText('#StartPolicyChange-StartPolicyChangeScreen-ttlBar .gw-TitleBar--title').text()
    expect(changeValidation).toContain("Start Policy Change")

    // Step 4: Change the value of Dwelling coverage
    const dwellingResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit': '7,000',
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod': 'Replacement cost',
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance': '80%',
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit': '10%',
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit': '50%',
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod': 'Replacement Cost',
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits': '10% of Coverage C',
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence': '10% of Coverage C',
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit': '35%',
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent': false,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse': '14 Days',
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': '$500',
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': '$100,000',
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput': true,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': '$1,000',
            eventSource: '_refresh_',
            pocTrigger: 'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit'
        }
    })
        
    const {cookies} = await apiContext.storageState()
    await page.context().addCookies(cookies)
    await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)

    // Validation: The dwelling coverage value must be 7000
    const $dwellingResponseText = cheerio.load(await dwellingResponse.text())
    const dwellingValidation = $dwellingResponseText('input[name="PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit"]').attr('value')
    expect(dwellingValidation).toBe('7,000')
})

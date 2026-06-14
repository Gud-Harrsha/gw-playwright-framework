import {test, request, expect} from '@playwright/test'
import dotenv from 'dotenv'
import * as cheerio from 'cheerio'
import Logindata from '../src/pages/utilities/Logindata.json'
import { end } from 'cheerio/dist/commonjs/api/traversing'
const endpoint = '/pc/PolicyCenter.do'
import { APIRequestContext } from '@playwright/test'

test("Homeowners Policy Cancellation verification", async({page}) => {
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
    //console.log('csrftoken: ', csrftoken)
            
    // Step 1: Logging into PC
            
    const loginResponse = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                        'Login-LoginScreen-LoginDV-username': process.env.ppc_username!,
                        'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
                        csrftoken,
                        eventSource: 'Login-LoginScreen-LoginDV-submit_act'
                    }
                 })
            
    // csrftoken extraction after logging in
    const $loginResponseText = cheerio.load(await loginResponse.text())
    const csrftoken2 = $loginResponseText('#csrfToken').attr('value')
    if(!csrftoken2) throw new Error("csrf token not found")
    //console.log('csrftoken2: ', csrftoken2)
            
    // DesktopPage validation using My Summary label
            
    const desktopPageValidation = $loginResponseText('#Underwriter_MySummary-ttlBar .gw-TitleBar--title').text()
    expect(desktopPageValidation).toContain('My Summary')

    //Step2: Give the policy number and click on search
    const searchResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': Logindata.Exam_pol_num5,
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter': 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter': 'NamedFilter/Open with activity for me',
            csrfToken: csrftoken2!,
            eventSource: 'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem_Button_act'
        }
    })

    //Step2 Validation: Should land on POLICY SUMMARY SCREEN
    const $searchResponseText = cheerio.load(await searchResponse.text())
    const searchResponseValidation = $searchResponseText('#PolicyFile_Summary-ttlBar .gw-TitleBar--title').text()
    expect(searchResponseValidation).toContain('Policy Summary')

    // Step 3: Click on Actions and then on Cancel Policy
    const cancelResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': Logindata.Exam_date_5,
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': Logindata.Exam_date_5,
            csrfToken: csrftoken2!,
            eventSource: 'PolicyFile-PolicyFileMenuActions-PolicyFileMenuActions_NewWorkOrder-PolicyFileMenuActions_CancelPolicy_act'
        }
    })

    // Step3 Validation: Should land on Start Cancellation For Policy #2599463760 screen
    const $cancelResponseText = cheerio.load(await cancelResponse.text())
    const cancelResponseValidation = $cancelResponseText('#StartCancellation-StartCancellationScreen-ttlBar .gw-TitleBar--title').text()
    expect(cancelResponseValidation).toContain("Start Cancellation")

    // Step 4: Select insured for the field Source
    const sourceResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': Logindata.Exam_date_5,
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': Logindata.Exam_date_5,
            'StartCancellation-StartCancellationScreen-CancelPolicyDV-Source': Logindata.Source_value_5,
            csrfToken: csrftoken2!,
            eventSource: '_refresh_',
            //pocTrigger: 'StartCancellation-StartCancellationScreen-CancelPolicyDV-Source'
        }
    })
    // Step 4 Validation
    const $sourceResponseText = cheerio.load(await sourceResponse.text())
    const sourceResponseValidation = $sourceResponseText("select[name='StartCancellation-StartCancellationScreen-CancelPolicyDV-Source'] option[selected]").attr('value')
    expect(sourceResponseValidation).toBe(Logindata.Source_value_5)

    // Step 5: Select Reason as Policy not-taken
    const reasonResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': Logindata.Exam_date_5,
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': Logindata.Exam_date_5,
            'StartCancellation-StartCancellationScreen-CancelPolicyDV-Source': Logindata.Source_value_5,
            'StartCancellation-StartCancellationScreen-CancelPolicyDV-Reason': Logindata.Reason_value_5,
            csrfToken: csrftoken2!,
            eventSource: '_refresh_',
            //pocTrigger: 'StartCancellation-StartCancellationScreen-CancelPolicyDV-Reason'
        }
    })

    //Step 5 Validation
    const $reasonResponseText = cheerio.load(await reasonResponse.text())
    const reasonResponseValidation = $reasonResponseText("select[name='StartCancellation-StartCancellationScreen-CancelPolicyDV-Reason'] option[selected]").attr('value')
    expect(reasonResponseValidation).toBe(Logindata.Reason_value_5)

    // Step 6: Just click on Start Cancellation Button
    const cancellationResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': Logindata.Exam_date_5,
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': Logindata.Exam_date_5,
            'StartCancellation-StartCancellationScreen-CancelPolicyDV-Source': Logindata.Source_value_5,
            'StartCancellation-StartCancellationScreen-CancelPolicyDV-Reason': Logindata.Reason_value_5,
            csrfToken: csrftoken2!,
            eventSource: 'StartCancellation-StartCancellationScreen-NewCancellation_act'
        }
    })

    // Step6 Validation
    const $cancellationResponseText = cheerio.load(await cancellationResponse.text())
    const cancellationResponseValidation = $cancellationResponseText('#CancellationWizard-CancellationWizardInfoBar-CancellationLabel .gw-label').text()
    expect(cancellationResponseValidation).toContain("Cancellation (Quoted)")

    // Step 7: Click on Bind Options, Cancel Now and then ok
    const cancelNowResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            csrfToken: csrftoken2!,
            eventSource: 'CancellationWizard-CancellationWizard_QuoteScreen-JobWizardToolbarButtonSet-BindOptions-CancelNow_act'
        }
    })

    //Step7 Validation: Should land in CANCELLATION BOUND SCREEN
    const $cancelNowResponseText = cheerio.load(await cancelNowResponse.text())
    const cancelNowResponseValidation = $cancelNowResponseText('#JobComplete-JobCompleteScreen-ttlBar .gw-TitleBar--title').text()
    expect(cancelNowResponseValidation).toContain("Cancellation Bound")

    // Step 8: Click on View Your Policy
    const viewPolicyResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            csrfToken: csrftoken2!,
            eventSource: 'JobComplete-JobCompleteScreen-JobCompleteDV-ViewPolicy_act'
        }
    })

    const {cookies} = await apiContext.storageState()
    await page.context().addCookies(cookies)
    await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)

    // Step 8 Validation: 
    const $viewPolicyResponseText = cheerio.load(await viewPolicyResponse.text())
    const viewPolicyResponseValidation = $viewPolicyResponseText('#PolicyFile_Summary-PolicyOverviewDashboard-PolicyDetailsDetailViewTile-Badge .gw-label').text()
    expect(viewPolicyResponseValidation).toContain('Canceled')
})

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
    //console.log('csrftoken: ', csrftoken)
            
    // Step 1: Logging into PC
            
    const loginResponse = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                        'Login-LoginScreen-LoginDV-username': process.env.ppc_username!,
                        'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
                        csrftoken,
                        eventSource: 'Login-LoginScreen-LoginDV-submit_act'
                    }
                 })
            
    // csrftoken extraction after logging in
    const $loginResponseText = cheerio.load(await loginResponse.text())
    const csrftoken2 = $loginResponseText('#csrfToken').attr('value')
    if(!csrftoken2) throw new Error("csrf token not found")
    //console.log('csrftoken2: ', csrftoken2)
            
    // DesktopPage validation using My Summary label
            
    const desktopPageValidation = $loginResponseText('#Underwriter_MySummary-ttlBar .gw-TitleBar--title').text()
    expect(desktopPageValidation).toContain('My Summary')

    //Step 2: Click on Policy Tab and provide Policy number
    const policyResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': Logindata.Exam_pol_num2,
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter': 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter': 'NamedFilter/Open with activity for me',
            csrfToken: csrftoken2!,
            eventSource: 'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem_Button_act'
        }
    }) 

    // Step2 validation: Land on Policy Summary Screen
    const $policyResponseText = cheerio.load(await policyResponse.text())
    const policyResponseValidation = $policyResponseText('#PolicyFile_Summary-ttlBar .gw-TitleBar--title').text()
    expect(policyResponseValidation).toContain("Policy Summary") 

    // Step 3: Click on Actions and then on Change Policy
    const changeResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': Logindata.Exam_date_5,
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': Logindata.Exam_date_5,
            csrfToken: csrftoken2!,
            eventSource: 'PolicyFile-PolicyFileMenuActions-PolicyFileMenuActions_NewWorkOrder-PolicyFileMenuActions_ChangePolicy_act'
        }
    })

    // Step 3 Validation: Lands on Start Policy Change screen
    const $changeResponseText = cheerio.load(await changeResponse.text())
    const changeResponseValidation = $changeResponseText('#StartPolicyChange-StartPolicyChangeScreen-ttlBar .gw-TitleBar--title').text()
    expect(changeResponseValidation).toContain("Start Policy Change")

    // Step 4: select effective date
    const dateResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': Logindata.Exam_date_5,
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': Logindata.Exam_date_5,
            'StartPolicyChange-StartPolicyChangeScreen-StartPolicyChangeDV-EffectiveDate_date': Logindata.Change_effective_date,
            'StartPolicyChange-StartPolicyChangeScreen-StartPolicyChangeDV-EffectiveDate': Logindata.Change_effective_date,
            csrfToken: csrftoken2!,
            eventSource: '_refresh_'
        }
    })

    // Step 4 Validation: The date field should be 06/11/2026
    const $dateResponseText = cheerio.load(await dateResponse.text())
    const dateResponseValidation = $dateResponseText("input[name='StartPolicyChange-StartPolicyChangeScreen-StartPolicyChangeDV-EffectiveDate']").attr('value')
    console.log("dateResponseValidation: ", dateResponseValidation)
    expect(dateResponseValidation).toBe("06/11/2026")

    // Step 5: Click on Next button
    const nextResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': Logindata.Exam_date_5,
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': Logindata.Exam_date_5,
            'StartPolicyChange-StartPolicyChangeScreen-StartPolicyChangeDV-EffectiveDate_date': Logindata.Change_effective_date,
            'StartPolicyChange-StartPolicyChangeScreen-StartPolicyChangeDV-EffectiveDate': Logindata.Change_effective_date,
            csrfToken: csrftoken2!,
            eventSource: 'StartPolicyChange-StartPolicyChangeScreen-NewPolicyChange_act'
        }
    })

    // Step 5 Validation: Lands on Policy Info screen
    const $nextResponseText = cheerio.load(await nextResponse.text())
    const nextResponseValidation = $nextResponseText('#PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-ttlBar .gw-TitleBar--title').text()
    expect(nextResponseValidation).toContain("Policy Info")

    // Extract the values in the Policy Info. screen for further usage
    //(term type, written date, rate asofdate, organization, producercode)
    const termType = $nextResponseText("select[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-TermType'] option:selected").attr('value')
    console.log("TERMTYPE: ", termType)
    const writtenDate = $nextResponseText("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate']").attr('value')
    console.log("WRITTEN_DATE: ", writtenDate)
    const rateAsOfDate = $nextResponseText("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate']").attr('value')
    console.log("Rate_AsOf_Date: ", rateAsOfDate)
    const organization = $nextResponseText("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-Producer']").attr('value')
    console.log("ORGANIZATION: ", organization)
    const producerCode = $nextResponseText("select[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-ProducerCode'] option:selected").attr('value')
    console.log("Producer_Code: ", producerCode)

    // Step 6: Click on Next Button
    const dwellingResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-TermType': termType!,
            'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate_date': writtenDate!,
            'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate': writtenDate!,
            'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_date': rateAsOfDate!,
            'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_time': Logindata.HO_raod_time!,
            'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_ampm': Logindata.HO_raod_ampm!,
            'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate': '06/04/2026 04:32 AM',
            'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-Producer': organization!,
            'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-ProducerCode': producerCode!,
            csrfToken: csrftoken2!,
            eventSource: 'PolicyChangeWizard-Next_act'
        }
    })

    // Step 6 Validation: Should land in Dwelling Screen
    const $dwellingResponseText = cheerio.load(await dwellingResponse.text())
    const dwellingScreenValidation = $dwellingResponseText('#PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-ttlBar .gw-TitleBar--title').text()
    expect(dwellingScreenValidation).toContain("Dwelling")

    // Extracting the values(territory Code and Fire Protection Class)
    const terriCode = $dwellingResponseText("input[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-TerritoryCodeInputSet-0-TerritoryCode']").attr('value')
    console.log("TerritoryCode: ", terriCode)
    const fireProtectionClassElements = $dwellingResponseText("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingProtectionInputSet-ProtectionClass'] option")
    // Here all the elements are being stored
    //console.log("FireProtectoinClass: ", fireProtectionClass) 
    let fireProtectionClass;
    for(let ele of fireProtectionClassElements){
        if($dwellingResponseText(ele).text() === Logindata.fpc) // Only the matched element will be extracted
            fireProtectionClass = $dwellingResponseText(ele).attr('value')
    }
    console.log("FIRE_PROTECTION_CLASS: ", fireProtectionClass)

    // Step 7: In the Dwelling Screen Click on NEXT
    const dwellingConstructionResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-TerritoryCodeInputSet-0-TerritoryCode': terriCode!,
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingOccupancyInputSet-DwellingUsageType': 'primary',
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingOccupancyInputSet-DwellingOccupancyType': 'owner',
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingProtectionInputSet-ProtectionClass': fireProtectionClass!,
            csrfToken: csrftoken2!,
            eventSource: 'PolicyChangeWizard-Next_act'
        }
    })

    // Step 7 Validation: Lands on Dwelling Construction
    const $dcrText = cheerio.load(await dwellingConstructionResponse.text())
    const dcScreenValidation = $dcrText('#PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingConstructionScreen-ttlBar .gw-TitleBar--title').text()
    expect(dcScreenValidation).toContain("Dwelling Construction")

    // Step 8: In the Dwelling Construction Screen Click on NEXT
    const coveragesResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            csrfToken: csrftoken2!,
            eventSource: 'PolicyChangeWizard-Next_act'
        }
    })

    // Step 8 Validation: 
    const $coveragesText = cheerio.load(await coveragesResponse.text())
    const coveragesValidatoin = $coveragesText('#PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-ttlBar .gw-TitleBar--title').text()
    expect(coveragesValidatoin).toContain("Coverages")

    // Extracting all the fields
    const valuationMethod = $coveragesText("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod'] option:selected").attr('value');
    const coInsurance = $coveragesText("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance'] option:selected").attr('value');
    const covBLimitPct = $coveragesText("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit'] option:selected").attr('value');
    const covCLimitPct = $coveragesText("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit'] option:selected").attr('value');
    const valuationMethod1 = $coveragesText("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod'] option:selected").attr('value');
    const selfStorageUnits = $coveragesText("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits'] option:selected").attr('value');
    const propertyAtOtherresudence = $coveragesText("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence'] option:selected").attr('value');
    const covDLimitPct = $coveragesText("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit'] option:selected").attr('value');
    const prohibitedUse = $coveragesText("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse'] option:selected").attr('value');
    const allPerils = $coveragesText("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput'] option:selected").attr('value');
    const covELimit = $coveragesText("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput'] option:selected").attr('value');
    const covFLimit = $coveragesText("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput'] option:selected").attr('value');
        
    // Increase coverage A(dwelling) by 20%
    const increaseDwellingCoverage = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit' : Logindata.Home_CovA_limit!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod' : valuationMethod!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance' : coInsurance!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit' : covBLimitPct!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit' : covCLimitPct!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod' : valuationMethod1!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits' :selfStorageUnits!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence' : propertyAtOtherresudence!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox' :'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit' : covDLimitPct!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent' : 'false',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse' : prohibitedUse!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : allPerils!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : covELimit!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : covFLimit!,
                csrfToken: csrftoken2!,
                eventSource: '_refresh_'       
        }
    })

    const $increasedCovAText = cheerio.load(await increaseDwellingCoverage.text())
    const increasedCovAValidation = $increasedCovAText("input[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit']").attr('value')
    expect(increasedCovAValidation).toBe(Logindata.Home_CovA_limit)

    //In the coverages screen , click on Next button
    const modifiersscreen = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit' : Logindata.Home_CovA_limit!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod' : valuationMethod!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance' : coInsurance!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit' : covBLimitPct!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit' : covCLimitPct!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod' : valuationMethod1!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits' :selfStorageUnits!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence' : propertyAtOtherresudence!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox' :'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit' : covDLimitPct!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent' : 'false',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse' : prohibitedUse!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : allPerils!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : covELimit!,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : covFLimit!,
                csrfToken: csrftoken2!,
                eventSource: 'PolicyChangeWizard-Next_act'                
        }
    })

    // Modiers Screen Validation
    const $modifiersText = cheerio.load(await modifiersscreen.text())
    const modifiersValidation = $modifiersText('#PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-ttlBar .gw-TitleBar--title').text()
    expect(modifiersValidation).toContain("Modifiers")

    //ACTION: In Modifiers screen, click on Next
    const riskAnalysisScreen = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-LineModifiers-HOPModifiersInputSet-0-BooleanModifier' : 'false',
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-LineModifiers-HOPModifiersInputSet-1-BooleanModifier' : 'false',
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-0-BooleanModifier' : 'false',
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-1-BooleanModifier' : 'false',
            'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-2-BooleanModifier' : 'false',
            csrfToken: csrftoken2!,
            eventSource: 'PolicyChangeWizard-Next_act'    
        }
    })

    // RiskAnalysis Screen Validation
    const $riskText = cheerio.load(await riskAnalysisScreen.text())
    const riskValidation = $riskText('#PolicyChangeWizard-Job_RiskAnalysisScreen-0 .gw-TitleBar--title').text()
    expect(riskValidation).toContain("Risk Analysis")

    // ACTION: In Risk Analysis Screen, click on NEXT
    const policyReview = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'PolicyChangeWizard-Job_RiskAnalysisScreen-RiskAnalysisCV-RiskEvaluationPanelSet-UserViewFilter': 'Me',
            csrfToken: csrftoken2!,
            eventSource: 'PolicyChangeWizard-Next_act'
        }
    })

    // Policy Review Screen Validation
    const $polRevText = cheerio.load(await policyReview.text())
    const polRevValidation = $polRevText('#PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-ttlBar .gw-TitleBar--title').text()
    expect(polRevValidation).toContain("Policy Review")

    // ACTION: In Policy Screen, just click on Quote button
    const quoteResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            csrfToken: csrftoken2,
            eventSource: 'PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-Quote_act'
        } 
    })

    // Quote Screen Validation
    const $quoteText = cheerio.load(await quoteResponse.text())
    const quoteValidation = $quoteText('#PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-ttlBar .gw-TitleBar--title').text()
    expect(quoteValidation).toContain("Quote")

    // ACTION: Selecting Cost Change Details Tab in Quote Screen
    const ccdResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            csrfToken: csrftoken2,
            eventSource: 'PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-PolicyChangeWizard_Quote_TransactionCardTab_act'
        }
    })

    // Old and latest base premiums validation
    const $ccdText = cheerio.load(await ccdResponse.text())
    const oldPremium = $ccdText('#PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-RatingTxDetailsPanelSet-BasePremiumCostChanges-HOPCostChangeDetailLV-CostChangeDetailRow-HOPCostChangeDetailRowSet-1-Amount .gw-value-readonly-wrapper').text()
    expect(oldPremium).toBe("$50.00")
    const newPremium = $ccdText('#PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-RatingTxDetailsPanelSet-BasePremiumCostChanges-HOPCostChangeDetailLV-CostChangeDetailRow-HOPCostChangeDetailRowSet-0-Amount .gw-value-readonly-wrapper').text()
    expect(newPremium).toBe("$60.00")

    //ACTION: CLICK on ISSUE Policy
    const issueResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            csrfToken: csrftoken2,
            eventSource: 'PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-JobWizardToolbarButtonSet-BindPolicyChange_act'
        }
    })

    // Policy Change Bound Screen Validation
    const $issueText = cheerio.load(await issueResponse.text())
    const changeValidation = $issueText('#JobComplete-JobCompleteScreen-ttlBar .gw-TitleBar--title').text()
    expect(changeValidation).toContain("Policy Change Bound")

    // step 15: view your policy Policy#
       const viewPolResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            csrfToken: csrftoken2,
            eventSource: 'JobComplete-JobCompleteScreen-JobCompleteDV-ViewPolicy_act'
        }
       })

    const {cookies} = await apiContext.storageState()
    await page.context().addCookies(cookies)
    await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)

    // Summary Screen Validation
    const $viewPolText = cheerio.load(await viewPolResponse.text());
    const policySummaryValidation = $viewPolText('#PolicyFile_Summary-ttlBar .gw-TitleBar--title').text()
    expect(policySummaryValidation).toContain('Policy Summary')
})

test("Homeowners New Submission", async({page}) => {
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
    //console.log('csrftoken: ', csrftoken)
            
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
    //console.log('csrftoken2: ', csrftoken2)
            
    // DesktopPage validation using My Summary label
            
    const desktopPageValidation = $loginResponseText('#Underwriter_MySummary-ttlBar .gw-TitleBar--title').text()
    expect(desktopPageValidation).toContain('My Summary')

    // Step 2: Click on Actions and then on New Account
    const newAccResponse = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter' : 'NamedFilter/All open',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter' : 'NamedFilter/Open with activity for me',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter' : 'NamedFilter/Open with activity for me',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter' : 'NamedFilter/Open with activity for me',
                csrfToken : csrftoken2,
                eventSource: 'TabBar-AccountTab-AccountTab_NewAccount_act'
            }
         })

    // Step 2 Validation
    const $newAccText = cheerio.load(await newAccResponse.text())
    const EnterAccInfoValidation = $newAccText('#NewAccount-NewAccountScreen-ttlBar .gw-TitleBar--title').text()
    expect(EnterAccInfoValidation).toContain("Enter Account Information")

    // Step 3: Provide first and last name and click search
    const searchResponse = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-CompanyNameExact' : 'true',
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName' : Logindata.new_user_firstname, 
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-LastName' : Logindata.new_user_lastname,
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-FirstNameExact' : 'true',
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-LastNameExact' : 'true',
                    csrfToken : csrftoken2,
                    eventSource: 'NewAccount-NewAccountScreen-NewAccountSearchDV-SearchAndResetInputSet-SearchLinksInputSet-Search_act'
                }
            })

    // Step 3 Validation: Create New Account button should appear
    const $searchText = cheerio.load(await searchResponse.text())
    const createNewAccValid = $searchText("[aria-label='Create New Account']").text()
    expect(createNewAccValid).toContain("Create New Account")

    

    
    // Step 4: Click on Create New Account Button and select Person
    const personResponse = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-CompanyNameExact' : 'true',
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName' : Logindata.new_user_firstname,
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-LastName' : Logindata.new_user_lastname,
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-FirstNameExact' : 'true',
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-LastNameExact' : 'true',
                    csrfToken : csrftoken2,
                    eventSource: 'NewAccount-NewAccountScreen-NewAccountButton-NewAccount_Person_act'
                }
            })

    // Step 4 Validation: Should Land up in create Account Screen with first and last name Baldev and Sahaay
    const $personText = cheerio.load(await personResponse.text())
    const createAccValid = $personText("input[name='CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName']").attr('value')
    expect(createAccValid).toContain("Baldev")

    const stateElements = $personText("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State'] option")
    let myState;
    for(let el of stateElements){
        if($personText(el).text() === Logindata.State)
            myState = $personText(el).attr('value')
        
    }
    console.log(`The name of the state is ${myState}`)
    expect(myState).toBeDefined()

        // Filling the details in Create Account screen
        // Action: City value is provided(Here 2 payloads are generated)
    const cityResponse1 = await apiContext.post(endpoint, {
        form : {
            __autocomplete: '{"textSoFar":"Lake Mary","caretPos":9,"widgetId":"CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City","additionalArgs":{}}',
            csrfToken: csrftoken2
        }
    })

    const cityResponse2 = await apiContext.post(endpoint, {
        form : {
            'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName': Logindata.new_user_firstname,
            'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName': Logindata.new_user_lastname,
            'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country': Logindata.country,
            'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1': Logindata.address_line_1,
            'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City': Logindata.city,
            csrfToken: csrftoken2,
            eventSource: '_refresh_'
        }
    })

    // Action: Provide the State value
    const stateResponse = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : Logindata.new_user_firstname,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' : Logindata.new_user_lastname,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : Logindata.country,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : Logindata.address_line_1,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : Logindata.city,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State': myState!,
                    csrfToken: csrftoken2,
                    eventSource: '_refresh_',
                    pocTrigger: 'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State'
                }
            })

    const $stateResponseText = cheerio.load(await stateResponse.text())
    const state = $stateResponseText("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State'] option[selected]").attr('value')
    
    console.log(`The name of the state is ${state}`)
    
    // Action: Provide the ZIP Code value (2 responses are generated)
    const zipResponse1 = await apiContext.post(endpoint, {
        form : {
            __autocomplete: '{"textSoFar":"32056","caretPos":5,"widgetId":"CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode","additionalArgs":{}}',
            csrfToken: csrftoken2
        }
    })

    const zipResponse2 = await apiContext.post(endpoint, {
        form : {
            'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : Logindata.new_user_firstname,
            'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' : Logindata.new_user_lastname,
            'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : Logindata.country,
            'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : Logindata.address_line_1,
            'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : Logindata.city,
            'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State': myState!,
            'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode': Logindata.Postal_Code,
            csrfToken: csrftoken2,
            eventSource: '_refresh_'      
        }
    })

    // Click on Search bar of the Organization Field
    const orgResponse = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : Logindata.new_user_firstname,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' : Logindata.new_user_lastname,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : Logindata.country,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : Logindata.address_line_1,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : Logindata.city,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : myState!,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : Logindata.Postal_Code,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType' : Logindata.AddressType,
                    csrfToken : csrftoken2,
                    eventSource: 'CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer-SelectOrganization_act'

                }
            })

    // Organizations screen Validation
    const $orgText = cheerio.load(await orgResponse.text())
    const orgValid = $orgText('#OrganizationSearchPopup-OrganizationSearchPopupScreen-ttlBar .gw-TitleBar--title').text()
    expect(orgValid).toContain("Organizations")

    // Type Enim and search for Enigma
    const searchOrgResponse = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name' : Logindata.Org_name,
                    csrfToken : csrftoken2,
                    eventSource: 'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-SearchAndResetInputSet-SearchLinksInputSet-Search_act'
                }
            })

    // Enigma should appear
    const searchOrganizationtext = await searchOrgResponse.text();
    const $searchOrganization = cheerio.load(searchOrganizationtext);
    const organizationName = $searchOrganization('#OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchResultsLV-0-Name .gw-value-readonly-wrapper').text().trim();
    expect(organizationName).toBe('Enigma Fire & Casualty');

        // Select Enigma
    const selectResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name': 'Eni',
            csrfToken: csrftoken2,
            eventSource: 'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchResultsLV-0-_Select_act'
        }
    })

    // Validation(Lands back in Create Account Screen with Organization field getting updated)
    const selectText = await selectResponse.text();
    const $selecttext = cheerio.load(selectText);
    const organizationValidate = $selecttext('input[name="CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer"]').attr('value');
    expect(organizationValidate).toBe('Enigma Fire & Casualty');

    // Extracting the Producer Code
    const producerCodeElements = $selecttext("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-ProducerCode'] option");
    let producerCode;
    for(let element of producerCodeElements){
        if($selecttext(element).text() === Logindata.Procuder_Code){
            producerCode = $selecttext(element).attr('value');
        }
    }
    console.log("Producer Code: ", producerCode);

    // Select the Producer Code and just click on Update button
    const clickOnUpdateResponse = await apiContext.post(endpoint, {
        form : {
            'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : Logindata.new_user_firstname,
            'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' : Logindata.new_user_lastname,
            'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : Logindata.country,
            'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : Logindata.address_line_1,
            'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : Logindata.city,
            'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-County': Logindata.County,
            'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : myState!,
            'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : Logindata.Postal_Code,
            'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType' : Logindata.AddressType,
            'CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer' : Logindata.Org_name,
            'CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-ProducerCode' : producerCode!,
            csrfToken : csrftoken2,
            eventSource : 'CreateAccount-CreateAccountScreen-ForceDupCheckUpdate_act' 
        }
    });

    // Account Summary screen validation
    const $updateText = cheerio.load(await clickOnUpdateResponse.text())
    const screenValidation = $updateText('#AccountFile_Summary-ttlBar .gw-TitleBar--title').text()
    expect(screenValidation).toContain("Account Summary")

    // Click on Actions and then on New Submission
    const newSubResponse = await apiContext.post(endpoint, {
        form : {
            'AccountFile_Summary-AccountSummaryDashboard-CurrentPoliciesTileLV-CurrentPolicyTermsListViewTile-CurrentPolicyTermsListViewTile_LV-displayPolicyPeriodByStatus': 'PolicyFilters.InForceOrScheduledStatusFilter/In Force/Scheduled',
            csrfToken: csrftoken2,
            eventSource: 'AccountFile-AccountFileMenuActions-AccountFileMenuActions_Create-AccountFileMenuActions_NewSubmission_act'
        }
    })

    // New Submission screen Validation
    const $newSubText = cheerio.load(await newSubResponse.text())
    const newSubValid = $newSubText('#NewSubmission-NewSubmissionScreen-ttlBar .gw-TitleBar--title').text()
    expect(newSubValid).toContain("New Submissions")

    // Extracting the dynamic fields
    const subOrg = $newSubText("input[name='NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer']").attr('value')
    console.log(subOrg)
    const subProCode = $newSubText("select[name='NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode'] option:selected").attr('value')
    console.log(subProCode)
    const subQuoteType = $newSubText("select[name='NewSubmission-NewSubmissionScreen-ProductSettingsDV-QuoteType'] option:selected").attr('value')
    console.log(subQuoteType)
    const subDefEffDate= $newSubText("input[name='NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate']").attr('value')
    console.log(subDefEffDate)

    // Action: Select HO LOB
    const selectLOBResponse = await apiContext.post(endpoint, {
        form : {
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer': subOrg!,
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode': subProCode!,
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-CreateSingle': true,
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-QuoteType': subQuoteType!,
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultBaseState': myState!,
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate_date': subDefEffDate!,
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate': subDefEffDate!,
            csrfToken: csrftoken2,
            eventSource: 'NewSubmission-NewSubmissionScreen-ProductOffersDV-ProductSelectionLV-4-addSubmission_act'
        }
    }) 

    // Qualification screen Validation 
    const $selectLOBText = cheerio.load(await selectLOBResponse.text())
    const qualificationValidation = $selectLOBText('#SubmissionWizard-SubmissionWizard_PreQualificationScreen-ttlBar .gw-TitleBar--title').text()
    expect(qualificationValidation).toContain("Qualification")

    const polTypeResponse = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType': 'hopdwelling',
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput': 'false',
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput': 'false',
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput': 'false',
                csrfToken: csrftoken2!,
                eventSource: '_refresh_',
                pocTrigger: 'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType'
            }
        })
    
        // Step 8 Validation : Validate Dwelling value for Policy type field
        const $polTypeResponseText = cheerio.load(await polTypeResponse.text())
        const polValidation = $polTypeResponseText('select[name=SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType] option[selected]').text()
        expect(polValidation).toContain("Dwelling")
    
        // Step 9:  Selecting Coverage form value : HO3
        const covForm = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType': 'hopdwelling',
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm': 'ho3',
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput': 'false',
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput': 'false',
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput': 'false',
                csrfToken: csrftoken2!,
                eventSource: '_refresh_',
                pocTrigger: 'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm'
            }
        })
    
        // Step 9 Validation : Validate HO3 value for Coverage Form field
        const $covFormText = cheerio.load(await covForm.text())
        const covFormValidation = $covFormText('select[name=SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm] option[selected]').text()
        expect(covFormValidation).toContain("HO3")
    
        // Step 10 : Providing input to HOP Pre-Qualification Question
            const hopResponse = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType': 'hopdwelling',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm': 'ho3',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput': 'false',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput': 'false',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput': 'Myself',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput': 'false',
                    csrfToken: csrftoken2!,
                    eventSource: '_refresh_',
                    pocTrigger: 'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput'
                }
            })
        
            // Step 10 Validation : Validating the input provided to HOP Pre-Qualification Question
            const $hopResponseText = cheerio.load(await hopResponse.text())
            const hopResponseValidation = $hopResponseText('select[name=SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput] option[selected]').text()
            expect(hopResponseValidation).toContain("Myself")
        
            // Step 11 : Providing input to another HOP Pre-Qualification Question
            const hop2Response = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType': 'hopdwelling',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm': 'ho3',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput': 'false',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput': 'false',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput': 'Myself',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput': 'true',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-4-QuestionModalInput-BooleanRadioInput': 'false',
                    csrfToken: csrftoken2!,
                    eventSource: '_refresh_',
                    pocTrigger: 'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput'
                }
            })
        
            // Step 11 Validtion : Validating given input
            const $hop2ResponseText = cheerio.load(await hop2Response.text())
           // const hop2ResponseValidation = $hop2ResponseText("div[id^='SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput_'][.gw-radioDiv .gw-checked]").text()
           const hop2ResponseValidation = $hop2ResponseText("input[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput']").parent('.gw-radioDiv .gw-checked').text(); 
           expect(hop2ResponseValidation).toBeDefined();
            let fullTimeDwelling = false;
            if(hop2ResponseValidation === 'Yes') fullTimeDwelling = true 
        
    // Click on NEXt(In Qualification Screen)
    const nextResponse = await apiContext.post(endpoint, {
        form : {
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType': 'hopdwelling',
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm': 'ho3',
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput': 'false',
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput': 'false',
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput': 'Myself',
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput': 'true',
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-4-QuestionModalInput-BooleanRadioInput': 'false',
            csrfToken: csrftoken2!,
            eventSource: 'SubmissionWizard-Next_act'          
        }
    }) 

    // Policy Info Screen Validation
    const $qualText = cheerio.load(await nextResponse.text())
    const polInfoValid = $qualText('#SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-ttlBar .gw-TitleBar--title').text()
    expect(polInfoValid).toContain("Policy Info")

    // Extracting values from dynamic fields
    const termType = $qualText('select[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-TermType"] option:selected').attr('value');
            console.log("termType: ",termType);

    const effectiveDate = $qualText('input[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate"]').attr('value');
            console.log("effectiveDate: ",effectiveDate)
    const writtenDate = $qualText('input[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate"]').attr('value');
            console.log("writtenDate: ",writtenDate)
    const suborganization  = $qualText('input[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-Producer"]').attr('value');
            console.log("suborganization: ",suborganization);
    const subproducerCode = $qualText('select[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-ProducerCode"] option:selected').attr('value');
            console.log("subproducerCode: ",subproducerCode);
    const underWritingCompany = $qualText('select[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-UWCompanyInputSet-UWCompany"] option:selected').attr('value');
            console.log("underWritingCompany: ",underWritingCompany);

    // Click Next in Policy Info screen
    const polInfoNext = await apiContext.post(endpoint, {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-TermType' : termType!,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate_date' : effectiveDate!,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate' : effectiveDate!,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate_date' : writtenDate!,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate' : writtenDate!,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-Producer': subOrg!,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-ProducerCode' : subProCode!,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-UWCompanyInputSet-UWCompany' : underWritingCompany!,
            csrfToken : csrftoken2,
            eventSource: 'SubmissionWizard-Next_act'
        }
    })

    // Dwelling Screen Validation
    const $dwellingText = cheerio.load(await polInfoNext.text())
    const dwellingValid = $dwellingText("#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-ttlBar .gw-TitleBar--title").text()
    expect(dwellingValid).toContain("Dwelling")

    // Extracting values of dynamic fields
    const location = $dwellingText('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-Location"] option:selected').attr('value');
    console.log("location: ",location);
    const territoryCode = $dwellingText('input[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-TerritoryCodeInputSet-0-TerritoryCode"]').attr('value');
    console.log("territoryCode: ",territoryCode)
    // Fill the fields in Dwelling screen and click Next
        const dwellingConstruction = await apiContext.post('/pc/Policycenter.do', {
                form : {
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-Location' : location!,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-TerritoryCodeInputSet-0-TerritoryCode' : territoryCode!,
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingOccupancyInputSet-DwellingUsageType': 'primary',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingOccupancyInputSet-DwellingOccupancyType': 'owner',
                    'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingProtectionInputSet-ProtectionClass' : Logindata.sub_fireProtectionClass,
                    csrfToken : csrftoken2,
                    eventSource: 'SubmissionWizard-Next_act'
                }
            });

    // Dwelling Construction Screen Validation
    const dwellingConstructiontext = await dwellingConstruction.text();
    const $dwellingConstruction = cheerio.load(dwellingConstructiontext);
    const dwellingConstructionValidate = $dwellingConstruction('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingConstructionScreen-ttlBar .gw-TitleBar--title').text().trim();
    expect(dwellingConstructionValidate).toBe('Dwelling Construction');

    // Click Next in Dwelling Construction Screen
    const coverages = await apiContext.post(endpoint, {
        form : {
            csrfToken: csrftoken2,
            eventSource: 'SubmissionWizard-Next_act'
        }
    })

    // Coverages screen Validation
    const $coveragesText = cheerio.load(await coverages.text())
    const coveragesValid = $coveragesText('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-ttlBar .gw-TitleBar--title').text()
    expect(coveragesValid).toContain("Coverages")

    // Extracting the values of dynamic fields in Coverages screen
    const covALimit = $coveragesText("input[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit']").attr('value')
    const valuationMethod = $coveragesText("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod'] option:selected").attr('value')
    const covBLimit = $coveragesText("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit'] option:selected").attr('value')
    const covCLimit = $coveragesText("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit'] option:selected").attr('value')
    console.log("-----------------------------------------------")
    console.log(covALimit)
    console.log(covBLimit)
    console.log(covCLimit)
    console.log(valuationMethod)

    // Fill all the fields in the Coverages screen
    const fieldsResponse = await apiContext.post(endpoint, {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit' : covALimit!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod' : valuationMethod!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance' : Logindata.Coinsurance,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit' : covBLimit!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit' : covCLimit!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod' : Logindata.covC_ValuationMethod,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits' : Logindata.CovC_SelfStorageUnits,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence' : Logindata.CovC_PropatOtherResidence,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit' : Logindata.CovD_Limit,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent' : 'false',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse' : Logindata.sub_covDprohibitedUse,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : Logindata.sub_termInput,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : Logindata.sub_optiontermInput,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : Logindata.sub_optionCovF,
            csrfToken: csrftoken2,
            eventSource: '_refresh_',
            pocTrigger: 'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse'              
        }
    })

    // Action: Click on NEXT in Coverages Screen
    const modifiers = await apiContext.post(endpoint, {
        form : {
             'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit' : covALimit!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod' : valuationMethod!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance' : Logindata.Coinsurance,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit' : covBLimit!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit' : covCLimit!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod' : Logindata.covC_ValuationMethod,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits' : Logindata.CovC_SelfStorageUnits,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence' : Logindata.CovC_PropatOtherResidence,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit' : Logindata.CovD_Limit,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent' : 'false',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse' : Logindata.sub_covDprohibitedUse,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : Logindata.sub_termInput,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : Logindata.sub_optiontermInput,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : Logindata.sub_optionCovF,
            csrfToken: csrftoken2,
            eventSource: 'SubmissionWizard-Next_act'
        }
    })

    // Modifiers screen Validation
    const $modifiersText = cheerio.load(await modifiers.text())
    const modifiersValid = $modifiersText('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-ttlBar .gw-TitleBar--title').text()
    expect(modifiersValid).toContain("Modifiers")

    // Action: Click next in Modifiers screen
    const riskAnalysis = await apiContext.post(endpoint, {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-LineModifiers-HOPModifiersInputSet-0-BooleanModifier': false,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-LineModifiers-HOPModifiersInputSet-1-BooleanModifier': false,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-0-BooleanModifier': false,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-1-BooleanModifier': false,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-2-BooleanModifier': false,
            csrfToken: csrftoken2,
            eventSource: 'SubmissionWizard-Next_act'
        }
    })

    // Risk Analysis screen Validation
    const $riskText = cheerio.load(await riskAnalysis.text())
    const riskAnalysisValid = $riskText('#SubmissionWizard-Job_RiskAnalysisScreen-0 .gw-TitleBar--title').text()
    expect(riskAnalysisValid).toContain("Risk Analysis")

    // A confirmation that there are no UW issues identified
    const messageValidation = $riskText('#SubmissionWizard-Job_RiskAnalysisScreen-RiskAnalysisCV-RiskEvaluationPanelSet-NoIssuesMessage .gw-VerbatimWidget--inner').text()
    expect(messageValidation).toBe("No issues identified at this time.")

    //Click NEXT in Risk Analysis Screen
    const polRev = await apiContext.post(endpoint, {
        form : {
            'SubmissionWizard-Job_RiskAnalysisScreen-RiskAnalysisCV-RiskEvaluationPanelSet-UserViewFilter': 'Me',
            csrfToken: csrftoken2,
            eventSource: 'SubmissionWizard-Next_act'
        }
    })

    // Policy Review Screen Validation
    const $polRevText = cheerio.load(await polRev.text())
    const polRevValid = $polRevText('#SubmissionWizard-SubmissionWizard_PolicyReviewScreen-ttlBar .gw-TitleBar--title').text()
    expect(polRevValid).toContain("Policy Review")

    // Click on Quote button in Policy Review Screen
    const quote = await apiContext.post(endpoint, {
        form : {
            csrfToken: csrftoken2,
            eventSource: 'SubmissionWizard-SubmissionWizard_PolicyReviewScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-Quote_act'
        }
    })

    // Quote Screen Validation
    const $quoteText = cheerio.load(await quote.text())
    const quoteValid = $quoteText('#SubmissionWizard-SubmissionWizard_QuoteScreen-ttlBar .gw-TitleBar--title').text()
    expect(quoteValid).toContain('Quote')

    const premium = Number($quoteText('#SubmissionWizard-SubmissionWizard_QuoteScreen-RatingCumulDetailsPanelSet-BasePremiumCosts-HOPBasePremiumLV-BasePremiumRow-HOPBasePremiumRowSet-0-Premium').attr('data-gw-value'))
    expect(premium).toBeGreaterThan(0)

    // Action: Click on Bind Options and then on Issue Policy
    const issue = await apiContext.post(endpoint, {
        form : {
            csrfToken: csrftoken2,
            eventSource: 'SubmissionWizard-SubmissionWizard_QuoteScreen-JobWizardToolbarButtonSet-BindOptions-BindAndIssue_act'
        }
    }) 

    // Submission Bound Screen Validation
    const $issueText = cheerio.load(await issue.text())
    const boundValid = $issueText('#JobComplete-JobCompleteScreen-ttlBar .gw-TitleBar--title').text()
    expect(boundValid).toContain("Submission Bound")

    // Action: Click on View your Policy
    const viewPol = await apiContext.post(endpoint, {
        form : {
            csrfToken: csrftoken2,
            eventSource: 'JobComplete-JobCompleteScreen-JobCompleteDV-ViewPolicy_act'
        }
    })

    const {cookies} = await apiContext.storageState()
    await page.context().addCookies(cookies)
    await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)

    // Policy Summary Screen Validation
    const $viewPolText = cheerio.load(await viewPol.text())
    const polSumValid = $viewPolText('#PolicyFile_Summary-ttlBar .gw-TitleBar--title').text()
    expect(polSumValid).toContain("Policy Summary") 
})

test("Commercial Property Coverage Enhancement", async({page}) => {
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
    //console.log('csrftoken: ', csrftoken)
            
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
    //console.log('csrftoken2: ', csrftoken2)
            
    // DesktopPage validation using My Summary label
            
    const desktopPageValidation = $loginResponseText('#Underwriter_MySummary-ttlBar .gw-TitleBar--title').text()
    expect(desktopPageValidation).toContain('My Summary')

    // Step 2: Provide a valid Policy Number
    const policyResponse = await apiContext.post(endpoint, {
        form : {
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': Logindata.Exam_pol_num_4,
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter' : 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter' : 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter' : 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter' : 'NamedFilter/Open with activity for me',
            csrfToken: csrftoken2,
            eventSource: 'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem_Button_act'    
        }
    })

    // Policy Summary Screen Validation
    const $summaryText = cheerio.load(await policyResponse.text())
    const polSummaryValid = $summaryText('#PolicyFile_Summary-ttlBar .gw-TitleBar--title').text()
    expect(polSummaryValid).toContain("Policy Summary")

    // Calculation of the base Premium
    const basePremium = parseFloat($summaryText('#PolicyFile_Summary-PolicyOverviewDashboard-TermFinancialsViewTile-Indicators-TotalPremium').text().replace('$', ''))
    console.log(`The value of basePremium before changes in coverages is ${basePremium}`)

    // Click on Actions and then on Change Policy
    const polChangeResponse = await apiContext.post(endpoint, {
        form : {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': Logindata.Polchange_Effective_date,
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': Logindata.Polchange_Effective_date,
            csrfToken: csrftoken2,
            eventSource: 'PolicyFile-PolicyFileMenuActions-PolicyFileMenuActions_NewWorkOrder-PolicyFileMenuActions_ChangePolicy_act'
        }
    })

    // Start Policy Change screen Validation
    const $polChangeText = cheerio.load(await polChangeResponse.text())
    const polChangeValid = $polChangeText('#StartPolicyChange-StartPolicyChangeScreen-ttlBar .gw-TitleBar--title').text()
    expect(polChangeValid).toContain("Start Policy Change")

    //Click on Next
    const polInfo = await apiContext.post(endpoint, {
        form : {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date' : Logindata.Polchange_Effective_date,
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg' : Logindata.Polchange_Effective_date,
                'StartPolicyChange-StartPolicyChangeScreen-StartPolicyChangeDV-EffectiveDate_date' : Logindata.Polchange_Effective_date,
                'StartPolicyChange-StartPolicyChangeScreen-StartPolicyChangeDV-EffectiveDate' : Logindata.Polchange_Effective_date,
                csrfToken: csrftoken2,
                eventSource: 'StartPolicyChange-StartPolicyChangeScreen-NewPolicyChange_act'
        }
    })

    // Policy Info. screen validation
    const $polInfoText = cheerio.load(await polInfo.text())
    const polInfoValid = $polInfoText('#PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-ttlBar .gw-TitleBar--title').text()
    expect(polInfoValid).toContain("Policy Info")

    // Extract the values from Policy Info. screen
    const policyTermType = $polInfoText("select[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-TermType'] option:selected").attr('value');
    const policyWrittenDate = $polInfoText("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate']").attr('value');
    const policyRateAsOfDate = $polInfoText("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate']").attr('value');
    const rateAsOfdate_time = $polInfoText("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_time']").attr('value');
    const rateAsOfDate_ampm = $polInfoText("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_ampm']").attr('value');
    const producer = $polInfoText("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-Producer']").attr('value');
    const producerCode = $polInfoText("select[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-ProducerCode'] option:selected").attr('value');
    const organizationType = $polInfoText("select[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-AccountInfoInputSet-OrganizationType'] option:selected").attr('value');
    const baseState = $polInfoText("select[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-BaseState'] option:selected").attr('value');

    // Click on Next button in the Policy Info. screen
    const buildAndLoc = await apiContext.post(endpoint, {
        form : {
            'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-AccountInfoInputSet-IndustryCode' : Logindata.Industry_Code,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-AccountInfoInputSet-OrganizationType' : organizationType!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-TermType' : policyTermType!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate_date' : policyWrittenDate!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate' : policyWrittenDate!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_date' : policyRateAsOfDate!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_time' : rateAsOfdate_time!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_ampm' : rateAsOfDate_ampm!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate' : Logindata.RateAsOfDate,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-BaseState' : baseState!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-Producer' : producer!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-ProducerCode' : producerCode!,
                csrfToken: csrftoken2,
                eventSource: 'PolicyChangeWizard-Next_act'
        }
    })

    // Buildings and Locations Screen Validation
    const $buildAndLocText = cheerio.load(await buildAndLoc.text())
    const buildAndLocValid = $buildAndLocText('#PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-CPBuildingsScreen-ttlBar .gw-TitleBar--title').text()
    expect(buildAndLocValid).toContain("Buildings and Locations")

    // Click on Building 1
    const building1 = await apiContext.post(endpoint, {
        form : {
            csrfToken: csrftoken2,
            eventSource: 'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-CPBuildingsScreen-CPBuildingsAndLocationsLV-0-0-BuildingDescription_act'
        }
    })

    // Building 1 screen validation
    const $building1Text = cheerio.load(await building1.text())
    const building1Valid = $building1Text('#CPBuildingPopup-ttlBar .gw-TitleBar--title').text()
    expect(building1Valid).toContain("1: Building # 1")

    // Extract the dynamically changing fields in building 1 screen
    const location = $building1Text("select[name='CPBuildingPopup-DetailsDV-BuildingLocation'] option:selected").attr('value')
    const propertyClassCode = $building1Text('input[name="CPBuildingPopup-DetailsDV-ClassCode"]').attr('value');
    console.log("propertyClassCode: ", propertyClassCode);
    const coverageForm = $building1Text('select[name="CPBuildingPopup-DetailsDV-CoverageForm"] option:selected').attr('value');
    console.log("coverageForm :", coverageForm);
    const rateType = $building1Text('select[name="CPBuildingPopup-DetailsDV-RateType"] option:selected').attr('value');
    console.log("rateType: ", rateType)

    // Click on Coverages tab in the 1: Building #1 screen
    const coverages = await apiContext.post(endpoint, {
        form : {
            'CPBuildingPopup-DetailsDV-BuildingLocation': location!,
            'CPBuildingPopup-DetailsDV-ClassCode': propertyClassCode!,
            'CPBuildingPopup-DetailsDV-CoverageForm': coverageForm!,
            'CPBuildingPopup-DetailsDV-RateType': rateType!,
            'CPBuildingPopup-DetailsDV-HeatingBoilerOnPremises': false,
            csrfToken: csrftoken2,
            eventSource: 'CPBuildingPopup-BuildingCoveragesTab_act'
        }
    })

    // Coverages Tab Validation using Add Coverages Button
    const $coveragesText = cheerio.load(await coverages.text())
    const coveragesValid = $coveragesText("[aria-label='Add Coverages']").text()
    expect(coveragesValid).toContain("Add Coverages")

    // Extracting the field values in the Coverages tab
    const limit = $coveragesText('input[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovLimit-CovTermDirectInputSet-DirectTermInput"]').attr('value');
    console.log("limit: ", limit);
    const causeOfLoss = $coveragesText('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCauseOfLoss"] option:selected').attr('value');
    console.log("causeOfLoss: ", causeOfLoss);
    const deductible = $coveragesText('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovDeductible"] option:selected').attr('value');
    console.log("deductible: ", deductible);
    const windeductible = $coveragesText('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovWindDeductible"] option:selected').attr('value');
    console.log("windeductible: ", windeductible);
    const valuationMethod = $coveragesText('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovValuationMethod"] option:selected').attr('value');
    console.log("valuationMethod: ", valuationMethod);
    const coInsurance = $coveragesText('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCoinsurance"] option:selected').attr('value');
    console.log("coInsurance: ", coInsurance);
    const autoIncrease = $coveragesText('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovAutoIncrease"] option:selected').attr('value');
    console.log("autoIncrease: ", autoIncrease);

    const incomeLimit = $coveragesText('input[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput"]').attr('value');
    console.log("incomeLimit: ", incomeLimit);
    const causeOfLossBIC = $coveragesText('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-3-CovTermInputSet-TypekeyTermInput"] option:selected').attr('value');
    console.log("causeOfLossBIC: ", causeOfLossBIC);
    const coInsuranceBIC = $coveragesText('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-4-CovTermInputSet-OptionTermInput"] option:selected').attr('value');
    console.log("coInsuranceBIC: ", coInsuranceBIC);
    const waitingPeriodBIC = $coveragesText('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-5-CovTermInputSet-OptionTermInput"] option:selected').attr('value');
    console.log("waitingPeriodBIC: ", waitingPeriodBIC);
    const periodOfCoverageBIC = $coveragesText('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-6-CovTermInputSet-OptionTermInput"] option:selected').attr('value');
    console.log("periodOfCoverageBIC: ", periodOfCoverageBIC);

    const limitEEC= $coveragesText('input[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput"]').attr('value');
    console.log("limitEEC: ", limitEEC);
    const monthlyLimitEEC = $coveragesText('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-PackageTermInput"] option:selected').attr('value');
    console.log("monthlyLimitEEC: ", monthlyLimitEEC);

    // Action: Adding Business Personal Property Coverage
    const addResponse = await apiContext.post(endpoint, {
        form : {
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovLimit-CovTermDirectInputSet-DirectTermInput' : limit!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCauseOfLoss' : causeOfLoss!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovExcludeVandalism' : 'false',
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovExcludeSprinkler' : 'false',
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovDeductible' : deductible!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovWindDeductible' : windeductible!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovValuationMethod' : valuationMethod!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCoinsurance' : coInsurance!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovAutoIncrease' : autoIncrease!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput' : incomeLimit!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-3-CovTermInputSet-TypekeyTermInput' : causeOfLossBIC!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-4-CovTermInputSet-OptionTermInput' : coInsuranceBIC!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-5-CovTermInputSet-OptionTermInput' : waitingPeriodBIC!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-6-CovTermInputSet-OptionTermInput' : periodOfCoverageBIC!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput' : limitEEC!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-PackageTermInput' : monthlyLimitEEC!,
            csrfToken: csrftoken2,
            eventSource: '_refresh_'
        }
    })

    // Validating the added coverage using one of it's fields
    const $addText = cheerio.load(await addResponse.text())
    const coverageValid = $addText("select[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovReportingForm'] option:selected").attr('value')
    expect(coverageValid).toContain('NonReporting')

    //Just click OK in the 1: Building #1 screen
    const buildAndLoc2 = await apiContext.post(endpoint, {
        form : {
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovLimit-CovTermDirectInputSet-DirectTermInput' : limit!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCauseOfLoss' : causeOfLoss!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovExcludeVandalism' : 'false',
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovExcludeSprinkler' : 'false',
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovDeductible' : deductible!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovWindDeductible' : windeductible!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovValuationMethod' : valuationMethod!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCoinsurance' : coInsurance!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovAutoIncrease' : autoIncrease!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovCauseOfLoss' : causeOfLoss!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovExcludeVandalism' : 'false',
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovExcludeSprinkler' : 'false',
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovDeductible' : deductible!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovWindDeductible' : windeductible!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPValuationMethod' : valuationMethod!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovCoinsurance' : coInsurance!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovReportingForm' : Logindata.Reporting_Form,
            'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput' : incomeLimit!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-3-CovTermInputSet-TypekeyTermInput' : causeOfLossBIC!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-4-CovTermInputSet-OptionTermInput' : coInsuranceBIC!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-5-CovTermInputSet-OptionTermInput' : waitingPeriodBIC!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-6-CovTermInputSet-OptionTermInput' : periodOfCoverageBIC!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
            'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput' : limitEEC!,
            'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-PackageTermInput' : monthlyLimitEEC!,
            csrfToken: csrftoken2,
            eventSource: 'CPBuildingPopup-Update_act'
        }
    })

    // Buildings and Locations screen will get updated with Business Personal Property Coverage
    const $buildAndLoc2Text = cheerio.load(await buildAndLoc2.text())
    const covValid = $buildAndLoc2Text('#PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-CPBuildingsScreen-CPBuildingsAndLocationsLV-0-0-BusPersPropLimit .gw-value-readonly-wrapper').text()
    expect(covValid).toContain("10,000")

 // step 9: from Buildings And Locations screen click on next
    const blankets = await apiContext.post('/pc/Policycenter.do', {
            form : {
                csrfToken : csrftoken2,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        });

    const blanketsText = await blankets.text();
    const $blanketsText = cheerio.load(blanketsText);
    const blanketsScreenValidation = $blanketsText('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
    expect(blanketsScreenValidation).toBe('Blankets');

        // step 10: from Blankets Screen click on next
        const modifiers = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                csrfToken : csrftoken2,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        });

    const modifiersText = await modifiers.text();
    const $modifiersText = cheerio.load(modifiersText);
    const modifiersScreenValidation = $modifiersText('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
    expect(modifiersScreenValidation).toBe('Modifiers');

    //from Modifiers screen click on next
    const riskAnalysis = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-0-CreditDebit' : Logindata.creditDebit,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-1-CreditDebit' : Logindata.creditDebit,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-2-CreditDebit' : Logindata.creditDebit,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-3-CreditDebit' : Logindata.creditDebit,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-4-CreditDebit' : Logindata.creditDebit,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-5-CreditDebit' : Logindata.creditDebit,
                csrfToken : csrftoken2,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        });

    const riskAnalysisText = await riskAnalysis.text();
    const $riskAnalysisText = cheerio.load(riskAnalysisText);
    const riskAnalysisScreenValidation  = $riskAnalysisText('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
    expect(riskAnalysisScreenValidation).toBe('Risk Analysis');

    // step 12: from Risk Analysis screen click on next
        const policyreview = await apiContext.post('/pc/Policycenter.do', {
            form : {
                'PolicyChangeWizard-Job_RiskAnalysisScreen-RiskAnalysisCV-RiskEvaluationPanelSet-UserViewFilter' : 'Me',
                csrfToken : csrftoken2,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        });

        const policyreviewText = await policyreview.text();
        const $policyreviewText = cheerio.load(policyreviewText);
        const policyreviewScreenValidation = $policyreviewText('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
        expect(policyreviewScreenValidation).toBe('Policy Review');

        // step 13: click on Rate
        const quote = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                csrfToken: csrftoken2,
                eventSource: 'PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-Rate_act'
            }
        });


        const quotetext = await quote.text();
        const $quotetext = cheerio.load(quotetext);
        const quoteScreenValidation = $quotetext('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
        expect(quoteScreenValidation).toBe('Quote');

        const totalCost = Number($quotetext('#PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-Quote_SummaryDV-TotalCost').attr('data-gw-value'));
        expect(totalCost).toBeGreaterThan(basePremium);

    // click on Finish Quote
        const finishQuote = await apiContext.post('/pc/Policycenter.do', {
            form : {
                csrfToken : csrftoken2,
                eventSource: 'PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-FinishQuote_act'
            }
        });

        // step 14: click on issue Policy
        const policyChangeBound = await apiContext.post('/pc/Policycenter.do', {
            form : {
                csrfToken : csrftoken2,
                eventSource: 'PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-JobWizardToolbarButtonSet-BindPolicyChange_act'
            }
        });

        const policyChangeBoundText = await policyChangeBound.text();
        const $policyChangeBound = cheerio.load(policyChangeBoundText);
        const policyChangeBoundScreenValidation = $policyChangeBound('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
        expect(policyChangeBoundScreenValidation).toBe('Policy Change Bound');

    // step 15: click on view your policy Policy#
        const policyChangeSummary = await apiContext.post('/pc/PolicyCenter.do', {
            form : {
                csrfToken : csrftoken2,
                eventSource: 'JobComplete-JobCompleteScreen-JobCompleteDV-ViewPolicy_act'
            }
        });

    const {cookies} = await apiContext.storageState()
    await page.context().addCookies(cookies)
    await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)

        const policyChangeSummaryText = await policyChangeSummary.text();
        const $policyChangeSummaryText = cheerio.load(policyChangeSummaryText);
        const policyChangeSummaryValidation = $policyChangeSummaryText('#gw-center-title-toolbar .gw-TitleBar--title').text().trim();
        expect(policyChangeSummaryValidation).toBe(`Policy Summary: ${Logindata.Exam_pol_num_4}`);








})
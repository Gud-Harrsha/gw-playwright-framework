import {test, request, expect} from '@playwright/test'
import dotenv from 'dotenv'
import * as cheerio from 'cheerio'
import Logindata from '../src/pages/utilities/Logindata.json'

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

    // Step 4 Validation: Should Land up in create Account Screen with first and last name Roop and Kumar
    const $personText = cheerio.load(await personResponse.text())
    const createAccValid = $personText("input[name='CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName']").attr('value')
    expect(createAccValid).toContain("Roop")

    // address Input set
    const fields = await apiContext.post('/pc/Policycenter.do', {
                form : {
                    '__autocomplete' :'{"textSoFar":"Lake ","caretPos":5,"widgetId":"CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City","additionalArgs":{}}',
                    csrfToken : csrftoken2
                }
            });

    // address Input set
    const fields1 = apiContext.post('/pc/Policycenter.do', {
                form : {
                    '__autocomplete' : '{"textSoFar":"Lake Mary","caretPos":9,"widgetId":"CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City","additionalArgs":{}}',
                    csrfToken : csrftoken2
                }
            });

    // enter all the mandatory details
    const details = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : Logindata.new_user_firstname,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' : Logindata.new_user_lastname,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : Logindata.country,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : Logindata.address_line_1,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : Logindata.city,
                    csrfToken: csrftoken2,
                    eventSource: '_refresh_'
                }
            });
    
    // Addressline1 Validation
    const $detailsText = cheerio.load(await details.text())
    const address1Validation = $detailsText('input[name="CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1"]').attr('value');
    expect(address1Validation).toBe(Logindata.address_line_1);

    // State florida is given

    const stateResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : Logindata.new_user_firstname,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' : Logindata.new_user_lastname,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : Logindata.country,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : Logindata.address_line_1,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : Logindata.city,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State': Logindata.State,
                    csrfToken: csrftoken2,
                    eventSource: '_refresh_'
        }
    })

    // State field validation
    const $stateText = cheerio.load(await stateResponse.text())
    
    // ZIP Code field is given
    const fields2 = apiContext.post('/pc/Policycenter.do', {
                form : {
                    '__autocomplete' : '{"textSoFar":"32746","caretPos":5,"widgetId":"CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode","additionalArgs":{}}',
                    csrfToken : csrftoken2
                }
            });
    // ZIP code field response
    const zipResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : Logindata.new_user_firstname,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' : Logindata.new_user_lastname,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : Logindata.country,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : Logindata.address_line_1,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : Logindata.city,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State': Logindata.State,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode': Logindata.Postal_Code,
                    csrfToken: csrftoken2,
                    eventSource: '_refresh_'
        }
    })

    // Search for Organization
     const orgResponse = await apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : Logindata.new_user_firstname,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' : Logindata.new_user_lastname,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : Logindata.country,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : Logindata.address_line_1,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : Logindata.city,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : Logindata.State,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : Logindata.Postal_Code,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType' : Logindata.AddressType,
                    csrfToken : csrftoken2,
                    eventSource: 'CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer-SelectOrganization_act'

                }
            });
    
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

    //Click on UPDATE BUTTON
    const update = await apiContext.post('/pc/Policycenter.do', {
                form : {
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : Logindata.new_user_firstname,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' : Logindata.new_user_lastname,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : Logindata.country,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : Logindata.address_line_1,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : Logindata.city,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : Logindata.State,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : Logindata.Postal_Code,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType' : Logindata.AddressType,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer' : Logindata.Org_name,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-ProducerCode' : Logindata.Procuder_Code,
                    csrfToken : csrftoken2,
                    eventSource: 'CreateAccount-CreateAccountScreen-ForceDupCheckUpdate_act'
                }
            })

    const {cookies} = await apiContext.storageState()
    await page.context().addCookies(cookies)
    await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)
      
    // Validation : Lands on Account Summary Screen
    const $updateText = cheerio.load(await update.text())
    const accSumValid = $updateText('#AccountFile_Summary-ttlBar .gw-TitleBar--title').text()
    expect(accSumValid).toContain("Account Summary")


})


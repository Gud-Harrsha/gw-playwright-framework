import {request, expect} from "@playwright/test"
import * as cheerio   from "cheerio"
import dotenv from 'dotenv'
dotenv.config()
const endpoint = 'pc/PolicyCenter.do'
import Exam from '../src/utilities/Exam.json'
import { test }  from 'src/Custom_Fixtures/myFixture'

test("verification of Quote Generation", async({context, page, myFixture}) => {
    
    //const baseURL = "https://dev.techieassociates.com/"
    
    //const apiContext = await request.newContext()


    // const response = await request.get('pc/PolicyCenter.do')
    

    // // Validating the login page
    // const responseText = await response.text()
    // const $responseText = cheerio.load(responseText)
    // const loginLabel = $responseText('title').text() 
    // expect(loginLabel).toContain('[DEV mode - 10.2.4.2029] Guidewire PolicyCenter')
    
    // // Extracting csrf token
    // const csrfToken = $responseText('#csrfToken').attr('value')
    // if(!csrfToken){
    //     throw new Error("csrfToken is not found")
    // }

    // // Log into PC
    // const loginResponse = await request.post('pc/PolicyCenter.do', {
    //     form : {
    //         'Login-LoginScreen-LoginDV-username': process.env.pc_username!,
    //         'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
    //         csrfToken,
    //         eventSource: 'Login-LoginScreen-LoginDV-submit_act'
    //     }
    // })

    const request = myFixture.apiContext
    const csrftoken2 = myFixture.csrfToken

    const {cookies} = await request.storageState()
    await context.addCookies(cookies)
    await page.goto(`${baseURL}/pc/PolicyCenter.do`)


    // // Validation
    // const loginResponseText = await loginResponse.text()
    // // Here loginResponseText is the feedback we receive from webserver, but we don't visualize it in UI
    // const $loginResponseText = cheerio.load(loginResponseText)
    // const mySummary = $loginResponseText('#Underwriter_MySummary-ttlBar .gw-TitleBar--title').text()
    // expect(mySummary).toBe('My Summary')

    // // Extracting new csrftoken 
    // const csrftoken2 = $loginResponseText('#csrfToken').attr('value')

    // Provide Account Number and navigate to Account Summary Screen
    const accResponse = await request.post(endpoint, {
        form : {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': Exam.accountNumber,
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter': 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter': 'NamedFilter/Open with activity for me',
            csrfToken: csrftoken2!,
            eventSource: 'TabBar-AccountTab-AccountTab_AccountNumberSearchItem_Button_act'
        }
    }) 

    // Extracting the html content from the body of the API Response using text method in the form of a string
    const accResponseText = await accResponse.text()
    const $accResponseText = cheerio.load(accResponseText)
    const accSummary = $accResponseText('#AccountFile_Summary-ttlBar .gw-TitleBar--title').text()
    expect(accSummary).toContain('Account Summary')

    // In Account Summary Screen, Click on Actions and then on New Submission
    const newSubResponse = await request.post(endpoint, {
        form : {
            'AccountFile_Summary-AccountSummaryDashboard-CurrentPoliciesTileLV-CurrentPolicyTermsListViewTile-CurrentPolicyTermsListViewTile_LV-displayPolicyPeriodByStatus': 'PolicyFilters.InForceOrScheduledStatusFilter/In Force/Scheduled',
            csrfToken: csrftoken2!,
            eventSource: 'AccountFile-AccountFileMenuActions-AccountFileMenuActions_Create-AccountFileMenuActions_NewSubmission_act'
        }
    })

    const $newSubResponseText = cheerio.load(await newSubResponse.text())
    const newSub = $newSubResponseText('#NewSubmission-NewSubmissionScreen-ttlBar .gw-TitleBar--title').text()
    expect(newSub).toBe('New Submissions')

    // Extracting the value of the producer code
    const producerCode = $newSubResponseText("select[name='NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode'] option:selected").attr('value')
    const singlePolicy = $newSubResponseText("[aria-label='Single']").text()
    const quoteType = $newSubResponseText("select[name='NewSubmission-NewSubmissionScreen-ProductSettingsDV-QuoteType'] option:selected").attr('value')
    const state = $newSubResponseText("select[name='NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultBaseState'] option:selected").attr('value')
    const effectiveDate = $newSubResponseText("input[name='NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate']").attr('value')


    // In New Submissions screen, just select Homeowners LOB
    const hoResponse = await request.post(endpoint, {
        form : {
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer': Exam.Organization,
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode': producerCode!,
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-CreateSingle': singlePolicy!,
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-QuoteType': quoteType!,
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultBaseState': state!,
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate_date': effectiveDate!,
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate': effectiveDate!,
            csrfToken: csrftoken2!,
            eventSource: 'NewSubmission-NewSubmissionScreen-ProductOffersDV-ProductSelectionLV-4-addSubmission_act'
        }
    })

    const $hoResponseText = cheerio.load(await hoResponse.text())
    const qualification = $hoResponseText('#SubmissionWizard-SubmissionWizard_PreQualificationScreen-ttlBar .gw-TitleBar--title').text()
    expect(qualification).toBe("Qualification")

    // Extracting the required values
    const policyTypeValues = $hoResponseText("select[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType'] option")
    let policyType
    for(let el of policyTypeValues){
        if($hoResponseText(el).text() === Exam.policyType)
            policyType = $hoResponseText(el).attr('value')
    }

    const doYouHaveADog = $hoResponseText("input[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput']:checked").attr('value')
    console.log("doYouHaveADog:", doYouHaveADog)
    const vacantProperty = $hoResponseText("input[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput']:checked").attr('value')
    console.log("vacantProperty", vacantProperty)
    const swimmingPool = $hoResponseText("input[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput']:checked").attr('value')
    console.log("swimmingPool", swimmingPool)
    const dwellingOccupancyValues = $hoResponseText("select[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput'] option")
    let dwellingOccupancy
    for(let el of dwellingOccupancyValues){
        if($hoResponseText(el).text() === Exam.dwellingOccupier)
            dwellingOccupancy = $hoResponseText(el).attr('value')
    } 
    console.log("dwellingOccupancy:", dwellingOccupancy)

    // Provide PolicyType as Dwelling in Qualification Screen
    const policyTypeResponse = await request.post(endpoint, {
        form : {
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType': policyType!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput': doYouHaveADog!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput': vacantProperty!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput': swimmingPool!,
            csrfToken: csrftoken2!,
            eventSource: '_refresh_'
        }
    })

    const $policyTypeResponseText = cheerio.load(await policyTypeResponse.text())
    const dwelling = $policyTypeResponseText("select[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType'] option:selected").text()
    expect(dwelling).toBe("Dwelling")

    // Extracting the required values
    const coverageFormValues = $policyTypeResponseText("select[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm'] option")
    let coverageForm
    for(let el of coverageFormValues){
        if($policyTypeResponseText(el).text() === Exam.coverageForm)
            coverageForm = $policyTypeResponseText(el).attr('value')
    }

    // Provide Coverage Form as HO3
    const coverageFormResponse = await request.post(endpoint, {
        form : {
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType': policyType!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm': coverageForm!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput': doYouHaveADog!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput': vacantProperty!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput': swimmingPool!,
            csrfToken: csrftoken2!,
            eventSource: '_refresh_'
        }
    })

    const $coverageFormResponseText = cheerio.load(await coverageFormResponse.text())
    const coverageFormType = $coverageFormResponseText("select[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm'] option:selected").text()
    expect(coverageFormType).toBe("HO3")

    // Answering prequalification question who occupies this dwelling
    const occupancyResponse = await request.post(endpoint, {
        form : {
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType': policyType!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm': coverageForm!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput': doYouHaveADog!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput': vacantProperty!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput': dwellingOccupancy!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput': swimmingPool!,
            csrfToken: csrftoken2!,
            eventSource: '_refresh_'
        }
    })

    const $occupancyResponseText = cheerio.load(await occupancyResponse.text())
    const fullTimeOccupancy = $occupancyResponseText('#SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-questionText .gw-value-readonly-wrapper').text().trim()
    expect(fullTimeOccupancy).toBe('Do you occupy this dwelling full time?')

    // Extracting the required value
    const fullTime = $occupancyResponseText("input[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput']").attr('value')
    console.log("fullTime:", fullTime)

    // Answering pre-qualification question
    const questionResponse = await request.post(endpoint, {
        form : {
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType': policyType!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm': coverageForm!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput': doYouHaveADog!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput': vacantProperty!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput': dwellingOccupancy!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput': fullTime!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-4-QuestionModalInput-BooleanRadioInput': swimmingPool!,
            csrfToken: csrftoken2!,
            eventSource: '_refresh_'
        }
    })

    const $questionResponseText = cheerio.load(await questionResponse.text())
    const fullTimeDwellingOccupancy = $questionResponseText("input[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput']:checked").attr('value')
    expect(fullTimeDwellingOccupancy).toBe("true") // My DOUBT
    // My DOUBT
    // My DOUBT
    // My DOUBT

    // Click Next
    const nextResponse = await request.post(endpoint, {
        form : {
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType': policyType!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm': coverageForm!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput': doYouHaveADog!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput': vacantProperty!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput': dwellingOccupancy!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput': fullTime!,
            'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-4-QuestionModalInput-BooleanRadioInput': swimmingPool!,
            csrfToken: csrftoken2!,
            eventSource: 'SubmissionWizard-Next_act'
        }
    })

    const $nextResponseText = cheerio.load(await nextResponse.text())
    const policyInfo = $nextResponseText('#SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-ttlBar .gw-TitleBar--title').text()
    expect(policyInfo).toBe("Policy Info")

    // Extracting values
    const producer = $nextResponseText("select[name='SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-Producer']").attr('value')
    const uwCompany = $nextResponseText("select[name='SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-UWCompanyInputSet-UWCompany'] option:selected").attr('value')

    // Click next in Policy Info screen
    const dwellingResponse = await request.post(endpoint, {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-TermType': 'Annual',
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate_date': effectiveDate!,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate_date': effectiveDate!,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate': effectiveDate!,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-Producer': producer!,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-ProducerCode': producerCode!,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-UWCompanyInputSet-UWCompany': uwCompany!,
            csrfToken: csrftoken2!,
            eventSource: 'SubmissionWizard-Next_act'
        }
    })

    const $dwellingResponseText = cheerio.load(await dwellingResponse.text())
    const dwellingTitle = $dwellingResponseText('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-ttlBar .gw-TitleBar--title').text()
    expect(dwellingTitle).toBe('Dwelling')

    // extracting the values
    const location = $dwellingResponseText("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-Location'] option:selected").attr('value')
    const fireProtectionClassValues = $dwellingResponseText("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingProtectionInputSet-ProtectionClass'] option")
    let fireProtectionClassValue
    for(let el of fireProtectionClassValues){
        if($dwellingResponseText(el).text() === Exam.fireProtectionClass)
            fireProtectionClassValue = $dwellingResponseText(el).attr('value')
    }

    // Provide the value of Fire Protecton Class as superior and click next to dwelling construction screen
    const dwellingConstructionResponse = await request.post(endpoint, {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-Location': location!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-TerritoryCodeInputSet-0-TerritoryCode': 30,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingProtectionInputSet-ProtectionClass': fireProtectionClassValue!,
            csrfToken: csrftoken2!,
            eventSource: 'SubmissionWizard-Next_act'
        }
    })

    const $dwellingConstructionResponseText = cheerio.load(await dwellingConstructionResponse.text())
    const constructionTitle = $dwellingConstructionResponseText('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingConstructionScreen-ttlBar .gw-TitleBar--title').text()
    expect(constructionTitle).toBe("Dwelling Construction")

    // Click next to navigate to coverages screen
    const coveragesResponse = await request.post(endpoint, {
        form : {
            csrfToken: csrftoken2!,
            eventSource: 'SubmissionWizard-Next_act'
        }
    })

    const $coveragesResponseText = cheerio.load(await coveragesResponse.text())
    const editPolicy = $coveragesResponseText('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-JobWizardToolbarButtonSet-EditPolicy').attr('aria-disabled')
    const coveragesTitle = $coveragesResponseText('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-ttlBar .gw-TitleBar--title').text()
    expect(coveragesTitle).toBe("Coverages")
    expect(editPolicy).toBeFalsy()

    // In Coverages screen, change the coverage-A limit to 100,000
    const covAResponse = await request.post(endpoint, {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit': '100,000',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod': 'Replacement cost',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit': '10%',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit': '50%',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits': '10% of Coverage C',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence': '10% of Coverage C',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit': '35%',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': '$500',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': '$100,000',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': '$1,000',
            csrfToken: csrftoken2!,
            eventSource: '_refresh_'
        }
    })

    const $covAResponseText = cheerio.load(await covAResponse.text())
    const covAupdated = $covAResponseText("input[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit']").attr('value')
    expect(covAupdated).toBe(Exam.CovALimit)

    // Provide Cov A Coinsurance and Cov C Valuation Method
    const valuationMethodResponse = await request.post(endpoint, {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit': '100,000',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod': 'Replacement cost',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance': '80%',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit': '10%',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit': '50%',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod': 'Replacement Cost',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits': '10% of Coverage C',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence': '10% of Coverage C',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit': '35%',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': '$500',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': '$100,000',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': '$1,000',
            csrfToken: csrftoken2!,
            eventSource: '_refresh_'
        }
    })

    const $valuationMethodResponseText = cheerio.load(await valuationMethodResponse.text())
    const method = $valuationMethodResponseText("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod'] option:selected").text()
    expect(method).toBe("Replacement Cost")
    
    // Provide Loss of Rental Income and Prohibited Use value for Coverage D
    const prohibitedUseResponse = await request.post(endpoint, {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit': '100,000',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod': 'Replacement cost',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance': '80%',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit': '10%',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit': '50%',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod': 'Replacement Cost',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits': '10% of Coverage C',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence': '10% of Coverage C',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit': '35%',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse': '45 Days',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': '$500',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': '$100,000',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': '$1,000',
            csrfToken: csrftoken2!,
            eventSource: '_refresh_'
        }
    })

    const $prohibitedUseResponseText = cheerio.load(await prohibitedUseResponse.text())
    const prohibiteduseValue = $prohibitedUseResponseText("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse'] option:selected").attr('value')
    expect(prohibiteduseValue).toBe("45 Days")

    // Click on Quote Button
    const quoteResponse = await request.post(endpoint, {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit': '100,000',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod': 'Replacement cost',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance': '80%',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit': '10%',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit': '50%',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod': 'Replacement Cost',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits': '10% of Coverage C',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence': '10% of Coverage C',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit': '35%',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse': '45 Days',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': '$500',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': '$100,000',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput': '$1,000',
            csrfToken: csrftoken2!,
            eventSource: 'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-Quote_act'
        }
    })

    const $quoteResponseText = cheerio.load(await quoteResponse.text())

    // Quote Button Validation

    const quoteButton = page.getByRole('button', { name: 'Quote' });

    await expect(quoteButton).toBeEnabled();

    const quoteScreenObject = {
        quoteTitle: $quoteResponseText('#SubmissionWizard-SubmissionWizard_QuoteScreen-ttlBar .gw-TitleBar--title').text(),
        quotedStatus: $quoteResponseText("#SubmissionWizard-JobWizardInfoBar-JobLabel .gw-label").text(),
        totalCost : Number($quoteResponseText("#SubmissionWizard-SubmissionWizard_QuoteScreen-Quote_SummaryDV-TotalCost .gw-value-readonly-wrapper").text().replace(/[$(),]/g, ""))
    }

    expect(quoteScreenObject).toMatchObject(
        {
            quoteTitle: "Quote",
            quotedStatus: 'Submission (Quoted)',
            //totalCost: expect.any(Number)
        }
    )
   // const quoteTitle = $quoteResponseText('#SubmissionWizard-SubmissionWizard_QuoteScreen-ttlBar .gw-TitleBar--title').text()
    
    //const quotedStatus = $quoteResponseText("#SubmissionWizard-JobWizardInfoBar-JobLabel .gw-label").text()
    
    //const totalCost = Number($quoteResponseText("#SubmissionWizard-SubmissionWizard_QuoteScreen-Quote_SummaryDV-TotalCost .gw-value-readonly-wrapper").text().replace(/[$(),]/g, ""))
    
    // expect(quoteTitle).toBe("Quote")
    // expect(quotedStatus).toBe("Submission (Quoted)")
    expect(quoteScreenObject.totalCost).toBeGreaterThan(0)
})

test('TC020_Create Account', async({page, myFixture}) =>{
    // let baseURL = "https://dev.techieassociates.com";
 
    // // fresh API request Context
    // const apiContext = await request.newContext({baseURL});
 
    // // launch Login Page
    // const launchresponse = await apiContext.get('/pc/PolicyCenter.do');
    // //console.log("Status of the Response", launchresponse.body())
 
    // const launchresponseText = await launchresponse.text();
    // const $responseText= cheerio.load(launchresponseText);
    // const csrfToken = $responseText('#csrfToken').attr('value');
    // if(!csrfToken)
    // {
    //     throw new Error("csrfToken not found");
    // }
    // console.log(csrfToken);
 
    // // step 1: Login to PolicyCenter Application with valid credentials with valid privileges
    // const loginResponse = await apiContext.post('/pc/PolicyCenter.do', {
    //     form: {
    //         'Login-LoginScreen-LoginDV-username': process.env.PC_USERNAME!,
    //            'Login-LoginScreen-LoginDV-password': process.env.PC_PASSWORD!,
    //            csrfToken,
    //            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
    //     }
    // });

    // console.log("Status of the Login Response", loginResponse.status())

    const apiContext = myFixture.apiContext
    const csrfToken1 = myFixture.csrfToken
     const { cookies } = await apiContext.storageState();
    await page.context().addCookies(cookies);
    await page.goto('https://dev.techieassociates.com/pc/PolicyCenter.do');
 
    // const loginResponseText = await loginResponse.text();

    // // Inspecting the response body for messages like ‘Invalid CSRF token’, ‘CSRF token mismatch’, or session expired errors.

    // if(loginResponseText.includes("Invalid CSRF token") || loginResponseText.includes("CSRF token mismatch") || loginResponseText.includes('session expired errors') )
    //     console.log("This is an invalid CSRF Token")
    // else
    //     console.log("No CSRF error found")


    // const $loginText = cheerio.load(loginResponseText);
    // const csrfToken1 = $loginText('#csrfToken').attr('value');
    // if(!csrfToken1)
    // {
    //     throw new Error("csrfToken1 not found");
    // }
    // console.log(csrfToken1);
 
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
 
    // step 3: "Enter the required information and Click on 'Search' button
    const searchAccount = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
            QuickJump : '',
            'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalContactNameInputSet-Name' : '',
            'NewAccount-NewAccountScreen-NewAccountSearchDV-CompanyNameExact' : 'true',
            'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName' : 'Automation',
            'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-LastName' : 'test',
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
 
    // step 4: Select ‘Company’ from the drop down
    const createAccount = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
            QuickJump : '',
            'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalContactNameInputSet-Name' : '',
            'NewAccount-NewAccountScreen-NewAccountSearchDV-CompanyNameExact' : 'true',
            'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName' : 'Automation',
            'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-LastName' : 'test',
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
            'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalContactNameInputSet-Name' : 'Techie',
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
            'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalContactNameInputSet-Name' : 'Techie',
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
            'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalContactNameInputSet-Name' : 'Techie',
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
    expect(accountSummaryTitle).toBe('Account Summary: Techie');

    // Handling dynamic titles using a list of titles
    const acceptableTitles = ["Account Summary", "Account Summary: Techie"];
    expect(acceptableTitles.some(title => accountSummaryTitle.includes(title))).toBeTruthy()

    // Array.some() is a method in JavaScript/TypeScript that checks whether at least one element in the array 
    // passes a test (provided by a function).
    // It returns true if any element satisfies the condition.
    // It returns false if none of the elements satisfy the condition.
    // It stops checking as soon as it finds the first matching element
    // .includes() → Checks for exact value existence (simpler, but less flexible)
 
})



// Log in to PolicyCenter.
// 2. Search for an existing account using an account number.
// 3. Create a new submission for that account.
// 4. Select the submission.
// 5. Enter the required policy information.
// 6. Click the Quote button.
// 7. Verify that the quote is generated successfully.
// 8. Validate that the submission status is "Quoted".


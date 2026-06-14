import {test, request, expect} from '@playwright/test'
import dotenv from 'dotenv'
import * as cheerio from 'cheerio'
import Logindata from '../src/pages/utilities/Logindata.json'

test("Submission transaction verification", async({page}) => {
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
    console.log('csrftoken2: ', csrftoken2)
        
    // DesktopPage validation using My Summary label
        
    const desktopPageValidation = $loginResponseText('#Underwriter_MySummary-ttlBar .gw-TitleBar--title').text()
    expect(desktopPageValidation).toContain('My Summary')
        
    // Step 2: Click on Actions and then on New Submission

    const actionsResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter': 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter': 'NamedFilter/Open with activity for me',
            csrfToken: csrftoken2!,
            eventSource: 'Desktop-DesktopMenuActions-DesktopMenuActions_Create-DesktopMenuActions_NewSubmission_act'
        }
    })
    

    // Step 2 validation
    const $actionsResponseText = cheerio.load(await actionsResponse.text())
    const actionsValidation = $actionsResponseText('#NewSubmission-NewSubmissionScreen-ttlBar .gw-TitleBar--title').text()
    expect(actionsValidation).toContain('New Submissions')

    // Step 3: Enter Account Number

    const accnoResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-Account': Logindata.acc_num_1,
            csrfToken: csrftoken2!,
            eventSource: '_refresh_',
            pocTrigger: 'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-Account'
        }
    })

    // Step 3 Validation (Account name will appear)

    const $accnoResponseText = cheerio.load(await accnoResponse.text())
    const accNameValidation = $accnoResponseText('#NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-AccountName .gw-ActionValueWidget').text()
    expect(accNameValidation).toContain('Harrsha Guduru')

    // step 4 : Click on Organization's search bar

    const orgSearchResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-Account': Logindata.acc_num_1,
            csrfToken: csrftoken2!,
            eventSource: 'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer-SelectOrganization_act'
        }
    })

    // Step 4 Validation: Accessing Organizations screen

    const $orgSearchResponseText = cheerio.load(await orgSearchResponse.text())
    const orgValidation = $orgSearchResponseText('#OrganizationSearchPopup-OrganizationSearchPopupScreen-ttlBar .gw-TitleBar--title').text()
    expect(orgValidation).toContain("Organizations")

    // step 4 : Search for Organization Name
    const searchResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name': 'Enigm',
            csrfToken: csrftoken2!,
            eventSource: 'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-SearchAndResetInputSet-SearchLinksInputSet-Search_act'
        }
    })

    // step 4 Validation: Search Results should appear

    const $searchResponseText = cheerio.load(await searchResponse.text())
    const searchResultsValidation = $searchResponseText('#OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchResultsLV-0-Name .gw-value-readonly-wrapper').text()
    expect(searchResultsValidation).toContain("Enigma Fire & Casualty")

    // Step 5 : Click on Select button to choose Enigma Fire and Casualty

    const selectResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name': 'Enigm',
            csrfToken: csrftoken2!,
            eventSource: 'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchResultsLV-0-_Select_act'
        }
    })


    // Step 5 Validation: Organization field will be filled
    const $selectResponseText = cheerio.load(await selectResponse.text())
    const selectValidation = $selectResponseText('input[name="NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer"]').val();
    expect(selectValidation).toContain("Enigma Fire & Casualty")

    // Step 6: Giving value to Producer code
    const proCodeResponse = await apiContext.post('pc/PolicyCenter.do', {
        form : {
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-Account': Logindata.acc_num_1,
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer': 'Enigma Fire & Casualty',
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode': 'ProducerCode:4',
            csrfToken: csrftoken2!,
            eventSource: '_refresh_',
            pocTrigger: 'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode'
        }
    })

    // Step 6 Validation: Look for ProducerCode:4
    const $proCodeResponseText = cheerio.load(await proCodeResponse.text())
    const proCodeValidation = $proCodeResponseText('select[name=NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode] option[selected]').text()
    expect(proCodeValidation).toBe("INT-4 Internal Producer Code - 4")

    // Step 7: Homeowners Line of Business is selected
    const selectLob = await apiContext.post('pc/PoicyCenter.do', {
        form : {
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-Account': Logindata.acc_num_1,
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer': 'Enigma Fire & Casualty',
            'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode': 'ProducerCode:4',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-CreateSingle': 'True',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-QuoteType': 'Full',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultBaseState': 'FL',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate_date': '05/29/2026',
            'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate': '05/29/2026',
            csrfToken: csrftoken2!,
            eventSource: 'NewSubmission-NewSubmissionScreen-ProductOffersDV-ProductSelectionLV-4-addSubmission_act'
        }
    })

    // step 7 Validation: Qualification screen will appear

    const $selectLobText = cheerio.load(await selectLob.text())
    const qualiValidation = $selectLobText("[aria-label='Close Options']").text()
    expect(qualiValidation).toContain("Close Options")

    // Step 8: Select Policy Type as Dwelling in Qualififcation Screen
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

    // Step 12 : Click on Next Button
    const nextResponse = await apiContext.post('/pc/PolicyCenter.do', {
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

    // step 12 Validation : Land in Policy Info. screen
    const $nextResponseText = cheerio.load(await nextResponse.text())
    const nextValidation = $nextResponseText("[aria-label='Quote']").text()
    expect(nextValidation).toContain("Quote")

    //Step 13: Next to Dwelling screen
    const nextDResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-DateQuoteNeeded_date': '05/29/2026',
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-DateQuoteNeeded': '05/29/2026',
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-TermType': 'Annual',
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate_date': '05/29/2026',
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate': '05/29/2026',
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate_date': '05/29/2026',
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate': '05/29/2026',
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-Producer': 'Enigma Fire & Casualty',
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-ProducerCode': 'ProducerCode:4',
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-UWCompanyInputSet-UWCompany': 'UWCompany:1',
            csrfToken: csrftoken2!,
            eventSource: 'SubmissionWizard-Next_act'
        }
    })

    // Step 13 Validation : Land in Dwelling screen
    const $nextDResponseText = cheerio.load(await nextDResponse.text())
    const nextDValidation = $nextDResponseText('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-ttlBar .gw-TitleBar--title').text()
    const ab = $nextDResponseText("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-Location'] option[selected]").attr('value')
    console.log(ab)
    expect(ab).toBeDefined()
    expect(nextDValidation).toBe("Dwelling")

    //Step 14: Fill the fields in Dwelling screen and click Next
    // const a = await page.locator("select[name*='PolicyLocation:1629'] option:selected").inputValue()
    
    const nextDCResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form : {
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-Location': ab!,
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-TerritoryCodeInputSet-0-TerritoryCode': '30',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingOccupancyInputSet-DwellingUsageType': 'primary',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingOccupancyInputSet-DwellingOccupancyType': 'owner',
            'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingProtectionInputSet-ProtectionClass': '1',
            csrfToken: csrftoken2!,
            eventSource: 'SubmissionWizard-Next_act' 
        }
    })

    //Step 14 Validation : land in Dwelling Construction Screen
    console.log(await nextDCResponse.text());
    const $nextDCResponseText = cheerio.load(await nextDCResponse.text())
    console.log("nextDCResponseText: ", $nextDCResponseText)
    const nextDCValidation = $nextDCResponseText('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingConstructionScreen-ttlBar .gw-TitleBar--title').text()
    console.log("nextDCValidation: ",nextDCValidation)
    expect(nextDCValidation).toContain('Dwelling Construction');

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

 })

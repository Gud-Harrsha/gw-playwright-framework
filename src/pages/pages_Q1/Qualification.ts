import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'
import Logindata from 'src/utilities/Logindata.json'

export class Qualification extends BaseClass {

    // Declaring required variables
    private policyType!: string
    private coverageForm!: string

    // Action 1: Providing a value to the field Policy Type in Qualification screen
    private async policyTypeFieldInputAction(): Promise<APIResponse> {
        const policyTypeResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType': this.policyType,
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput': 'false',
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput': 'false',
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput': 'false',
                csrfToken: this.csrftoken2,
                eventSource: '_refresh_',
                pocTrigger: 'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType'
            }
        })
        return policyTypeResponse
    }
    
    //Validation 1 : The value "Dwelling" should populate for Policy type field
    private async policyTypeFieldInputValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $policyTypeResponseText = cheerio.load(await response.text())
        const policyTypeValidation = $policyTypeResponseText('select[name=SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType] option[selected]').text()
        expect(policyTypeValidation).toContain("Dwelling")
        return $policyTypeResponseText
    }

    // Combined:
    async policyTypeFieldInputCombined($: cheerio.CheerioAPI): Promise<cheerio.CheerioAPI> {

        // Extracting the values of fields
        const policyTypeValues = $("select[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType'] option")
        for(let val of policyTypeValues){
            if($(val).text() === Logindata.Policy_Type)
            {
                this.policyType = $(val).attr('value')!
            }
        }

       const $policyTypeResponseText = await this.policyTypeFieldInputValidation(await this.policyTypeFieldInputAction())  
       return $policyTypeResponseText   
    }

    // Action 2: Providing a value to the field Coverage Form in Qualification screen
    private async coverageFormFieldInputAction(): Promise<APIResponse> {
        const coverageFormResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType': this.policyType,
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm': this.coverageForm,
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput': 'false',
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput': 'false',
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput': 'false',
                csrfToken: this.csrftoken2!,
                eventSource: '_refresh_',
                pocTrigger: 'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm'             
            }
        })
        return coverageFormResponse
    }

    // Validation 2: The value "HO3" should populate for Policy type field
    private async coverageFormFieldInputValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $coverageFormText = cheerio.load(await response.text())
        const coverageFormValidation = $coverageFormText("select[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm'] option:selected").attr('value')
        console.log("coverageFormValidation: ", coverageFormValidation)
        console.log("Logindata.Coverage_Form: ", Logindata.Coverage_Form)
        expect(coverageFormValidation).toContain('ho3')
        return $coverageFormText
    }

    // Combined 2: 
    async coverageFormFieldInputCombined($: cheerio.CheerioAPI): Promise<cheerio.CheerioAPI> {
        
        const coverageFormValues = $("select[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm'] option")
        for(let val of coverageFormValues){
            if($(val).text() === Logindata.Coverage_Form)
            {
                this.coverageForm = $(val).attr('value')!
            }
        }

        const $coverageFormText = await this.coverageFormFieldInputValidation(await this.coverageFormFieldInputAction())
        return $coverageFormText 
    }

    // Action 3: Select the value 'Myself' to the Pre-qualification question who occupies this dwelling 
    private async preQualificationQuestionInputAction(): Promise<APIResponse> {
        const questionresponse = await this.apiContext.post(this.endpoint, {
                form : {
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType': this.policyType,
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm': this.coverageForm,
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput': 'false',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput': 'false',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput': 'Myself',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput': 'false',
                    csrfToken: this.csrftoken2,
                    eventSource: '_refresh_',
                    pocTrigger: 'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput'
                }
            })
        return questionresponse
    }

    // Validation 3: Do you occupy this dwelling full time? question should appear
    private async preQualificationQuestionInputValidation(response: APIResponse) {
        const $questionText = cheerio.load(await response.text())
        const extractQuestion = $questionText('#SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-questionText .gw-value-readonly-wrapper').text()
        expect(extractQuestion).toContain("Do you occupy this dwelling full time?")
    }

    // Combined 3:
    async preQualificationQuestionInputCombined() {
        await this.preQualificationQuestionInputValidation(await this.preQualificationQuestionInputAction())
    }

    // Action 4: Select the value "Yes" for the pre-qualification question (Do you occupy this dwelling full time?)
    private async dwellingOccupancyInputAction(): Promise<APIResponse> {
        const dwellingOccupancyResponse = await this.apiContext.post(this.endpoint, {
            form : {
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType': this.policyType,
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm': this.coverageForm,
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput': 'false',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput': 'false',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput': 'Myself',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput': 'true',
                    'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-4-QuestionModalInput-BooleanRadioInput': 'false',
                    csrfToken: this.csrftoken2,
                    eventSource: '_refresh_',
                    pocTrigger: 'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput'
            }
        })
        return dwellingOccupancyResponse
    }

    // Validation 4: Yes should get selected
    private async dwellingOccupancyInputValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $dwellingOccupancyText = cheerio.load(await response.text())
        const extractDwellingOccupancyValue = $dwellingOccupancyText("input[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput']").attr('value')
        console.log("extractDwellingOccupancyValue: ", extractDwellingOccupancyValue)
        const extractDwellingOccupancy = extractDwellingOccupancyValue === 'true'
        // this.boilerOnPremises = $newBuilding("input[name='CPBuildingPopup-DetailsDV-HeatingBoilerOnPremises'][checked]").text() === 'Yes'? true : false
       expect(extractDwellingOccupancy).toBe(true)
       return $dwellingOccupancyText
    }

    // combined 4:
    async dwellingOccupancyInputCombined(): Promise<cheerio.CheerioAPI> {
        const $dwellingOccupancyText = await this.dwellingOccupancyInputValidation(await this.dwellingOccupancyInputAction())
        return $dwellingOccupancyText
    }

    // Action 5: Click on Next button Action
    private async clickOnNextButtonAction(): Promise<APIResponse> {
        const nextResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType': this.policyType,
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm': this.coverageForm,
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput': 'false',
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput': 'false',
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput': 'Myself',
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput': 'true',
                'SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-4-QuestionModalInput-BooleanRadioInput': 'false',
                csrfToken: this.csrftoken2!,
                eventSource: 'SubmissionWizard-Next_act'
            }
        })
        return nextResponse
    }

    // Validation 5: Must navigate to Policy Info screen
    private async clickOnNextButtonvalidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $nextText = cheerio.load(await response.text())
        const extractPolicyInfoScreenTitle = $nextText('#SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-ttlBar .gw-TitleBar--title').text()
        expect(extractPolicyInfoScreenTitle).toContain("Policy Info")
        return $nextText
    } 

    // Combined 5: 
    async clickOnNextButtonCombined(): Promise<cheerio.CheerioAPI> {
        const $nextText = await this.clickOnNextButtonvalidation(await this.clickOnNextButtonAction())
        return $nextText
    }

    // Proividing inputs to both the fields
    async policyTypeAndCoverageFormFieldsInputs($: cheerio.CheerioAPI): Promise<cheerio.CheerioAPI> {
        const $policyTypeResponseText = await this.policyTypeFieldInputCombined($)
        await this.coverageFormFieldInputCombined($policyTypeResponseText)
        await this.preQualificationQuestionInputCombined()
        await this.dwellingOccupancyInputCombined()
        const $new = await this.clickOnNextButtonCombined()
        return $new
    }
}
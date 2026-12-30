import * as cheerio from 'cheerio'
import { APIRequestContext, APIResponse, expect } from '@playwright/test'
import { getFormKey } from 'tests/getFormKey'
import Logindata from 'src/utilities/Logindata.json'
import { relativePath } from 'tests/ID-Extraction.test'

export class Qualification {

    private policyTypeKey!: string
    private policyTypeValue!: string
    private questionOneKey!: string
    private questionOneValue!: string
    private questionTwoKey!: string
    private questionTwoValue!: string
    private questionFiveKey!: string
    private questionFiveValue!: string
    private coverageFormKey!: string
    private coverageFormValue!: string
    private questionThreeKey!: string
    private questionThreeValue!: string
    private questionFourkey!: string
    private questionFourValue!: string

    // Action - Select the value "Dwelling" for the field "PolicyType"
    private async policyTypeSelected($:cheerio.CheerioAPI, context: APIRequestContext, token: string): Promise<APIResponse> {

        // Extracting required keys and values
        this.questionThreeKey = getFormKey('Who occupies this dwelling?', $)
        const questionThreeValues = $("select[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-2-QuestionModalInput-ChoiceSelectInput'] option")!
        for(let el of questionThreeValues){
            if($(el).text().trim() === Logindata.DwellingResident)
                this.questionThreeValue = $(el).attr('value')!
        }
        this.coverageFormKey = getFormKey('Coverage Form', $)
        this.policyTypeKey = getFormKey('Policy Type', $)
        expect(this.policyTypeKey).toBe('SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType')
        const policyTypeValues = $("select[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType'] option")
        console.log("The length of PolicyTypeValues is: ", policyTypeValues.length)
        for(let el of policyTypeValues){
            if($(el).text().trim() === Logindata.Policy_Type)
                this.policyTypeValue = $(el).attr('value')!
        }
        expect(this.policyTypeValue).toBe("hopdwelling")
        this.questionOneKey = getFormKey('Do you have a dog?', $)
        expect(this.questionOneKey).toBe('SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput')
        this.questionOneValue = $("input[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-0-QuestionModalInput-BooleanRadioInput']").eq(1).attr('value')!
        expect(this.questionOneValue).toBe('false')
        this.questionTwoKey = getFormKey('Is this property vacant?', $)
        expect(this.questionTwoKey).toBe('SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput')
        this.questionTwoValue = $("input[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-1-QuestionModalInput-BooleanRadioInput']").eq(1).attr('value')!
        expect(this.questionTwoValue).toBe('false')
        this.questionFiveKey = getFormKey('Do you have a swimming pool?', $)
        expect(this.questionFiveKey).toBe('SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput')
        this.questionFiveValue = $("input[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput']").eq(1).attr('value')!
        expect(this.questionFiveValue).toBe('false')
        
        const policyTypeResponse = await context.post(relativePath, {
            form : {
                [this.policyTypeKey]: this.policyTypeValue,
                [this.questionOneKey]: this.questionOneValue,
                [this.questionTwoKey]: this.questionTwoValue,
                [this.questionFiveKey]: this.questionFiveValue,
                csrfToken: token,
                eventSource: '_refresh_'
            }
        })
        return policyTypeResponse
    }

    // Validation - The value 'Dwelling' should appear
    private async policyTypeValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $policyTypeResponseText = cheerio.load(await response.text())
        const dwelling = $policyTypeResponseText("select[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoveragePartType'] option[selected]").text().trim()
        expect(dwelling).toBe('Dwelling')
        return $policyTypeResponseText
    }

    // Combined 
    async policyTypeCombined($:cheerio.CheerioAPI, context: APIRequestContext, token: string): Promise<cheerio.CheerioAPI> {
        return await this.policyTypeValidation(await this.policyTypeSelected($, context, token))
    }

    // Action - Select the value "HO3" for the field CoverageForm
    private async coverageFormSelected($:cheerio.CheerioAPI, context: APIRequestContext, token: string): Promise<APIResponse> {

        //Extracting the required keys and fields

        const coverageFormValues = $("select[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm'] option")
        console.log("The length of CoverageFormValues is: ", coverageFormValues.length)
        for(let el of coverageFormValues){
            if($(el).text().trim() === Logindata.Coverage_Form)
                this.coverageFormValue = $(el).attr('value')!
        }
        console.log("this.coverageFormValue: ", this.coverageFormValue)
        const coverageFormResponse = await context.post(relativePath, {
            form : {
                [this.policyTypeKey]: this.policyTypeValue,
                [this.coverageFormKey]: this.coverageFormValue,
                [this.questionOneKey]: this.questionOneValue,
                [this.questionTwoKey]: this.questionTwoValue,
                [this.questionFiveKey]: this.questionFiveValue,
                csrfToken: token,
                eventSource: '_refresh_'
            }
        })
        return coverageFormResponse
    }

    // Validation - The value 'HO3' should appear
    private async coverageFormValidation(response: APIResponse) {
        const $coverageFormResponseText = cheerio.load(await response.text())
        const ho3 = $coverageFormResponseText("select[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-CoveragePartSelectionDV-HOPCoverageForm'] option:selected").text().trim()
        expect(ho3).toBe('HO3')
    }

    // Combined
    async coverageFormCombined($:cheerio.CheerioAPI, context: APIRequestContext, token: string) {
        await this.coverageFormValidation(await this.coverageFormSelected($, context, token))
    }

    // Action - Provide the value Myself to the pre-qualification question
    private async dwellingOccupierSelected(context: APIRequestContext, token: string): Promise<APIResponse> {
        const response = await context.post(relativePath, {
            form : {
                [this.policyTypeKey]: this.policyTypeValue,
                [this.coverageFormKey]: this.coverageFormValue,
                [this.questionOneKey]: this.questionOneValue,
                [this.questionTwoKey]: this.questionTwoValue,
                [this.questionThreeKey]: this.questionThreeValue,
                [this.questionFiveKey]: this.questionFiveValue,
                csrfToken: token,
                eventSource: '_refresh_'
            }
        })
        return response
    }

    // Validation - "Do you occupy this dwelling full time?" pre-qua;lification should appear
    private async dwellingOccupierValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $responseText = cheerio.load(await response.text())
        const preQualificationQuestion = $responseText("#SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-questionText .gw-value-readonly-wrapper").text().trim()
        expect(preQualificationQuestion).toBe("Do you occupy this dwelling full time?")
        return $responseText
    }

    // Combined
    async dwellingOccupierCombined(context: APIRequestContext, token: string): Promise<cheerio.CheerioAPI> {
        return await this.dwellingOccupierValidation(await this.dwellingOccupierSelected(context, token))
    }

    // Action - Provide the boolean value "Yes" to the pre-qualification question (" Do you occupy this dwelling full time?") 
    async dwellingOccupancySelected($: cheerio.CheerioAPI, context: APIRequestContext, token: string): Promise<cheerio.CheerioAPI> {

        // Extracting the required key and value
         this.questionFourkey = getFormKey('Do you occupy this dwelling full time?', $)
        expect(this.questionFourkey).toBe('SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput')
        console.log($("input[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput']").length);
        this.questionFourValue = $("input[name='SubmissionWizard-SubmissionWizard_PreQualificationScreen-PreQualQuestionSetsDV-QuestionSetsDV-0-QuestionSetLV-3-QuestionModalInput-BooleanRadioInput']").attr('value')!
        expect(this.questionFourValue).toBe('true')
        
        const response = await context.post(relativePath, {
            form : {
                [this.policyTypeKey]: this.policyTypeValue,
                [this.coverageFormKey]: this.coverageFormValue,
                [this.questionOneKey]: this.questionOneValue,
                [this.questionTwoKey]: this.questionTwoValue,
                [this.questionThreeKey]: this.questionThreeValue,
                [this.questionFourkey]: 'true',
                [this.questionFiveKey]: this.questionFiveValue,
                csrfToken: token,
                eventSource: '_refresh_'
            }
        })
        return cheerio.load(await response.text())
    }
}
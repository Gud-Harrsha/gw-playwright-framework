import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from "cheerio"
import Logindata from 'src/utilities/Logindata.json'

export class StartCancellation extends BaseClass {

    // Declaring required variables
    private source!: string | undefined
    private reason!: string | undefined

    // Action 1: Select insured for the field "Source"
    private async sourceFieldInputAction(): Promise<APIResponse> {
        const sourceFieldResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': Logindata.Exam_date_5,
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': Logindata.Exam_date_5,
                'StartCancellation-StartCancellationScreen-CancelPolicyDV-Source': this.source!,
                csrfToken: this.csrftoken2,
                eventSource: '_refresh_',
                pocTrigger: 'StartCancellation-StartCancellationScreen-CancelPolicyDV-Source'
            }
        })
        return sourceFieldResponse
    }

    // Validation 1: The value insured should appear
    private async sourceFieldInputValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $sourceFieldResponseText = cheerio.load(await response.text())
        const sourceFieldResponseValid = $sourceFieldResponseText("select[name='StartCancellation-StartCancellationScreen-CancelPolicyDV-Source'] option:selected").text()
        
        const {cookies} = await this.apiContext.storageState()
        await this.page.context().addCookies(cookies)
        await this.page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`) 
        
        console.log('sourceFieldResponseValid: ', sourceFieldResponseValid);
        expect(sourceFieldResponseValid).toBe(Logindata.Source_value_5)
        return $sourceFieldResponseText
    }

    // Combined 1
    async sourceFieldInputCombined($: cheerio.CheerioAPI): Promise<cheerio.CheerioAPI> {
        
        // Extracting the value of field Source
        const sourceValues = $("select[name='StartCancellation-StartCancellationScreen-CancelPolicyDV-Source'] option")
        for (let val of sourceValues){
            if($(val).text() === Logindata.Source_value_5)
                this.source = $(val).attr('value')
        }
        console.log('Source: ', this.source);
        expect(this.source).toBeDefined();
                
        const $sourceFieldResponseText = await this.sourceFieldInputValidation(await this.sourceFieldInputAction()) 
        return $sourceFieldResponseText
    }

    // Action 2: Select "not-taken for the field Reason"
    private async reasonFieldInputAction(): Promise<APIResponse> {
        const reasonFieldResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': Logindata.Exam_date_5,
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': Logindata.Exam_date_5,
                'StartCancellation-StartCancellationScreen-CancelPolicyDV-Source': this.source!,
                'StartCancellation-StartCancellationScreen-CancelPolicyDV-Reason': this.reason!,
                csrfToken: this.csrftoken2,
                eventSource: '_refresh_',
                pocTrigger: 'StartCancellation-StartCancellationScreen-CancelPolicyDV-Reason'
            }
        })
        return reasonFieldResponse
    }

    // Validation 2: The value Policy not-taken should appear
    private async reasonFieldInputValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $reasonFieldResponseText = cheerio.load(await response.text())
        
        const {cookies} = await this.apiContext.storageState()
        await this.page.context().addCookies(cookies)
        await this.page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)  
        const reasonResponseValidation = $reasonFieldResponseText("select[name='StartCancellation-StartCancellationScreen-CancelPolicyDV-Reason'] option:selected").text()
        expect(reasonResponseValidation).toBe(Logindata.Reason_value_5)
        return $reasonFieldResponseText
    }

    // Combined 2
    async reasonFieldInputCombined($: cheerio.CheerioAPI) : Promise<cheerio.CheerioAPI> {
    // Extracting the value of the field Reason
        const reasonValues = $("select[name='StartCancellation-StartCancellationScreen-CancelPolicyDV-Reason'] option")
        for(let val of reasonValues){
            if($(val).text() === Logindata.Reason_value_5)
                this.reason = $(val).attr('value')
        }
        expect(this.reason).toBeDefined()
        const $reasonFieldResponseText = await this.reasonFieldInputValidation(await this.reasonFieldInputAction())
        return $reasonFieldResponseText
    }

    // Action 3: Click on Start Cancellation Button
    private async startCancellationAction(): Promise<APIResponse> {
        const startCancellationResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': Logindata.Exam_date_5,
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': Logindata.Exam_date_5,
                'StartCancellation-StartCancellationScreen-CancelPolicyDV-Source': this.source!,
                'StartCancellation-StartCancellationScreen-CancelPolicyDV-Reason': this.reason!,
                csrfToken: this.csrftoken2,
                eventSource: 'StartCancellation-StartCancellationScreen-NewCancellation_act'
            }
        })
        return startCancellationResponse
    }

    // Validation 3: Should land in Confirmation screen
    private async startCancellationValidation(response: APIResponse){
        const $startCancellationText = cheerio.load(await response.text())
        const startCancellationValid = $startCancellationText('#CancellationWizard-CancellationWizard_QuoteScreen-ttlBar .gw-TitleBar--title').text()
        expect(startCancellationValid).toContain("Confirmation")
    }

    // Combined 3
    async startCancellationCombined() {
        await this.startCancellationValidation(await this.startCancellationAction())
    }

    // Calling both combined methods to perform both the above actions
    async sourceAndReasonFieldInputs($: cheerio.CheerioAPI){
       const $sourceFieldResponseText =  await this.sourceFieldInputCombined($)
        await this.reasonFieldInputCombined($sourceFieldResponseText);
        await this.startCancellationCombined()
    }
}
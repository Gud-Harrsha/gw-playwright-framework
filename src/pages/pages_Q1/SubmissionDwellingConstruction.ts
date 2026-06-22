import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'

export class SubmissionDwellingConstruction extends BaseClass {

    // Action: In Dwelling Construction Screen, Click Next
    private async clickOnNexttoCoveragesScreenAction(): Promise<APIResponse> {
        const nextResponse = await this.apiContext.post(this.endpoint, {
            form: {
                csrfToken: this.csrftoken2,
                eventSource: 'SubmissionWizard-Next_act'
            }
        })
        return nextResponse
    }

    // Validation: Must navigate to Coverages Screen
    private async clickOnNexttoCoveragesScreenValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $nextText = cheerio.load(await response.text())
        const extractcoveragesTitle = $nextText('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-ttlBar .gw-TitleBar--title').text()
        expect(extractcoveragesTitle).toContain("Coverages")
        return $nextText
    }

    // Combined: 
    async clickOnNexttoCoveragesScreenCombined(): Promise<cheerio.CheerioAPI> {
        const $new = await this.clickOnNexttoCoveragesScreenValidation(await this.clickOnNexttoCoveragesScreenAction())
        return $new 
    }
}
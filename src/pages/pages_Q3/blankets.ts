import { APIResponse, expect } from '@playwright/test';
import { BaseClass } from 'src/utilities/baseClass';
import * as cheerio from 'cheerio'
export class Blankets extends BaseClass{
    // Action: Click on Rate Button
    private async rate(): Promise<APIResponse> {
        const rateResponse = await this.apiContext.post(this.endpoint, {
            form : {
                csrfToken: this.csrftoken2,
                eventSource: 'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-CPBlanketScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-Rate_act'
            }
        })
        return rateResponse
    }

    // Quote screen Validation
    private async rateValidation(response : APIResponse): Promise<cheerio.CheerioAPI> {
        const $rateText = cheerio.load(await response.text())
        const rateValid = $rateText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(rateValid).toContain("Quote")
        return $rateText
    }

    // Combined
    async rateAV() {
        await this.rateValidation(await this.rate())
    }
}
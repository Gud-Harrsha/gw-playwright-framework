import { APIResponse, expect } from '@playwright/test';
import { BaseClass } from "src/utilities/baseClass";
import * as cheerio from 'cheerio'

export class Confirmation extends BaseClass{

    // Action 1 : In confirmation screen, in bind options, click on Cancel Now and then ok
    private async cancelNowAction(): Promise<APIResponse> {
        const cancelNowResponse = await this.apiContext.post(this.endpoint, {
            form : {
                 csrfToken: this.csrftoken2!,
                eventSource: 'CancellationWizard-CancellationWizard_QuoteScreen-JobWizardToolbarButtonSet-BindOptions-CancelNow_act'
            }
        })
        return cancelNowResponse
    }

    // Validation 1: Should land in Cancellation Bound screen 
    private async cancelNowValidation(response: APIResponse) {
        const $cancellationBoundText = cheerio.load(await response.text())
        const cancellationBoundValid = $cancellationBoundText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(cancellationBoundValid).toContain("Cancellation Bound")
    }

    // Combined 1: 
    async cancelNowCombined() {
        await this.cancelNowValidation(await this.cancelNowAction())
    }
}
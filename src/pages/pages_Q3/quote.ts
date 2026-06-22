import { APIRequest, expect} from '@playwright/test';
import { BaseClass } from "src/utilities/baseClass";
import { APIResponse } from '@playwright/test';
import * as cheerio from 'cheerio'

export class Quote extends BaseClass {

    // Action: Click on Finish Quote Button
    private async finsihQuoteAction(): Promise<APIResponse> {
        const finishQuoteResponse = await this.apiContext.post(this.endpoint, {
            form : {
                csrfToken: this.csrftoken2,
                eventSource: 'SubmissionWizard-SubmissionWizard_QuoteScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-FinishQuote_act'
            }
        })
        return finishQuoteResponse
    }

    // Validation : Bind Options button should appear
    private async bindOptionsValidation(response: APIResponse) {
        const $quoteText = cheerio.load(await response.text())
        const bindOptionsValid = $quoteText("[aria-label='Bind Options']").text()
        expect(bindOptionsValid).toContain("Bind Options")
    }

    // Combined
    async finishQuoteCombined() {
        await this.bindOptionsValidation(await this.finsihQuoteAction())
    }

    // Action: In bind options button click on Issue policy
    private async issuePolicyAction(): Promise<APIResponse> {
        const issuePolicyResponse = await this.apiContext.post(this.endpoint, {
            form : {
                csrfToken: this.csrftoken2,
                eventSource: 'SubmissionWizard-SubmissionWizard_QuoteScreen-JobWizardToolbarButtonSet-BindOptions-BindAndIssue_act'
            }
        })
        return issuePolicyResponse
    }

    // validation: Navigation to submission bound screen
    private async issuePolicyValidation(response: APIResponse) {
        const $issuePolicyText = cheerio.load(await response.text())
        const issuePolicyValid = $issuePolicyText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(issuePolicyValid).toContain("Submission Bound")
    }

    // Combined
    async issuePolicyCombined() {
        await this.issuePolicyValidation(await this.issuePolicyAction())
    }

    async allActionsPerformed() {
        await this.finishQuoteCombined()
        await this.issuePolicyCombined()
    }
}
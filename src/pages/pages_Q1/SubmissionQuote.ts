import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'

export class SubmissionQuote extends BaseClass {

    // Action: In Quote screen, click bind options, issue policy and ok
    private async issuePolicyAction(): Promise<APIResponse> {
        const issuePolicyResponse = await this.apiContext.post(this.endpoint, {
            form : {
                csrfToken: this.csrftoken2,
                eventSource: 'SubmissionWizard-SubmissionWizard_QuoteScreen-JobWizardToolbarButtonSet-BindOptions-BindAndIssue_act'
            }
        })
        return issuePolicyResponse
    }

    // Validation: Must navigate to Submission Bound screen
    private async issuePolicyValidation(response: APIResponse) {
        const $issuePolicyText = cheerio.load(await response.text())
        const extractSubissionBoundText = $issuePolicyText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(extractSubissionBoundText).toContain("Submission Bound")
    }

    // Combined:
    async issuePolicyCombined() {
        await this.issuePolicyValidation(await this.issuePolicyAction())
    }
}
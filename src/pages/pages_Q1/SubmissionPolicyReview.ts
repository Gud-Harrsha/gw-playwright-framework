import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'

export class SubmissionPolicyReview extends BaseClass{

    // Action: In Policy Review Screen, click on Quote button
    private async clickOnQuoteAction(): Promise<APIResponse> {
        const quoteResponse = await this.apiContext.post(this.endpoint, {
            form : {
                csrfToken: this.csrftoken2,
                eventSource: 'SubmissionWizard-SubmissionWizard_PolicyReviewScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-Quote_act' 
            }
        })
        return quoteResponse
    }

    // Validation: Must navigate to Quote screen
    private async clickOnQuoteValidation(response: APIResponse) {
        const $quoteText = cheerio.load(await response.text())
        const extractQuoteScreenTitle = $quoteText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(extractQuoteScreenTitle).toContain("Quote")

        const premium = Number($quoteText('#SubmissionWizard-SubmissionWizard_QuoteScreen-RatingCumulDetailsPanelSet-BasePremiumCosts-HOPBasePremiumLV-BasePremiumRow-HOPBasePremiumRowSet-0-Premium').attr('data-gw-value'))
        expect(premium).toBeGreaterThan(0)
    }

    // Combined:
    async clickOnQuoteCombined() {
        await this.clickOnQuoteValidation(await this.clickOnQuoteAction())
    }
}
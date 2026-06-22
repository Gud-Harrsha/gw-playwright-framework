import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'

export class CP_PC_Quote extends BaseClass {

    private totalCost!: number

    // Action: Click on finish Quote in Quote screen
    private async clickOnFinishQuoteAction(): Promise<APIResponse> {
        const finishQuoteResponse = this.apiContext.post(this.endpoint, {
            form : {
                csrfToken: this.csrftoken2,
                eventSource: 'PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-FinishQuote_act'
            }
        })
        return finishQuoteResponse
    }

    // Validation: 
    private async clickOnFinishQuoteValidation(response: APIResponse) {
        const $finishQuoteText = cheerio.load(await response.text())
        const issuePolicyButton = $finishQuoteText("[aria-label='Issue Policy']").text()
        expect(issuePolicyButton).toContain("Issue Policy")
    }

    // Combined:
    async clickOnFinishQuoteCombined($: cheerio.CheerioAPI, basePremium: number) {

        // Extracting the value 
        this.totalCost = Number($('#PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-Quote_SummaryDV-TotalCost').attr('data-gw-value'));
        expect(this.totalCost).toBeGreaterThan(basePremium);
        await this.clickOnFinishQuoteValidation(await this.clickOnFinishQuoteAction())
    }

    // Action 2: Click on Issue Policy button
    private async clickOnIssuePolicyAction(): Promise<APIResponse> {
        const issuePolicyResponse = this.apiContext.post(this.endpoint, {
            form : {
                csrfToken: this.csrftoken2,
                eventSource: 'PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-JobWizardToolbarButtonSet-BindPolicyChange_act'
            }
        })
        return issuePolicyResponse
    }

    // Validation 2: Should navigate to Policy Change Bound screen
    private async clickOnIssuePolicyValidation(response: APIResponse) {
        const $issuePolicyResponseText = cheerio.load(await response.text())
        const policyChangeBoundTitle = $issuePolicyResponseText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(policyChangeBoundTitle).toContain("Policy Change Bound")
    }

    // Combined 2
    async clickOnIssuePolicyCombined() {
        await this.clickOnIssuePolicyValidation(await this.clickOnIssuePolicyAction())
    }

    async finishQuoteAndIssuePolicyCombined($: cheerio.CheerioAPI, base: number) {
        await this.clickOnFinishQuoteCombined($, base)
        await this.clickOnIssuePolicyCombined()
    }
}
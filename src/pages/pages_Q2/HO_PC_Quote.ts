import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'

export class HO_PC_Quote extends BaseClass {

    totalPremium!: string
    totalPremiumNumber!: number

    // Action: In Quote screen, click on Issue Policy Button
    private async clickOnIssuePolicyButtonAction(): Promise<APIResponse> {
        const issuePolicyButtonResponse = await this.apiContext.post(this.endpoint, {
            form : {
                csrfToken: this.csrftoken2,
                eventSource: 'PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-JobWizardToolbarButtonSet-BindPolicyChange_act'

            }
        })
        return issuePolicyButtonResponse
    }

    // Validation: Must navigate to Policy Change Bound Screen
    private async clickOnIssuePolicyButtonValidation(response: APIResponse) {
        const $issuePolicyButtonResponseText = cheerio.load(await response.text())
        const policyChangeBoundTitle = $issuePolicyButtonResponseText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(policyChangeBoundTitle).toContain("Policy Change Bound")
    }
    
    // Combined
    async clickOnIssuePolicyCombined($: cheerio.CheerioAPI) {

        // Extracting the value of Total premium field
        this.totalPremium = $('#PolicyChangeWizard-PolicyChangeWizard_QuoteScreen-Quote_SummaryDV-TotalPremium .gw-value-readonly-wrapper').text()!
        this.totalPremiumNumber = parseFloat(this.totalPremium.replace('$', ''))

        await this.clickOnIssuePolicyButtonValidation(await this.clickOnIssuePolicyButtonAction())
    }
}
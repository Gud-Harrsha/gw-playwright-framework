import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'

export class CP_PC_PolicyChangeBound extends BaseClass {

    // Action: Click on View your Policy in Policy Change Bound screen
    private async clickOnViewPolicyAction(): Promise<APIResponse> {
        const viewPolicyResponse = this.apiContext.post(this.endpoint, {
            form : {
                csrfToken: this.csrftoken2,
                eventSource: 'JobComplete-JobCompleteScreen-JobCompleteDV-ViewPolicy_act'
            }
        })
        return viewPolicyResponse
    }

    // Validation
    private async clickOnViewpolicyValidation(response: APIResponse) {
        const $viewPolicyResponseText = cheerio.load(await response.text())
        const policySummaryTitle =  $viewPolicyResponseText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(policySummaryTitle).toContain("Policy Summary:")
    }

    // Combined
    async clickOnViewPolicyCombined() {
        await this.clickOnViewpolicyValidation(await this.clickOnViewPolicyAction())
    }
    
}
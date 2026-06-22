import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'

export class CancellationBound extends BaseClass{

    // Action : Click on View Your Policy link
    private async viewYourPolicyAction(): Promise<APIResponse> {
        const viewYourPolicyResponse = await this.apiContext.post(this.endpoint, {
            form : {
                csrfToken: this.csrftoken2,
                eventSource: 'JobComplete-JobCompleteScreen-JobCompleteDV-ViewPolicy_act'
            }
        })
        return viewYourPolicyResponse
    }

    // Validation: Should land in Policy Summary screen
    private async viewYourPolicyValidation(response: APIResponse){
        const $policySummaryText = cheerio.load(await response.text())
        const policySummaryTitle = $policySummaryText('#PolicyFile-PolicyFileMenuInfoBar-StatusAndExpDate .gw-label').text()
        expect(policySummaryTitle).toContain("Canceled Flat:")
    }

    // Combined
    async viewYourPolicyCombined() {
        await this.viewYourPolicyValidation(await this.viewYourPolicyAction())
    }
}
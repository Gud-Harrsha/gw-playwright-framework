import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'

export class CP_PolicySummary extends BaseClass{
    
    //Action: click on view your policy 
    private async viewYourpolicyAction(): Promise<APIResponse> {
        const viewYouPolicyResponse = await this.apiContext.post(this.endpoint, {
            form : {
                csrfToken: this.csrftoken2,
                eventSource: 'JobComplete-JobCompleteScreen-JobCompleteDV-ViewPolicy_act'
            }
        })
        return viewYouPolicyResponse
    }

    // Validation: Should land in Policy screen
    private async viewYourPolicyValidation(response: APIResponse) {
        const $viewYourPolicyText = cheerio.load(await response.text())
        const viewYourPolicyValidation = $viewYourPolicyText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(viewYourPolicyValidation).toContain("Policy Summary:")
    }
    // Combined
    async viewYourPolicyCombined() {
        await this.viewYourPolicyValidation(await this.viewYourpolicyAction())
    }
    
}
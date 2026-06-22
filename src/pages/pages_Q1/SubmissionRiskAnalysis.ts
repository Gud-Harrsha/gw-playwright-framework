import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'

export class SubmissionRiskAnalysis extends BaseClass {

    // Action: In Risk Analysis Screen,  Click Next 
    private async clickNextToPolicyReviewScreenAction(): Promise<APIResponse> {
        const nextRespoonse = await this.apiContext.post(this.endpoint, {
            form : {
                'SubmissionWizard-Job_RiskAnalysisScreen-RiskAnalysisCV-RiskEvaluationPanelSet-UserViewFilter': 'Me',
                csrfToken: this.csrftoken2,
                eventSource: 'SubmissionWizard-Next_act'
            }
        })
        return nextRespoonse
    }

    // Validation: Must navigate to Policy Review screen
    private async clickNextToPolicyReviewScreenValidation(response: APIResponse) {
        const $nextText = cheerio.load(await response.text())
        const extractPolicyReviewtitle = $nextText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(extractPolicyReviewtitle).toContain("Policy Review")
    }

    // Combined: 
    async clickNextToPolicyReviewScreenCombined() {
        await this.clickNextToPolicyReviewScreenValidation(await this.clickNextToPolicyReviewScreenAction())
    }
}
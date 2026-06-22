import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'

export class CP_PC_RiskAnalysis extends BaseClass {

    // Action: Click next in Risk Analysis screen
    private async clickNextToPolicyReviewScreenAction(): Promise<APIResponse> {
        const nextResponse = this.apiContext.post(this.endpoint, {
            form : {
                'PolicyChangeWizard-Job_RiskAnalysisScreen-RiskAnalysisCV-RiskEvaluationPanelSet-UserViewFilter': 'Me',
                csrfToken: this.csrftoken2,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        })
        return nextResponse
    }

    // Validation: Should navigate to Policy Review screen
    private async policyReviewScreenValidation(response: APIResponse) {
        const $policyReviewScreenText = cheerio.load(await response.text())
        const policyReviewScreenTitle = $policyReviewScreenText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(policyReviewScreenTitle).toContain("Policy Review")
    }

    // Combined
    async clickNextToPolicyReviewScreenCombined() {
        await this.policyReviewScreenValidation(await this.clickNextToPolicyReviewScreenAction())
    }
}
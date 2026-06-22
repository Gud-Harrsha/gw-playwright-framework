import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import Logindata from 'src/utilities/Logindata.json'
import * as cheerio from 'cheerio'

export class HO_PolicySummary extends BaseClass {
    
    // Action 1: Click on Cancel Policy
    private async cancelPolicyAction(): Promise<APIResponse> {
        const cancelPolicyResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': Logindata.Exam_date_5,
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': Logindata.Exam_date_5,
                csrfToken: this.csrftoken2,
                eventSource: 'PolicyFile-PolicyFileMenuActions-PolicyFileMenuActions_NewWorkOrder-PolicyFileMenuActions_CancelPolicy_act'
            }
        })
        return cancelPolicyResponse
    }

    // Validation 1: Start Cancellation for Policy screen should appear
    private async cancelPolicyValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $cancelPolicyText = cheerio.load(await response.text())
        const cancelResponseValid = $cancelPolicyText('#StartCancellation-StartCancellationScreen-ttlBar .gw-TitleBar--title').text()
        expect(cancelResponseValid).toContain("Start Cancellation For Policy")
        return $cancelPolicyText
    }

    // Combined 1
    async cancelPolicyCombined(): Promise<cheerio.CheerioAPI> {
        const $cancelPolicyText = await this.cancelPolicyValidation(await this.cancelPolicyAction())
        return $cancelPolicyText
    }
}
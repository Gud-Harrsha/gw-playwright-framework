import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import Logindata from 'src/utilities/Logindata.json'
import * as cheerio from 'cheerio'

export class StartPolicyChange extends BaseClass {

    // Action : In Start Policy Change Screen, just click Next
    private async nextToPolicyInfoScreenAction(): Promise<APIResponse> {
        const nextToPolicyInfoScreenResponse = this.apiContext.post(this.endpoint, {
            form : {
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date' : Logindata.Change_effective_date,
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg' : Logindata.Change_effective_date,
                'StartPolicyChange-StartPolicyChangeScreen-StartPolicyChangeDV-EffectiveDate_date' : Logindata.Change_effective_date,
                'StartPolicyChange-StartPolicyChangeScreen-StartPolicyChangeDV-EffectiveDate' : Logindata.Change_effective_date,
                csrfToken: this.csrftoken2,
                eventSource: 'StartPolicyChange-StartPolicyChangeScreen-NewPolicyChange_act'
            }
        })
        return nextToPolicyInfoScreenResponse
    }

    // Validation: Should land in Policy Info screen
    private async nextToPolicyInfoScreenValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $policyInfoScreenText = cheerio.load(await response.text())
        const policyInfoScreenTitle = $policyInfoScreenText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(policyInfoScreenTitle).toContain("Policy Info")
        return $policyInfoScreenText
    }

    // Combined
    async nextToPolicyInfoScreenCombined() {
        const $ = await this.nextToPolicyInfoScreenValidation(await this.nextToPolicyInfoScreenAction())
        return $
    }
}
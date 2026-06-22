import { BaseClass } from "src/utilities/baseClass";
import * as cheerio from 'cheerio'
import { APIResponse, expect } from '@playwright/test';
import Logindata from 'src/utilities/Logindata.json'

export class CP_PC_PolicySummary extends BaseClass {

    private basePremium!: number

    // class name: Commercial Policy_PolicyChange_PolicySummary

    //Action 1: In Policy Summary Screen, click on Actions and then on Change Policy
    private async changePolicyAction(): Promise<APIResponse> {
        const changePolicyResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': Logindata.Polchange_Effective_date,
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': Logindata.Polchange_Effective_date,
                csrfToken: this.csrftoken2,
                eventSource: 'PolicyFile-PolicyFileMenuActions-PolicyFileMenuActions_NewWorkOrder-PolicyFileMenuActions_ChangePolicy_act'
            }
        })
        return changePolicyResponse
    }

    // Validation: Start Policy Change screen appears
    private async changePolicyValidation(response: APIResponse) {
        const $startPolicyChangeText = cheerio.load(await response.text())
        const startPolicyChangeValid = $startPolicyChangeText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(startPolicyChangeValid).toContain("Start Policy Change")
    }
    // Combined
    async changePolicyCombined($: cheerio.CheerioAPI) {

        // Extracting the value of the field Total Premium and saving it as base premium
        this.basePremium = parseFloat($('#PolicyFile_Summary-PolicyOverviewDashboard-TermFinancialsViewTile-Indicators-TotalPremium').text().replace('$', ''))

        await this.changePolicyValidation(await this.changePolicyAction())
        return this.basePremium

    }
}
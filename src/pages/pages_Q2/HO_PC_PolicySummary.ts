import { BaseClass } from "src/utilities/baseClass";
import * as cheerio from 'cheerio'
import { APIResponse, expect } from '@playwright/test';
import Logindata from 'src/utilities/Logindata.json'

export class HO_PC_PolicySummary extends BaseClass {

    basePremium!: number

    // class name: HomeOwners_PolicyChange_PolicySummary

    //Action 1: In Policy Summary Screen, click on Actions and then on Change Policy
    private async changePolicyAction(): Promise<APIResponse> {
        const changePolicyResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': Logindata.Change_effective_date,
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': Logindata.Change_effective_date,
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

        // extracting the value of the field base premium
        this.basePremium = Number($('#PolicyFile_Summary-PolicyOverviewDashboard-TermFinancialsViewTile-Indicators-TotalPremium .gw-PerformanceIndicatorWidget--Value gw-app--gwcolor--color--actionneutral').text().replace(/[()$]/g, ''))

        await this.changePolicyValidation(await this.changePolicyAction())
    }
}
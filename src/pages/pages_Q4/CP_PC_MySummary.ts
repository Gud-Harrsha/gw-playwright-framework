import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import Logindata from 'src/utilities/Logindata.json'
import * as cheerio from 'cheerio'

export class CP_PC_MySummary extends BaseClass {

    // Class name: Commercial Policy_Policy Change_My Summary

    // Action1: Provide policy number and click search
    private async policyNumberInputAction(): Promise<APIResponse> {
        const searchResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': Logindata.Exam_pol_num_4,
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter': 'NamedFilter/All open',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter': 'NamedFilter/Open with activity for me',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter': 'NamedFilter/Open with activity for me',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter': 'NamedFilter/Open with activity for me',
                csrfToken: this.csrftoken2,
                eventSource: 'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem_Button_act'
            }
        })
        return searchResponse
    }

    // Validation1: Should land on POLICY SUMMARY SCREEN
    private async policyNumberInputValidation(response: APIResponse): Promise<cheerio.CheerioAPI>{
        const $policyNumberInputText = cheerio.load(await response.text())
        const policyNumberInputValidation = $policyNumberInputText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(policyNumberInputValidation).toContain('Policy Summary')
        return $policyNumberInputText
    }

    // Combined 1
    async policyNumberInputCombined(){
        const $policyNumberInputText = await this.policyNumberInputValidation(await this.policyNumberInputAction())
        return $policyNumberInputText
        
    }
}
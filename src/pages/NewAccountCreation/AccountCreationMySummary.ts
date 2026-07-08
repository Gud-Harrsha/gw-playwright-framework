import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'

export class AccountCreationMySummary extends BaseClass {

    // Action : In My Summary Screen, click on Actions and then on New Account
    private async clickOnCreateNewAccountAction(): Promise<APIResponse> {
        const newAccountResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter' : 'NamedFilter/All open',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter' : 'NamedFilter/Open with activity for me',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter' : 'NamedFilter/Open with activity for me',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter' : 'NamedFilter/Open with activity for me',
                csrfToken: this.csrftoken2,
                eventSource: 'TabBar-AccountTab-AccountTab_NewAccount_act'
            }
        })
        return newAccountResponse
    }

    

    // Validation: Enter Account Info. screen validation
    private async clickOnCreateNewAccountValidation(response: APIResponse) {
        const $newAccountResponseText = cheerio.load(await response.text())
        const enterAccountInformatinTitle = $newAccountResponseText('#NewAccount-NewAccountScreen-ttlBar .gw-TitleBar--title').text()
        console.log("Title: ", enterAccountInformatinTitle)
        expect(enterAccountInformatinTitle).toContain("Enter Account Information")
    }

    // COMBINED 1
    async clickOnCreateNewAccountCombined() {
        await this.clickOnCreateNewAccountValidation(await this.clickOnCreateNewAccountAction())
    }
}
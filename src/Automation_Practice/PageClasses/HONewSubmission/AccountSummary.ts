import * as cheerio from 'cheerio'
import { APIRequestContext, APIResponse, expect } from '@playwright/test'
import { relativePath } from 'tests/ID-Extraction.test'
import { getFormKey } from 'tests/getFormKey'
import { getEventSource } from 'src/utilities/eventSource'

export class AccountSummary{

    private policyPeriodByStatusKey!: string
    private policyPeriodByStatusValue!: string

    // Action - In Account Summary screen, click Actions and then on New Submission
    private async newSubmissionClicked($: cheerio.CheerioAPI, context: APIRequestContext, token: string): Promise<APIResponse>{

        // Extracting the required keys and values

        // Policy Period By Status
        this.policyPeriodByStatusKey = getFormKey('Status', $)
        console.log("policyPeriodByStatusKey: ", this.policyPeriodByStatusKey)
        expect(this.policyPeriodByStatusKey).toBe("AccountFile_Summary-AccountSummaryDashboard-CurrentPoliciesTileLV-CurrentPolicyTermsListViewTile-CurrentPolicyTermsListViewTile_LV-displayPolicyPeriodByStatus")
        this.policyPeriodByStatusValue = $("select[name='AccountFile_Summary-AccountSummaryDashboard-CurrentPoliciesTileLV-CurrentPolicyTermsListViewTile-CurrentPolicyTermsListViewTile_LV-displayPolicyPeriodByStatus'] option[selected]").text().trim()
        const newSubmissionEventSource = getEventSource('New Submission', $)
        const newSubmissionResponse = await context.post(relativePath, {
            form : {
                [this.policyPeriodByStatusKey]: this.policyPeriodByStatusValue,
                csrfToken: token,
                eventSource: newSubmissionEventSource
            }
        })
        return newSubmissionResponse
    }

    // Validation - Gets navigated to New Submissions Screen
    private async newSubmissionValidation(response: APIResponse): Promise<cheerio.CheerioAPI>{
        const $newSubmissionResponseText = cheerio.load(await response.text())
        const newSubmissions = $newSubmissionResponseText('#NewSubmission-NewSubmissionScreen-ttlBar .gw-TitleBar--title').text().trim()
        expect(newSubmissions).toBe('New Submissions')
        return $newSubmissionResponseText
    }

    // Combined
    async newSubmissionCombined($: cheerio.CheerioAPI, context: APIRequestContext, token: string): Promise<cheerio.CheerioAPI>{
        return await this.newSubmissionValidation(await this.newSubmissionClicked($, context, token))
    }
}
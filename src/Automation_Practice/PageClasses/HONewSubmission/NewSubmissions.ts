import { APIRequestContext, APIResponse, expect } from '@playwright/test'
import * as cheerio from 'cheerio'
import { createAccountObjects } from '../AccountCreation/ACCreateAccount'
import { getFormKey } from 'tests/getFormKey'
import { getEventSource } from 'src/utilities/eventSource'
import { getEventSourceByIndex } from 'src/utilities/EventSourceIndex'
import { relativePath } from 'tests/ID-Extraction.test'
import Logindata from 'src/utilities/Logindata.json'

export class NewSubmissions {

    private singlePolicyKey!: string
    private singlePolicyValue!: string
    private quoteTypeKey!: string
    private quoteTypeValue!: string
    private defaultBaseStateKey!: string
    private defaultBasesStateValue!: string
    private defaultEffectiveDate_dateKey!: string
    private defaultEffectiveDate_dateValue!: string
    private defaultEffectiveDateKey!: string
    private productSelectionEventSource!: string

    // Action - Just Select HomeOwners Line Of Business

    private async homeOwnersLineOfBusinessSelected($: cheerio.CheerioAPI, obj: createAccountObjects, token: string, context: APIRequestContext): Promise<APIResponse> {

        // Exracting all the required keys and values
        this.singlePolicyKey = getFormKey('Single or Multiple Policies?', $)
        this.singlePolicyValue = $("input[name='NewSubmission-NewSubmissionScreen-ProductSettingsDV-CreateSingle']").attr('value')!
        this.quoteTypeKey = getFormKey('Quote Type', $)
        this.quoteTypeValue = $("select[name='NewSubmission-NewSubmissionScreen-ProductSettingsDV-QuoteType'] option[selected]").attr('value')!
        this.defaultBaseStateKey = getFormKey('Default Base State', $)
        this.defaultBasesStateValue = $("select[name='NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultBaseState'] option[selected]").attr('value')!
        this.defaultEffectiveDate_dateKey = getFormKey('Default Effective Date', $)
        this.defaultEffectiveDate_dateKey += "_date"
        this.defaultEffectiveDate_dateValue = $("input[name='NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate']").attr('value')!
        this.defaultEffectiveDateKey = getFormKey('Default Effective Date', $)
        this.productSelectionEventSource = getEventSourceByIndex('Select', $)

        // Sending post http request
        const hoSelectResponse = await context.post(relativePath, {
            form : {
                [obj.organizationKey]: Logindata.Org_name,
                [obj.producerCodeKey]: obj.producerCodeValue,
                [this.singlePolicyKey]: this.singlePolicyValue,
                [this.quoteTypeKey]: this.quoteTypeValue,
                [this.defaultBaseStateKey]: this.defaultBasesStateValue,
                [this.defaultEffectiveDate_dateKey]: this.defaultEffectiveDate_dateValue,
                [this.defaultEffectiveDateKey]: this.defaultEffectiveDate_dateValue,
                csrfToken: token,
                eventSource: this.productSelectionEventSource
            }
        })
        return hoSelectResponse
    }

    // - Validation - Must navigate to Qualification screen
    private async homeOwnersLineOfBusinessValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $hoSelectResponseText = cheerio.load(await response.text())
        const qualification = $hoSelectResponseText('#SubmissionWizard-SubmissionWizard_PreQualificationScreen-ttlBar .gw-TitleBar--title').text().trim()
        expect(qualification).toBe("Qualification")
        return $hoSelectResponseText
    }

    // Combined
    async  homeOwnersLineOfBusinessCombined($: cheerio.CheerioAPI, obj: createAccountObjects, token: string, context: APIRequestContext): Promise<cheerio.CheerioAPI> {
        return await this.homeOwnersLineOfBusinessValidation(await this.homeOwnersLineOfBusinessSelected($, obj, token, context))
    }
}
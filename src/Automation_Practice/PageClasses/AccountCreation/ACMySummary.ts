import { APIRequestContext, APIResponse, expect } from '@playwright/test'
import { relativePath } from 'tests/ID-Extraction.test'
import * as cheerio from 'cheerio'
import { getFormKey } from 'tests/getFormKey'
import { getEventSource } from 'src/utilities/eventSource'

export class ACMySummary{

    private async newAccountAction(context: APIRequestContext, token: string, $:cheerio.CheerioAPI): Promise<APIResponse>{
        const activitiesFilterKey = getFormKey('My Activities', $)
        const submissionsfilterKey = getFormKey('My Submissions', $)
        const renewalsFilterKey = getFormKey('My Renewals', $)
        const workOrdersFilterKey = getFormKey('Other Policy Transactions', $)
        const newAccontEventSource = getEventSource('New Account', $)

        const newAccountResponse = await context.post(relativePath, {
            form: {
                [activitiesFilterKey]: 'NamedFilter/All open',
                [submissionsfilterKey]: 'NamedFilter/Open with activity for me',
                [renewalsFilterKey]: 'NamedFilter/Open with activity for me',
                [workOrdersFilterKey]: 'NamedFilter/Open with activity for me',
                csrfToken: token,
                eventSource: newAccontEventSource
            }
        })

        return newAccountResponse
    }

    private async newAccountValidation(response: APIResponse){
        const $newAccountResponseText = cheerio.load(await response.text())
        const enterAccountInformation = $newAccountResponseText('#NewAccount-NewAccountScreen-ttlBar .gw-TitleBar--title').text().trim()
        expect(enterAccountInformation).toBe("Enter Account Information")
        return $newAccountResponseText
    }

    async newAccountCombined(context: APIRequestContext, token: string, $:cheerio.CheerioAPI){
       return await this.newAccountValidation(await this.newAccountAction(context, token, $))
    }
}
import * as cheerio from 'cheerio'
import { APIRequestContext, APIResponse, expect } from '@playwright/test'
import { getFormKey } from 'tests/getFormKey'
import { relativePath } from 'tests/ID-Extraction.test'
import { getEventSource } from 'src/utilities/eventSource'
import Logindata from 'src/utilities/Logindata.json'

export class ACOrganizations {

    private organizationNameKey!: string

    // Provide the value "Enigma" to the field and click on Search Button
    private async organizationNameSearchAction($: cheerio.CheerioAPI, context: APIRequestContext, token: string): Promise<APIResponse>{

        // Extracting the required key and event Source for field Organization Name
        this.organizationNameKey = getFormKey('Organization Name', $)
        const organizationSearchEventSource = getEventSource('Search', $)

        const organizationSearchResponse = await context.post(relativePath, {
            form : {
                [this.organizationNameKey]: Logindata.Org_name,
                csrfToken: token,
                eventSource: organizationSearchEventSource
            }
        })

        return organizationSearchResponse
    }

    // Validation(Search Results Panel should appear with one record which has the Organization Name as Enigma Fire and Casualty)
    private async organizationNameSearchValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $organizationSearchResponseText = cheerio.load(await response.text())
        const select = $organizationSearchResponseText("[aria-label='Select']").text().trim()
        expect(select).toBe("Select")
        return $organizationSearchResponseText
    }

    // Combined
    async organizationNameSearchCombined($: cheerio.CheerioAPI, context: APIRequestContext, token: string): Promise<cheerio.CheerioAPI>{
        return await this.organizationNameSearchValidation(await this.organizationNameSearchAction($, context, token))
    }

    // Click on Select Button(will be navigated back to Create Account Screen)
    private async selectOrganizationAction($: cheerio.CheerioAPI, context: APIRequestContext, token: string): Promise<APIResponse> {
        // Event Source Key Extraction
        const selectActionEventSource = getEventSource('Select', $)

        const selectResponse = await context.post(relativePath, {
            form : {
                [this.organizationNameKey]: Logindata.Org_name,
                csrfToken: token,
                eventSource: selectActionEventSource
            }
        })
        return selectResponse
    }

    // Validation (Organization field should contain the value "Enigma Fire and Casualty")
    private async selectOrganizationValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $selectResponseText= cheerio.load(await response.text())
        const organizationFieldValue = $selectResponseText("input[name='CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer']").attr('value')
        expect(organizationFieldValue).toBe("Enigma Fire & Casualty")
        return $selectResponseText
    }

    // Combined
    async selectOrganizationCombined($: cheerio.CheerioAPI, context: APIRequestContext, token: string): Promise<cheerio.CheerioAPI> {
       return await this.selectOrganizationValidation(await this.selectOrganizationAction($, context, token))
    }
}
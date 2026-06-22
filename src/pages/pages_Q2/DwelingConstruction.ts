import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'
export class DwellingConstruction extends BaseClass {

    // Action: Just click next in Dwelling Construction screen
    private async clickNextToCoveragesScreenAction(): Promise<APIResponse> {
        const nextButtonResponse = await this.apiContext.post(this.endpoint, {
            form : {
                csrfToken: this.csrftoken2!,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        })
        return nextButtonResponse
    }

    // Validation: Should navigate to Coverages screen
    private async clickNextToCoveragesScreenValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $nextButtonResponseText = cheerio.load(await response.text())
        const coveragesScreenTitle = $nextButtonResponseText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(coveragesScreenTitle).toContain("Coverages")
        return $nextButtonResponseText
    } 

    // Combined:
    async clickNextToCoveragesScreenCombined() {
        const  $nextButtonResponseText = await this.clickNextToCoveragesScreenValidation(await this.clickNextToCoveragesScreenAction())
        return $nextButtonResponseText
    }
}
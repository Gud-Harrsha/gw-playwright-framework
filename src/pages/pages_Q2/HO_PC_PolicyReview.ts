import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'

export class HO_PC_PolicyReview extends BaseClass {

    // Action: click on Quote button
    private async clickOnQuoteAction(): Promise<APIResponse> {
        const quoteButtonResponse = await this.apiContext.post(this.endpoint, {
            form : {
                csrfToken: this.csrftoken2,
                eventSource: 'PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-Quote_act'
            }
        })
        return quoteButtonResponse
    }

    // Validation: Must navigate to Quote screen
    private async clickOnQuoteValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $quoteButtonResponseText = cheerio.load(await response.text())
        const quoteTitle = $quoteButtonResponseText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(quoteTitle).toContain("Quote")
        return $quoteButtonResponseText
    }

    // Combined
    async clickOnQuoteCombined(): Promise<cheerio.CheerioAPI>{
        const $quoteButtonResponseText = await this.clickOnQuoteValidation(await this.clickOnQuoteAction())
        return $quoteButtonResponseText
    }


}
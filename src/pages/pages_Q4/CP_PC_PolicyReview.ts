import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'

export class CP_PC_PolicyReview extends BaseClass {

    // Action: In Policy Review screen, click on Rate
    private async clickRateToQuoteScreenAction(): Promise<APIResponse> {
        const rateResponse = this.apiContext.post(this.endpoint, {
            form : {
                 csrfToken: this.csrftoken2,
                eventSource: 'PolicyChangeWizard-PolicyChangeWizard_DifferencesScreen-JobWizardToolbarButtonSet-QuoteTypeToolbarButtonSet-Rate_act'
            }
        })
        return rateResponse
    }

    // Validation: Should navigate to quote screen
    private async quoteScreenValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $quoteText = cheerio.load(await response.text())
        const quoteScreenTitle = $quoteText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(quoteScreenTitle).toContain("Quote")
        return $quoteText
    }

    // Combined
    async clickRateToQuoteScreenCombined() {
        return await this.quoteScreenValidation(await this.clickRateToQuoteScreenAction())
    }
}
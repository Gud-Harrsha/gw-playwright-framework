import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'

export class CP_PC_Blankets extends BaseClass {

    // Action: In Blankets screen, click next 
    private async clickOnNextToModifiersScreenAction(): Promise<APIResponse> {
        const nextResponse = this.apiContext.post(this.endpoint, {
            form : {
                csrfToken: this.csrftoken2,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        })
        return nextResponse
    }

    // Validation: Should navigate to Modifiers screen
    private async ModifiersScreenValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $nextText = cheerio.load(await response.text())
        const modifiersTitle = $nextText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(modifiersTitle).toContain("Modifiers")
        return $nextText
    }

    // Combined
    async clickOnNextToModifiersScreenCombined() {
        return await this.ModifiersScreenValidation(await this.clickOnNextToModifiersScreenAction())
    }
}
import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'

export class CP_BuildingsAndLocations extends BaseClass{

    // Action 1: Click on Building 1 hyperlink
    private async clickOnBuildingAction(): Promise<APIResponse> {
        const clickOnBuildingResponse = this.apiContext.post(this.endpoint, {
            form : {
                csrfToken: this.csrftoken2,
                eventSource: 'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-CPBuildingsScreen-CPBuildingsAndLocationsLV-0-0-BuildingDescription_act'
            }
        })
        return clickOnBuildingResponse
    }

    // Validation 1: Should navigate to Building #1 screen
    private async building1Validation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $building1Text = cheerio.load(await response.text())
        const building1Title = $building1Text('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(building1Title).toContain("1: Building # 1")
        return $building1Text
    }

    // Combination 1
    async clickOnBuildingCombined(): Promise<cheerio.CheerioAPI> {
        const $building1Text = await this.building1Validation(await this.clickOnBuildingAction())
        return $building1Text
    }

    // Action 2: After updating the building (by adding Business Personal Property Coverage), click on OK
    private async clickOnNextToBlanketsAction(): Promise<APIResponse> {
        const nextResponse = this.apiContext.post(this.endpoint, {
            form : {
                csrfToken: this.csrftoken2,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        })
        return nextResponse
    }

    // Validation 2: Should navigate to Blankets screen
    private async blanketsScreenValidation(response: APIResponse) {
        const $nextText = cheerio.load(await response.text())
        const blanketsTitle = $nextText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(blanketsTitle).toContain("Blankets")
    }

    // Combined 2: 
    async clickOnNextToBlanketsCombined() {
        await this.blanketsScreenValidation(await this.clickOnNextToBlanketsAction())
    }
}
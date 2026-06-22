import { BaseClass } from "src/utilities/baseClass";
import { NewBuilding } from "./details";
import { Coverages } from "./coverages";
import Logindata from "src/utilities/Logindata.json";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'

export class BuildingsAndLocations extends BaseClass{
    async addBuilding(){
        const addBuildingDetailsObj = new NewBuilding()
        const addBuildingCoveragesObj = new Coverages()

        const building_1 = Logindata.Buildings.Building_1
        const building_2 = Logindata.Buildings.Building_2
        const building_3 = Logindata.Buildings.Building_3

        const buildings = [building_1, building_2, building_3]
        
        for(let building of buildings) {
            const $new = await addBuildingDetailsObj.allmethods(building)
            await addBuildingCoveragesObj.okAV($new, building)
        }
    }

    // Action: After 3 buildings are added, just click Next and navigate to Blankets screen
    private async next(): Promise<APIResponse> {
        const nextResponse = this.apiContext.post(this.endpoint, {
            form : {
                csrfToken: this.csrftoken2,
                eventSource: 'SubmissionWizard-Next_act'
            }
        })
        return nextResponse
    }

    // Validation: Make sure you are navigating to Blankets screen
    private async nextValidation(response: APIResponse) {
        const $nextText = cheerio.load(await response.text())
        const blanketsValid = $nextText('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-CPBlanketScreen-ttlBar .gw-TitleBar--title').text()
        expect(blanketsValid).toContain("Blankets")
    }

    // Combined
    async nextAV() {
        await this.nextValidation(await this.next())
    }

    // Calling all methods using a single method(Navigating to Blankets screen)
    async blankets() {
        await this.addBuilding()
        await this.nextAV()
    }
}
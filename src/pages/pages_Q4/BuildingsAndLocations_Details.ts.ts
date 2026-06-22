import { BaseClass } from "src/utilities/baseClass";
import * as cheerio from 'cheerio'
import { APIResponse, expect } from '@playwright/test';

export class BuildingsAndLocations_Details extends BaseClass{

    private location!: string
    private propertyClassCode!: string
    private coverageForm!: string
    private rateType!: string

    // Action: Click on Coverages tab in Building 1 screen
    private async clickOnCoveragesAction(): Promise<APIResponse> {
        const coveragesResponse = this.apiContext.post(this.endpoint, {
            form : {
               'CPBuildingPopup-DetailsDV-BuildingLocation': this.location!,
                'CPBuildingPopup-DetailsDV-ClassCode': this.propertyClassCode!,
                'CPBuildingPopup-DetailsDV-CoverageForm':this. coverageForm!,
                'CPBuildingPopup-DetailsDV-RateType': this.rateType!,
                'CPBuildingPopup-DetailsDV-HeatingBoilerOnPremises': false,
                csrfToken: this.csrftoken2,
                eventSource: 'CPBuildingPopup-BuildingCoveragesTab_act' 
            }
        })
        return coveragesResponse
    }

    // Validation:
    private async clickOnCovergaesValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $coveragesText = cheerio.load(await response.text())
        const coveragesValid = $coveragesText("[aria-label='Add Coverages']").text()
        expect(coveragesValid).toContain("Add Coverages")
        return $coveragesText
    }
    // Combined:
    async clickOnCoveragesCombined($: cheerio.CheerioAPI) {

        // Extracting the values of fields
        this.location = $("select[name='CPBuildingPopup-DetailsDV-BuildingLocation'] option:selected").attr('value')!
        this.propertyClassCode = $('input[name="CPBuildingPopup-DetailsDV-ClassCode"]').attr('value')!;
        console.log("propertyClassCode: ", this.propertyClassCode);
        this.coverageForm = $('select[name="CPBuildingPopup-DetailsDV-CoverageForm"] option:selected').attr('value')!;
        console.log("coverageForm :", this.coverageForm);
        this.rateType = $('select[name="CPBuildingPopup-DetailsDV-RateType"] option:selected').attr('value')!;

        const $coveragesText = await this.clickOnCovergaesValidation(await this.clickOnCoveragesAction())
        return $coveragesText
    }
}
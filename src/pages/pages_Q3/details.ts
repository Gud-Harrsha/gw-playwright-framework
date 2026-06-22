import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test'
import * as cheerio from 'cheerio'
import Logindata from 'src/utilities/Logindata.json'

export class NewBuilding extends BaseClass{

    private coverageForm!: string
    private boilerOnPremises!: boolean
    private propertyClassCode!: string
    private classCodeSearchValue!: string
    // Action: Click on new Building in Buildings and Locations screen
    private async newBuilding(): Promise<APIResponse> {
        const newBuildingResponse = await this.apiContext.post(this.endpoint, {
            form : {
                csrfToken: this.csrftoken2,
                eventSource: 'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-CPBuildingsScreen-CPBuildingsAndLocationsLV-0-Actions-AddBuilding-AddNewBuilding_act'
            }
        })
        return newBuildingResponse
    }

    // Validation: New Building Screen Validation
    private async newBuildingValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $newBuilding = cheerio.load(await response.text())
        const newBuildingValid = $newBuilding('#CPBuildingPopup-ttlBar .gw-TitleBar--title').text()
        expect(newBuildingValid).toContain("New Building")
        return $newBuilding
    }

    // Combined 1: 
    async newBuildingAV(building: any) {

        const $newBuilding = await this.newBuildingValidation(await this.newBuilding())
        // Extracting the required fields present in New Building screen
        const coverageFormValues = $newBuilding("select[name='CPBuildingPopup-DetailsDV-CoverageForm'] option")
        for(let val of coverageFormValues){
            if($newBuilding(val).text() === building.coverageForm)
                this.coverageForm = $newBuilding(val).attr('value')!}

        this.boilerOnPremises = $newBuilding("input[name='CPBuildingPopup-DetailsDV-HeatingBoilerOnPremises'][checked]").text() === 'Yes'? true : false
        return $newBuilding
    }

    // Action: Click on Property Class code field's search bar 
    private async propertyClassCodeSearch(rateType: string, heatingBoiler: boolean): Promise<APIResponse> {
        const searchResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'CPBuildingPopup-DetailsDV-RateType': rateType,
                'CPBuildingPopup-DetailsDV-HeatingBoilerOnPremises': heatingBoiler,
                csrfToken: this.csrftoken2,
                eventSource: 'CPBuildingPopup-DetailsDV-ClassCode-SelectClassCode_act'
            }
        })
        return searchResponse
    }

    // Validation: Make sure you are landing in Class Code Search screen
    private async propertyClassCodeSearchValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $searchText = cheerio.load(await response.text())
        const propertyClassCodeSearchValid = $searchText('#CPClassCodeSearchPopup-CPClassCodeSearchScreen-ttlBar .gw-TitleBar--title').text()
        expect(propertyClassCodeSearchValid).toContain("Class Code Search")
        return $searchText
    }

    // Combined 2
    async propertyClassCodeSearchAV(building: any) {
        const $searchText = await this.propertyClassCodeSearchValidation(await this.propertyClassCodeSearch(building.rateType, this.boilerOnPremises))
        const classCodeSearchValues = $searchText("div[id^='CPClassCodeSearchPopup-CPClassCodeSearchScreen-ClassCodeSearchResultsLV-'][id$='-Code']")
        for (let val of classCodeSearchValues){
            if($searchText(val).text() === building.propertyClassCode)
                this.classCodeSearchValue = $searchText(val).attr('id')?.split('-')[3]!
        }
    }

    // Action 3: select a class code in classcode search screen
    private async selectAction(): Promise<APIResponse> {
        const selectResponse = await this.apiContext.post(this.endpoint, {
            form : {
                csrfToken: this.csrftoken2,
                eventSource: `CPClassCodeSearchPopup-CPClassCodeSearchScreen-ClassCodeSearchResultsLV-${this.classCodeSearchValue}-_Select_act`
            }
        })
        return selectResponse
    }

    // Validation 3: Should land back in New Building's details tab
    private async selectValidation(response: APIResponse, building: any): Promise<cheerio.CheerioAPI> {
        const $selectText = cheerio.load(await response.text())
        this.propertyClassCode = $selectText("input[name='CPBuildingPopup-DetailsDV-ClassCode']").attr('value')!
        expect(this.propertyClassCode).toContain(building.propertyClassCode)
        return $selectText
    }

    // Combined 3:
    async selectAV(building: any) {
        await this.selectValidation(await this.selectAction(), building)
    }

    // Action 4: Click on Coverage Form
    private async coverageFormSelectionAction(building: any): Promise<APIResponse> {
        const coverageFormResponse = await this.apiContext.post(this.endpoint, {
            form: {
                'CPBuildingPopup-DetailsDV-ClassCode': building.propertyClassCode,
                'CPBuildingPopup-DetailsDV-CoverageForm': this.coverageForm,
                'CPBuildingPopup-DetailsDV-RateType': building.rateType,
                'CPBuildingPopup-DetailsDV-HeatingBoilerOnPremises': this.boilerOnPremises,
                csrfToken: this.csrftoken2,
                eventSource: '_refresh_',
                pocTrigger: 'CPBuildingPopup-DetailsDV-CoverageForm'
            }
        })
        return coverageFormResponse
    }

    // Validation 4: Coverage Form field value must be updated to "Building and Personal Property"
    private async coverageFormSelectionValidation(response: APIResponse, building: any): Promise<cheerio.CheerioAPI> {
        const $coverageFormText = cheerio.load(await response.text())
        const coverageFormValid = $coverageFormText("select[name='CPBuildingPopup-DetailsDV-CoverageForm'] option:selected").text()
        expect(coverageFormValid).toContain(Logindata.Buildings.Building_1.coverageForm)
        return $coverageFormText
    }

    // Combined 4
    async coverageFormSelectionAV(building: any) {
        await this.coverageFormSelectionValidation(await this.coverageFormSelectionAction(building), building)
    }

    
    // Action 5: Click on Coverages Tab in the New Building screen
    private async selectCoveragesAction(building: any): Promise <APIResponse> {
        const coverages = await this.apiContext.post(this.endpoint, {
            form : {
                'CPBuildingPopup-DetailsDV-ClassCode': building.propertyClassCode,
                'CPBuildingPopup-DetailsDV-CoverageForm': this.coverageForm,
                'CPBuildingPopup-DetailsDV-RateType': building.rateType,
                'CPBuildingPopup-DetailsDV-HeatingBoilerOnPremises': this.boilerOnPremises,
                csrfToken: this.csrftoken2,
                eventSource: 'CPBuildingPopup-BuildingCoveragesTab_act'
            }
        })
        return coverages
    }

    // Validation 5: Should land in Coverages tab
    private async selectCoveragesValidation(response: APIResponse): Promise <cheerio.CheerioAPI> {
        const $coveragesText = cheerio.load(await response.text())
        const covaeragesValid = $coveragesText('#CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup .gw-InputGroup--header--label').text()
        expect(covaeragesValid).toContain("Building Coverage")
        return $coveragesText
    }

    // Combined 5
    async selectCoveragesAV(building: any) {
        const $coveragesText = await this.selectCoveragesValidation(await this.selectCoveragesAction(building))
        return $coveragesText
    }
    // Method to call all combined methods
    async allmethods(building: any) {
        await this.newBuildingAV(building)
        await this.propertyClassCodeSearchAV(building)
        await this.selectAV(building)
        await this.coverageFormSelectionAV(building)
        const $ = await this.selectCoveragesAV(building)
        return $
    }
}
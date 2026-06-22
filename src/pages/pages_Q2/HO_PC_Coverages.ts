import { BaseClass } from "src/utilities/baseClass";
import * as cheerio from 'cheerio'
import { APIResponse, expect } from '@playwright/test';
import Logindata from 'src/utilities/Logindata.json'

export class HO_PC_Coverages extends BaseClass {

    // Variables declaration
    private covAlimit!: string
    private valuationMethod!: string
    private coInsurance!: string
    private covBLimitPct!: string
    private covCLimitPct!: string
    private valuationMethod1!: string
    private selfStorageUnits!: string
    private propertyAtOtherResidence!: string
    private covDLimitPct!: string
    private prohibitedUse!: string
    private allPerils!: string
    private covELimit!: string
    private covFLimit!: string
    private updatedcovAlimit!: number

    // Action 1: Increase the Coverage A Dwelling limit by 20%
    private async increaseDwellingCoverageAction(): Promise<APIResponse> {
        const dwellingResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit' : this.updatedcovAlimit,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod' : this.valuationMethod,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance' : this.coInsurance,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit' : this.covBLimitPct,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit' : this.covCLimitPct,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod' : this.valuationMethod1,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits' :this.selfStorageUnits,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence' : this.propertyAtOtherResidence,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox' :'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit' : this.covDLimitPct,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent' : 'false',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse' : this.prohibitedUse,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : this.allPerils,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : this.covELimit,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : this.covFLimit,
                csrfToken: this.csrftoken2,
                eventSource: '_refresh_'
            }
        })
        return dwellingResponse
    }

    // Validation 1: Value of Coverage A Dwelling limit should be 24000
    private async increaseDwellingCoverageValidation(response: APIResponse){
        const $dwellingResponseText = cheerio.load(await response.text())
        const dwellingLimitValue = $dwellingResponseText("input[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit']").attr('value');
        const dwellingLimit = Number(dwellingLimitValue!.replace(/,/g, ''))
        console.log("dwellingLimit: ", dwellingLimit)
        expect(dwellingLimit).toBe(this.updatedcovAlimit)
    }

    // Combined 1
    async increaseDwellingCoverageCombined() {
        await this.increaseDwellingCoverageValidation(await this.increaseDwellingCoverageAction())
    }

    // Action 2: Click Next
    private async clickNextToModifiersScreenAction(): Promise<APIResponse> {
        const nextButtonResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit' : this.updatedcovAlimit,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod' : this.valuationMethod,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance' : this.coInsurance,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit' : this.covBLimitPct,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit' : this.covCLimitPct,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod' : this.valuationMethod1,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits' :this.selfStorageUnits,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence' : this.propertyAtOtherResidence,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-_checkbox' :'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit' : this.covDLimitPct,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLossOfRent' : 'false',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse' : this.prohibitedUse,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : this.allPerils,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : this.covELimit,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-BooleanTermInput' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput' : this.covFLimit,
                csrfToken: this.csrftoken2,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        })
        return nextButtonResponse
    }

    // Validation 2: Must navigate to Modifiers screen
    private async clickNextToModifiersScreenValidation(response: APIResponse) {
        const $nextButtonResponseText = cheerio.load(await response.text())
        const modifiersTitle = $nextButtonResponseText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(modifiersTitle).toContain("Modifiers")
    }

    // Combined 2:
    async clickNextToModifiersScreenCombined() {
        await this.clickNextToModifiersScreenValidation(await this.clickNextToModifiersScreenAction())
    }
    
    // Combined:
    async updateDwellingCoverageAndClickNextToModifiersScreenCombined($: cheerio.CheerioAPI) {

        // Extracting the fields with default values
        this.covAlimit = $("input[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovALimit']").attr('value')!;
        console.log("Coverage A Limit: ", this.covAlimit)
        this.valuationMethod = $("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovAValuationMethod'] option:selected").attr('value')!;
        this.coInsurance = $("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-HOPCovACoinsurance'] option:selected").attr('value')!;
        this.covBLimitPct = $("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-HOPCovBLimit'] option:selected").attr('value')!;
        this.covCLimitPct = $("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCLimit'] option:selected").attr('value')!;
        this.valuationMethod1 = $("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCValuationMethod'] option:selected").attr('value')!;
        this.selfStorageUnits = $("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCSelfStorageUnits'] option:selected").attr('value')!;
        this.propertyAtOtherResidence = $("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-2-CoverageInputSet-CovPatternInputGroup-HOPCovCOtherResidence'] option:selected").attr('value')!;
        this.covDLimitPct = $("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDLimit'] option:selected").attr('value')!;
        this.prohibitedUse = $("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-3-CoverageInputSet-CovPatternInputGroup-HOPCovDProhibitedUse'] option:selected").attr('value')!;
        this.allPerils = $("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-dwellingCoveragePatternIterator-4-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput'] option:selected").attr('value')!;
        this.covELimit = $("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput'] option:selected").attr('value')!;
        this.covFLimit = $("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPCoveragesScreen-HOPMainCoveragesPanelSet-liabilityCoveragePatternIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-OptionTermInput'] option:selected").attr('value')!;
        this.updatedcovAlimit = Number(this.covAlimit.replace(/,/g, '')) + Number(this.covAlimit.replace(/,/g, '')) * (20/100)
        console.log("Updated Coverage A Limit: ", this.updatedcovAlimit)
        await this.increaseDwellingCoverageCombined()
        await this.clickNextToModifiersScreenCombined()        
    }
}
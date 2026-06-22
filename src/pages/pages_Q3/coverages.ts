import { APIResponse, expect } from '@playwright/test';
import { BaseClass } from 'src/utilities/baseClass';
import * as cheerio from 'cheerio'
import Logindata from 'src/utilities/Logindata.json'

export class Coverages extends BaseClass{

    private coverageForm!: string
    private boilerOnPremises!: boolean

    private coverageCheckbox!: boolean
    private limit!: string
    private causeOfLoss!: string
    private excludeVandalism!: boolean
    private excludeSprinkler!: boolean
    private deductible!: string
    private windDeductible!: string
    private valuationMethod!: string
    private coInsurance!: string
    private autoIncrease!: string 

    private businessPersonalPropertyCheckBox!: boolean
    private businessPersonalPropertyLimit!: string
    private businessPersonalPropertyCauseOfLoss!: string
    private businessPersonalPropertyExcludeVandalism!: boolean
    private businessPersonalPropertyExcludeSprinkler!: boolean
    private businessPersonalPropertyDeductible!: string
    private businessPersonalPropertyWindDeductible!: string
    private businessPersonalPropertyValuationMethod!: string
    private businessPersonalPropertyCoInsurance!: string
    private businessPersonalPropertyReportingForm!: string

    private businessIncomeCheckBox!: boolean
    private businessIncomeLimitNotMfgOrrental!: string
    private businessIncomeCauseOfLoss!: string
    private businessIncomeCoInsurance!: string
    private businessIncomeWaitingPeriod!: string
    private businessIncomePeriodOfCoverage!: string
    
    private extraExpenseCheckbox!: boolean
    private extraExpenseLimit!: string
    private extraExpenseMonthlyLimit!: string 

    // Action 1: Providing a value to the Income Limit - Not Mfg or Rental and click on OK Button
    private async ok(): Promise<APIResponse> {

        // console.log("businessIncomeLimitNotMfgOrrental: ", this.businessIncomeLimitNotMfgOrrental)

        const okResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : this.coverageCheckbox,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovLimit-CovTermDirectInputSet-DirectTermInput' : this.limit,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCauseOfLoss' : this.causeOfLoss,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovExcludeVandalism' : this.excludeVandalism,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovExcludeSprinkler' : this.excludeSprinkler,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovDeductible' : this.deductible,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovWindDeductible' : this.windDeductible,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovValuationMethod' : this.valuationMethod,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCoinsurance' : this.coInsurance,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovAutoIncrease' : this.autoIncrease,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : this.businessPersonalPropertyCheckBox,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovLimit-CovTermDirectInputSet-DirectTermInput' : this.businessPersonalPropertyLimit,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovCauseOfLoss' : this.businessPersonalPropertyCauseOfLoss,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovExcludeVandalism' : this.businessPersonalPropertyExcludeVandalism,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovExcludeSprinkler' : this.businessPersonalPropertyExcludeSprinkler,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovDeductible' : this.businessPersonalPropertyDeductible!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovWindDeductible' : this.businessPersonalPropertyWindDeductible,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPValuationMethod' : this.businessPersonalPropertyValuationMethod,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovCoinsurance' : this.businessPersonalPropertyCoInsurance,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovReportingForm' : this.businessPersonalPropertyReportingForm,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : this.businessIncomeCheckBox,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput' : this.businessIncomeLimitNotMfgOrrental,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-3-CovTermInputSet-TypekeyTermInput' : this.businessIncomeCauseOfLoss,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-4-CovTermInputSet-OptionTermInput' : this.businessIncomeCoInsurance,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-5-CovTermInputSet-OptionTermInput' : this.businessIncomeWaitingPeriod,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-6-CovTermInputSet-OptionTermInput' : this.businessIncomePeriodOfCoverage,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : this.extraExpenseCheckbox,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput' : this.extraExpenseLimit,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-PackageTermInput' : this.extraExpenseMonthlyLimit,
                csrfToken : this.csrftoken2,
                eventSource : 'CPBuildingPopup-Update_act'
            }
        })
        return okResponse
    }
        
    // Validation 1: Should navigate to Buildings and Locations Screen
    private async okValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $okText = cheerio.load(await response.text())
        const buildingsAndLocationsValid = $okText('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-CPBuildingsScreen-ttlBar .gw-TitleBar--title').text()
        expect(buildingsAndLocationsValid).toContain("Buildings and Locations")
        return $okText
    }
    // Combined
    async okAV($: cheerio.CheerioAPI, building: any): Promise<cheerio.CheerioAPI> {
    // Extracting the required fields

        // Building Coverage
        const buildingCoverageCheckbox = $("input[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox']").attr('value')!
        this.coverageCheckbox = buildingCoverageCheckbox === "true"
        this.limit = $("input[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovLimit-CovTermDirectInputSet-DirectTermInput']").attr('value')!
        console.log("limit: ", this.limit)
        this.causeOfLoss = $("select[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCauseOfLoss'] option:selected").attr('value')!
        this.excludeVandalism = $("input[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovExcludeVandalism']").text() === 'Yes'? true : false
        this.excludeSprinkler = $("input[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovExcludeSprinkler']").text() === 'Yes'? true : false
        this.deductible = $("select[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovDeductible'] option:selected").attr('value')!
        this.windDeductible = $("select[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovWindDeductible'] option:selected").attr('value')!
        this.valuationMethod = $("select[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovValuationMethod'] option:selected").attr('value')!
        this.coInsurance = $("select[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCoinsurance'] option:selected").attr('value')!
        this.autoIncrease = $("select[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovAutoIncrease'] option:selected").attr('value')!

        // Business Personal Property Coverage
        const businessPersonalPropertyCheckBox = $("input[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox']").attr('value')
        this.businessPersonalPropertyCheckBox = businessPersonalPropertyCheckBox === "true"
        this.businessPersonalPropertyLimit = $("input[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovLimit-CovTermDirectInputSet-DirectTermInput']").attr('value')!
        this.businessPersonalPropertyCauseOfLoss = $("select[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovCauseOfLoss'] option:selected").attr('value')!
        const businessPersonalPropertyExcludeVandalism = $("input[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovExcludeVandalism']").attr('value')
        this.businessPersonalPropertyExcludeVandalism = businessPersonalPropertyExcludeVandalism === "true"
        const businessPersonalPropertyExcludeSprinkler = $("input[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovExcludeSprinkler']").attr('value')
        this.businessPersonalPropertyExcludeSprinkler = businessPersonalPropertyExcludeSprinkler === "true"
        this.businessPersonalPropertyDeductible = $("select[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovDeductible'] option:selected").attr('value')!
        this.businessPersonalPropertyWindDeductible = $("select[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovWindDeductible'] option:selected").attr('value')!
        this.businessPersonalPropertyValuationMethod = $("select[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPValuationMethod'] option:selected").attr('value')!
        this.businessPersonalPropertyCoInsurance = $("select[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovCoinsurance'] option:selected").attr('value')!
        this.businessPersonalPropertyReportingForm = $("select[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovReportingForm'] option:selected").attr('value')!
    
        // Business Income Coverage
        const businessIncomeCheckBox = $("input[name='CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox']").attr('value')
        this.businessIncomeCheckBox = businessIncomeCheckBox === "true"
        this.businessIncomeLimitNotMfgOrrental = building.businessIncomeCoverageIncomeLimitNotMfgOrRental!
        this.businessIncomeCauseOfLoss = $("select[name='CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-3-CovTermInputSet-TypekeyTermInput'] option:selected").attr('value')!
        this.businessIncomeCoInsurance = $("select[name='CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-4-CovTermInputSet-OptionTermInput'] option:selected").attr('value')!
        this.businessIncomeWaitingPeriod = $("select[name='CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-5-CovTermInputSet-OptionTermInput'] option:selected").attr('value')!
        this.businessIncomePeriodOfCoverage = $("select[name='CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-6-CovTermInputSet-OptionTermInput'] option:selected").attr('value')!

        // Extra Expense Coverage
        const extraExpenseCheckBox = $("input[name='CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox']").attr('value')
        this.extraExpenseCheckbox = extraExpenseCheckBox === "true"
        this.extraExpenseLimit = $("input[name='CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput']").attr('value')!
        this.extraExpenseMonthlyLimit = $("select[name='CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-PackageTermInput'] option:selected").attr('value')!

        return await this.okValidation(await this.ok())
    }
}

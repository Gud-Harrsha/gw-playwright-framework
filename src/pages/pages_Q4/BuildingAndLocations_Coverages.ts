import * as cheerio from 'cheerio'
import { APIResponse, expect } from '@playwright/test'
import { BaseClass } from 'src/utilities/baseClass'
import Logindata from 'src/utilities/Logindata.json'


export class BuildingsAndLocations_Coverages extends BaseClass{

    // Building Coverage variables
    private limit!: string
    private causeOfLoss!: string
    private deductible!: string
    private windDeductible!: string
    private valuationMethod!: string
    private coInsurance!: string
    private autoIncrease!: string

    // Business Income Coverage Variables
    private incomeLimit!: string
    private businessIncomeCoverageCauseOfLoss!: string
    private businessIncomeCoverageCoInsurance!: string
    private businessIncomeCoveragewaitingPeriod!: string
    private businessIncomeCoveragePeriodOfCoverage!: string

    // Extra Expense Covergae variables
    private extraExpenseCoverageLimit!: string
    private extraExpenseCoverageMonthlyLimit!: string

    // Action 1: Adding Business Personal Property Coverage
    private async addingBusinessPersonalPropertyCoverageAction(): Promise<APIResponse> {
        const addingBusinessPersonalPropertyCoverageResponse = this.apiContext.post(this.endpoint, {
            form : {
               'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox': true,
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovLimit-CovTermDirectInputSet-DirectTermInput' : this.limit!,
             'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCauseOfLoss' : this.causeOfLoss!,
             'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovExcludeVandalism' : 'false',
             'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovExcludeSprinkler' : 'false',
            'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovDeductible' : this.deductible!,
             'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovWindDeductible' : this.windDeductible!,
             'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovValuationMethod' : this.valuationMethod!,
             'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCoinsurance' : this.coInsurance!,
             'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovAutoIncrease' : this.autoIncrease!,
             'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
             'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
             'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput' : this.incomeLimit!,
             'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-3-CovTermInputSet-TypekeyTermInput' : this.businessIncomeCoverageCauseOfLoss!,
             'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-4-CovTermInputSet-OptionTermInput' : this.businessIncomeCoverageCoInsurance,
             'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-5-CovTermInputSet-OptionTermInput' : this.businessIncomeCoveragewaitingPeriod,
             'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-6-CovTermInputSet-OptionTermInput' : this.businessIncomeCoveragePeriodOfCoverage,
             'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
             'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput' : this.extraExpenseCoverageLimit!,
             'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-PackageTermInput' : this.extraExpenseCoverageMonthlyLimit!,
             csrfToken: this.csrftoken2,
             eventSource: '_refresh_'
            }
        })
        return addingBusinessPersonalPropertyCoverageResponse
    }

    // Validation 1: The checkbox should be ticked for Business Personal Property Coverage
    private async addingBusinessPersonalPropertyCoverageValidation(response: APIResponse) {
        const $addingBusinessPersonalPropertyCoverageText = cheerio.load(await response.text())
        const checkboxValidation = $addingBusinessPersonalPropertyCoverageText("input[name='CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox']").attr('value')
        const checkboxValue = checkboxValidation === "true"
        expect(checkboxValue).toBe(true)
    }

    // Combined 1
    async addingBusinessPersonalPropertyCoverageCombined($: cheerio.CheerioAPI) {

        // Extracting the field values in the Coverages tab

        // Extracting the values of fields in Building Coverage 
        this.limit = $('input[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovLimit-CovTermDirectInputSet-DirectTermInput"]').attr('value')!;
        console.log("limit: ", this.limit);
        this.causeOfLoss = $('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCauseOfLoss"] option:selected').attr('value')!;
        console.log("causeOfLoss: ", this.causeOfLoss);
        this.deductible = $('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovDeductible"] option:selected').attr('value')!;
        console.log("deductible: ", this.deductible);
        this.windDeductible = $('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovWindDeductible"] option:selected').attr('value')!;
        console.log("windeductible: ", this.windDeductible);
        this.valuationMethod = $('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovValuationMethod"] option:selected').attr('value')!;
        console.log("valuationMethod: ", this.valuationMethod);
        this.coInsurance = $('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCoinsurance"] option:selected').attr('value')!;
        console.log("coInsurance: ", this.coInsurance);
        this.autoIncrease = $('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovAutoIncrease"] option:selected').attr('value')!;
        console.log("autoIncrease: ", this.autoIncrease);

        // Extracting the values of fields in Business Income Coverage
        this.incomeLimit = $('input[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput"]').attr('value')!;
        console.log("incomeLimit: ", this.incomeLimit);
        this.businessIncomeCoverageCauseOfLoss = $('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-3-CovTermInputSet-TypekeyTermInput"] option:selected').attr('value')!;
        console.log("causeOfLossBIC: ", this.businessIncomeCoverageCauseOfLoss);
        this.businessIncomeCoverageCoInsurance = $('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-4-CovTermInputSet-OptionTermInput"] option:selected').attr('value')!;
        console.log("coInsuranceBIC: ", this.businessIncomeCoverageCoInsurance);
        this.businessIncomeCoveragewaitingPeriod = $('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-5-CovTermInputSet-OptionTermInput"] option:selected').attr('value')!;
        console.log("waitingPeriodBIC: ", this.businessIncomeCoveragewaitingPeriod);
        this.businessIncomeCoveragePeriodOfCoverage = $('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-6-CovTermInputSet-OptionTermInput"] option:selected').attr('value')!;
        console.log("periodOfCoverageBIC: ", this.businessIncomeCoveragePeriodOfCoverage);

        // Extracting the values of fields in Extra Expense Coverage
        this.extraExpenseCoverageLimit= $('input[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput"]').attr('value')!;
        console.log("limitEEC: ", this.extraExpenseCoverageLimit);
        this.extraExpenseCoverageMonthlyLimit = $('select[name="CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-PackageTermInput"] option:selected').attr('value')!;
        console.log("monthlyLimitEEC: ", this.extraExpenseCoverageMonthlyLimit);
    
        await this.addingBusinessPersonalPropertyCoverageValidation(await this.addingBusinessPersonalPropertyCoverageAction())
    }

    // Action 2: In building 1 screen(after Business Personal Property coverage is added), just click ok
    private async clickOnOkToUpdateBuildingAction(): Promise<APIResponse>{
        const clickOnOkResponse = this.apiContext.post(this.endpoint, {
            form : {
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovLimit-CovTermDirectInputSet-DirectTermInput' : this.limit!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCauseOfLoss' : this.causeOfLoss!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovExcludeVandalism' : 'false',
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovExcludeSprinkler' : 'false',
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovDeductible' : this.deductible!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovWindDeductible' : this.windDeductible!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovValuationMethod' : this.valuationMethod!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovCoinsurance' : this.coInsurance!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-0-CoverageInputSet-CovPatternInputGroup-CPBldgCovAutoIncrease' : this.autoIncrease!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovCauseOfLoss' : this.causeOfLoss!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovExcludeVandalism' : 'false',
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovExcludeSprinkler' : 'false',
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovDeductible' : this.deductible!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovWindDeductible' : this.windDeductible!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPValuationMethod' : this.valuationMethod!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovCoinsurance' : this.coInsurance!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-bldgAndPropIterator-1-CoverageInputSet-CovPatternInputGroup-CPBPPCovReportingForm' : Logindata.Reporting_Form,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput' : this.incomeLimit!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-3-CovTermInputSet-TypekeyTermInput' : this.businessIncomeCoverageCauseOfLoss!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-4-CovTermInputSet-OptionTermInput' : this.businessIncomeCoverageCoInsurance!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-5-CovTermInputSet-OptionTermInput' : this.businessIncomeCoveragewaitingPeriod!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-0-CoverageInputSet-CovPatternInputGroup-6-CovTermInputSet-OptionTermInput' : this.businessIncomeCoveragePeriodOfCoverage!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-_checkbox' : 'true',
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-0-CovTermInputSet-CovTermDirectInputSet-DirectTermInput' : this.extraExpenseCoverageLimit!,
                'CPBuildingPopup-CPBldgSuggestedCovDV-IncomeAndExpenseIterator-1-CoverageInputSet-CovPatternInputGroup-1-CovTermInputSet-PackageTermInput' : this.extraExpenseCoverageMonthlyLimit!,
                csrfToken: this.csrftoken2,
                eventSource: 'CPBuildingPopup-Update_act'
            }
        })
        return clickOnOkResponse
    }

    // Validation 2: Should Navigate back to Buildings and Locations screen
    private async clickOnOkToUpdateBuildingValidation(response: APIResponse) {
        const $clickOnOkText = cheerio.load(await response.text())
        const businessPersonalPropLimit = $clickOnOkText('#PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-CPBuildingsScreen-CPBuildingsAndLocationsLV-0-0-BusPersPropLimit .gw-value-readonly-wrapper').text()
        expect(businessPersonalPropLimit).toContain("10,000")
    }

    // Combined 2
    async clickOnOkToUpdateBuildingCombined() {
        await this.clickOnOkToUpdateBuildingValidation(await this.clickOnOkToUpdateBuildingAction())
    }

    // A method to call the above 2 combined methods
    async addingAndUpdatingBusinessPersonalPropertyCoverage($new3: cheerio.CheerioAPI) {
        await this.addingBusinessPersonalPropertyCoverageCombined($new3)
        await this.clickOnOkToUpdateBuildingCombined()
    }
}
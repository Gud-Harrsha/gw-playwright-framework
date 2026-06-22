import { BaseClass } from "src/utilities/baseClass";
import * as cheerio from 'cheerio'
import { APIResponse, expect } from '@playwright/test';

export class CP_PC_Modifiers extends BaseClass {

    private buildingFeatures!: string
    private employees!: string
    private management!: string
    private premisesAndEquipment!: string
    private protection!: string
    private riskElementsNotAddressedInTheClassificationPlan!: string

    // Action : Click Next in Modifiers screen
    private async clickNextToRiskAnalysisScreenAction(): Promise<APIResponse> {
        const nextResponse = this.apiContext.post(this.endpoint, {
            form : {
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-0-CreditDebit' : this.buildingFeatures,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-1-CreditDebit' : this.employees,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-2-CreditDebit': this.management,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-3-CreditDebit': this.premisesAndEquipment,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-4-CreditDebit': this.protection,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-5-CreditDebit': this.riskElementsNotAddressedInTheClassificationPlan,
                csrfToken: this.csrftoken2,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        })
        return nextResponse
    }

    // Validation: navigate to Risk Analysis Screen
    private async riskAnalysisScreenValidation(response: APIResponse) {
        const $riskAnalysisScreenText = cheerio.load(await response.text()) 
        const riskAnalysisScreenTitle = $riskAnalysisScreenText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(riskAnalysisScreenTitle).toContain("Risk Analysis")
    }

    // Combined:
    async clickNextToRiskAnalysisCombined($: cheerio.CheerioAPI) {
        
        // Extracting the values
        this.buildingFeatures = $("input[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-0-CreditDebit']").attr('value')!
        this.employees = $("input[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-1-CreditDebit']").attr('value')!
        this.management = $("input[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-2-CreditDebit']").attr('value')!
        this.premisesAndEquipment = $("input[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-3-CreditDebit']").attr('value')!
        this.protection = $("input[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-4-CreditDebit']").attr('value')!
        this.riskElementsNotAddressedInTheClassificationPlan = $("input[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-ModifiersScreen-ScheduleRateDV-0-ScheduleRateLV-5-CreditDebit']").attr('value')!

        await this.riskAnalysisScreenValidation(await this.clickNextToRiskAnalysisScreenAction())
    }
}
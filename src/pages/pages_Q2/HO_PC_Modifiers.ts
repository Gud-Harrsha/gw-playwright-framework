import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'

export class HO_PC_Modifiers extends BaseClass {

    // Action: In Modifiers screen, click Next
    private async clickNextToRiskAnalysisAction(): Promise<APIResponse> {
        const nextButtonResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-LineModifiers-HOPModifiersInputSet-0-BooleanModifier' : 'false',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-LineModifiers-HOPModifiersInputSet-1-BooleanModifier' : 'false',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-0-BooleanModifier' : 'false',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-1-BooleanModifier' : 'false',
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-2-BooleanModifier' : 'false',
                csrfToken: this.csrftoken2,
                eventSource: 'PolicyChangeWizard-Next_act' 
            }
        })
        return nextButtonResponse
    }

    // Validation: Must navigate to Risk Analysis screen
    private async clickNextToRiskAnalysisValidation(response: APIResponse) {
        const $nextButtonResponseText = cheerio.load(await response.text())
        const riskAnalysisTitle = $nextButtonResponseText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(riskAnalysisTitle).toContain("Risk Analysis")
    }

    // Combination:  
    async clickNextToRiskAnalysisCombined() {
        await this.clickNextToRiskAnalysisValidation(await this.clickNextToRiskAnalysisAction())
    }
}
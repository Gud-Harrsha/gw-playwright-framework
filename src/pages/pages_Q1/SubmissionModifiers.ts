import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'

export class SubmissionModifiers extends BaseClass {

    // Action: In Modifiers screen, click Next
    private async clickOnNextToRiskAnalysisScreenAction(): Promise<APIResponse> {
        const nextResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-LineModifiers-HOPModifiersInputSet-0-BooleanModifier': false,
                'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-LineModifiers-HOPModifiersInputSet-1-BooleanModifier': false,
                'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-0-BooleanModifier': false,
                'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-1-BooleanModifier': false,
                'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPModifiersScreen-HOPModifiersPanelSet-DwellingModifiers-HOPModifiersInputSet-2-BooleanModifier': false,
                csrfToken: this.csrftoken2,
                eventSource: 'SubmissionWizard-Next_act'
            }
        })
        return nextResponse
    }

    // Validation: Must navigate to Risk Analysis screen
    private async clickOnNextToRiskAnalysisScreenValidation(response: APIResponse){
        const $nextText = cheerio.load(await response.text())
        const extractRiskAnalysisTitle = $nextText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(extractRiskAnalysisTitle).toContain("Risk Analysis")

        // A confirmation that there are no UW issues identified
        const messageValidation = $nextText('#SubmissionWizard-Job_RiskAnalysisScreen-RiskAnalysisCV-RiskEvaluationPanelSet-NoIssuesMessage .gw-VerbatimWidget--inner').text()
        expect(messageValidation).toBe("No issues identified at this time.")
    }

    // Combined: 
    async clickOnNextToRiskAnalysisScreenCombined() {
        await this.clickOnNextToRiskAnalysisScreenValidation(await this.clickOnNextToRiskAnalysisScreenAction())
    }
}
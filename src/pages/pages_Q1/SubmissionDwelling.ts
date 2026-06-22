import { BaseClass } from "src/utilities/baseClass";
import * as cheerio from 'cheerio'
import { APIResponse, expect } from '@playwright/test';
import Logindata from 'src/utilities/Logindata.json'
import { privateDecrypt } from "node:crypto";


export class SubmissionDwelling extends BaseClass {

    // Declaring variables
    private location!: string
    private territoryCode!: string
    private fireProtectionClass!: string

    // Action: In Dwelling Screen, Click Next
    private async clickOnNextToDwellingConstructionAction(): Promise<APIResponse> {
        const nextResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-Location' : this.location,
                'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-TerritoryCodeInputSet-0-TerritoryCode' : this.territoryCode,
                'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingOccupancyInputSet-DwellingUsageType': 'primary',
                'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingOccupancyInputSet-DwellingOccupancyType': 'owner',
                'SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingProtectionInputSet-ProtectionClass' : this.fireProtectionClass,
                csrfToken : this.csrftoken2,
                eventSource: 'SubmissionWizard-Next_act'
            }
        })
        return nextResponse
    }

    // Validation: Must navigate to Dwelling Construction Screen
    private async clickOnNextToDwellingConstructionValidation(response: APIResponse) {
        const $nextText = cheerio.load(await response.text())
        const extractDwellingConstructionTitle = $nextText('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingConstructionScreen-ttlBar .gw-TitleBar--title').text().trim();
        expect(extractDwellingConstructionTitle).toBe('Dwelling Construction');
    }

    // Combined:
    async clickOnNextToDwellingConstructionCombined($: cheerio.CheerioAPI) {

        // Extracting the values:
        this.location = $('select[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-Location"] option:selected').attr('value')!;
        console.log("location: ",this.location);
        this.territoryCode = $('input[name="SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-TerritoryCodeInputSet-0-TerritoryCode"]').attr('value')!;
        console.log("territoryCode: ",this.territoryCode)
        const fireProtectionClassValues = $("select[name='SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingProtectionInputSet-ProtectionClass'] option")
        for(let val of fireProtectionClassValues){
            if($(val).text() === Logindata.sub_fireProtectionClass)
                this.fireProtectionClass = $(val).attr('value')!
        }
        console.log("fireProtectionClass: ", this.fireProtectionClass)

        await this.clickOnNextToDwellingConstructionValidation(await this.clickOnNextToDwellingConstructionAction())
    }
}
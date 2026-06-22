import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'
import Logindata from 'src/utilities/Logindata.json'

export class Dwelling extends BaseClass {

    private fireProtectionClass!: string
    private territoryCode!: string

    // Action: In Dwelling screen, click next
    private async clickNextToDwellingConstructionScreenAction(): Promise<APIResponse> {
        const nextResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-TerritoryCodeInputSet-0-TerritoryCode': this.territoryCode,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingOccupancyInputSet-DwellingUsageType': Logindata.usage,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingOccupancyInputSet-DwellingOccupancyType': Logindata.occupancy,
                'PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingProtectionInputSet-ProtectionClass': this.fireProtectionClass,
                csrfToken: this.csrftoken2,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        })
        return nextResponse
    }

    // Validation
    private async clickNextToDwellingConstructionScreenValidation(response: APIResponse) {
        const $nextButtonResponseText = cheerio.load(await response.text())
        const dwellingConstructionScreenTitle = $nextButtonResponseText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(dwellingConstructionScreenTitle).toContain("Dwelling Construction")
    }

    // Combined
    async clickNextToDwellingConstructionScreenCombined($: cheerio.CheerioAPI) {
        
        // Extracting the fields in Dwelling Screen
        this.territoryCode = $("input[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingInputSet-TerritoryCodeInputSet-0-TerritoryCode']").attr('value')!
        console.log("TerritoryCode: ", this.territoryCode)
        const fireProtectionClassValues = $("select[name='PolicyChangeWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-HOPDwellingPanelSet-HOPDwellingCV-HOPDwellingDetailsDV-HOPDwellingProtectionInputSet-ProtectionClass'] option")
        // Here all the elements are being stored
    
        for(let val of fireProtectionClassValues){
            if($(val).text() === Logindata.fpc) // Only the matched element will be extracted
                this.fireProtectionClass = $(val).attr('value')!
        }
        console.log("FIRE_PROTECTION_CLASS: ", this.fireProtectionClass) 
        
        await this.clickNextToDwellingConstructionScreenValidation(await this.clickNextToDwellingConstructionScreenAction())
    } 
}
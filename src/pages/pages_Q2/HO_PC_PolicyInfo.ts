import { BaseClass } from "src/utilities/baseClass";
import * as cheerio from 'cheerio'
import { APIResponse, expect } from '@playwright/test';
import Logindata from 'src/utilities/Logindata.json'

export class HO_PC_PolicyInfo extends BaseClass {

    private policyTermType!: string
    private policyWrittenDate!: string
    private policyRateAsOfDate!: string
    private rateAsOfdate_time!: string
    private rateAsOfDate_ampm!: string
    private producer!: string
    private producerCode!: string
    private baseState!: string

    // Action: In Policy Info screen, Click next and navigate to Buildings and Locations Screen
    private async nextToDwellingScreenAction(): Promise<APIResponse> {
        const nextToBuildingsAndLocationsResponse = await this.apiContext.post(this.endpoint, {
            form : {
                //'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-AccountInfoInputSet-IndustryCode' : Logindata.Industry_Code,
                //'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-AccountInfoInputSet-OrganizationType' : this.organizationType!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-TermType' : this.policyTermType!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate_date' : this.policyWrittenDate!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate' : this.policyWrittenDate!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_date' : this.policyRateAsOfDate!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_time' : this.rateAsOfdate_time!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_ampm' : this.rateAsOfDate_ampm!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate' : Logindata.RateAsOfDate,
                //'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-BaseState' : this.baseState!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-Producer' : this.producer!,
                'PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-ProducerCode' : this.producerCode!,
                csrfToken: this.csrftoken2,
                eventSource: 'PolicyChangeWizard-Next_act'
            }
        })
        return nextToBuildingsAndLocationsResponse
    }

    // Validation
    private async nextToDwellingScreenValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $BuildingsAndLocationsText = cheerio.load(await response.text())
        const BuildingsAndLocationsTitle = $BuildingsAndLocationsText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(BuildingsAndLocationsTitle).toContain("Dwelling")
        return $BuildingsAndLocationsText
    }

    // Combination: 
    async nextToDwellingScreenCombined($: cheerio.CheerioAPI) {

        // Extracting the values of fields
        this.policyTermType = $("select[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-TermType'] option:selected").attr('value')!;
        this.policyWrittenDate = $("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate']").attr('value')!;
        this.policyRateAsOfDate = $("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate']").attr('value')!;
        this.rateAsOfdate_time = $("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_time']").attr('value')!;
        this.rateAsOfDate_ampm = $("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-RateAsOfDate_ampm']").attr('value')!;
        this.producer = $("input[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-Producer']").attr('value')!;
        this.producerCode = $("select[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoProducerInfoInputSet-ProducerCode'] option:selected").attr('value')!;
        //this.baseState = $("select[name='PolicyChangeWizard-LOBWizardStepGroup-PolicyChangeWizard_PolicyInfoScreen-PolicyChangeWizard_PolicyInfoDV-PolicyInfoInputSet-BaseState'] option:selected").attr('value')!
    
        const $BuildingsAndLocationsText = await this.nextToDwellingScreenValidation(await this.nextToDwellingScreenAction())
        return $BuildingsAndLocationsText
    }
}

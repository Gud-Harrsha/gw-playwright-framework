import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'

export class SubmissionPolicyInfo extends BaseClass {

    // Declaring variables
    private termType!: string
    private effectiveDate!: string
    private writtenDate!: string
    private suborganization!: string
    private subproducerCode!: string
    private underWritingCompany!: string

    //Action : In Policy Info screen, click Next 
    private async clickOnNextToDwellingScreenAction(): Promise<APIResponse> {
        const nextResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-TermType' : this.termType,
                'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate_date' : this.effectiveDate,
                'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate' : this.effectiveDate,
                'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate_date' : this.writtenDate,
                'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate' : this.writtenDate,
                'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-Producer': this.suborganization,
                'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-ProducerCode' : this.subproducerCode,
                'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-UWCompanyInputSet-UWCompany' : this.underWritingCompany,
                csrfToken : this.csrftoken2,
                eventSource: 'SubmissionWizard-Next_act'
            }
        })
        return nextResponse
    }

    // Validation: Must navigate to Dwelling Screen
    private async clickOnNextToDwellingScreenValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $nextText = cheerio.load(await response.text())
        const extractdwellingTitle = $nextText("#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-HOPDwellingScreen-ttlBar .gw-TitleBar--title").text()
        expect(extractdwellingTitle).toContain("Dwelling")
        return $nextText
    }

    // Combined: 
    async clickOnNextToDwellingScreenCombined($: cheerio.CheerioAPI): Promise<cheerio.CheerioAPI> {
        
        // Extracting variables
        this.termType = $('select[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-TermType"] option:selected').attr('value')!;
        console.log("termType: ",this.termType);
        this.effectiveDate = $('input[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate"]').attr('value')!;
                console.log("effectiveDate: ",this.effectiveDate)
        this.writtenDate = $('input[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate"]').attr('value')!;
                console.log("writtenDate: ",this.writtenDate)
        this.suborganization  = $('input[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-Producer"]').attr('value')!;
                console.log("suborganization: ",this.suborganization);
        this.subproducerCode = $('select[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-ProducerCode"] option:selected').attr('value')!;
                console.log("subproducerCode: ",this.subproducerCode);
        this.underWritingCompany = $('select[name="SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-UWCompanyInputSet-UWCompany"] option:selected').attr('value')!;
                console.log("underWritingCompany: ",this.underWritingCompany);

        const $new = await this.clickOnNextToDwellingScreenValidation(await this.clickOnNextToDwellingScreenAction()) 
        return $new
    }
}
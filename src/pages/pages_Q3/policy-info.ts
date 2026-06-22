import { APIRequestContext, APIResponse, Page, expect } from '@playwright/test';
import * as cheerio from 'cheerio'
import {test} from 'src/Custom_Fixtures/Custom_apiContext'
import { BaseClass } from 'src/utilities/baseClass';
import { NewSubmission } from 'src/ServiceClass/NewSubmission';
import Logindata from 'src/utilities/Logindata.json'

export class PolicyInfo extends BaseClass{

    private orgType!: string
    private uwCompany!: string
    private producerCode!: string
    private defBaseState!: string
    private defEffectDate!: string
    private writtenDate!: string

    // Action: Just click on Next Button in Policy Info. screen
    private async next(): Promise<APIResponse> {
        const nextResponse = await this.apiContext.post(this.endpoint, {
            form : {
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-AccountInfoInputSet-OrganizationType': this.orgType,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-TermType' : Logindata.Term_Type,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate_date' : this.defEffectDate,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate' : this.defEffectDate,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate_date' : this.defEffectDate,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate' : this.defEffectDate,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-BaseState' : this.defBaseState,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-Producer' : Logindata.ORG_name,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-ProducerCode' : this.producerCode,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-UWCompanyInputSet-UWCompany' : this.uwCompany,
            csrfToken : this.csrftoken2,
            eventSource : 'SubmissionWizard-Next_act'
             }
        })
        return nextResponse
    }
    // Validation(s)
    // Step 1: Validate Buildings and Locations
    private async clickOnNextToBuildingsAndLocationsValidation(response : APIResponse) : Promise<cheerio.CheerioAPI>{
        const $extractBuildingsAndLocationsTitle = cheerio.load(await response.text());
        expect($extractBuildingsAndLocationsTitle('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-CPBuildingsScreen-ttlBar .gw-TitleBar--title').text()).toContain('Buildings and Locations');
        
        return $extractBuildingsAndLocationsTitle;
    }

// Combined Method
    async policyInfo($: cheerio.CheerioAPI) : Promise<cheerio.CheerioAPI> {

    // Extrcating the values of fields in Policy Info screen to pass into payload

        const orgTypeValues = $("select[name='SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-AccountInfoInputSet-OrganizationType'] option")
        for(let val of orgTypeValues){
            if($(val).text() === Logindata.Org_Type)
                this.orgType = $(val).attr('value')!}
        console.log("orgtype: ", this.orgType)

        this.uwCompany = $("select[name='SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-UWCompanyInputSet-UWCompany'] option:selected").attr('value')!
        console.log("uwCompany: ", this.uwCompany)

        const producerCodeElements = $("select[name='SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-ProducerCode'] option");
        for(let element of producerCodeElements){
            if($(element).text() === Logindata.PROducer_Code)
                this.producerCode = $(element).attr('value')!;}
        console.log("producerCode: ", this.producerCode)

        const defBaseStateValues = $("select[name='SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-BaseState'] option")
        for(let val of defBaseStateValues){
            if($(val).text() === Logindata.state_Q3)
                this.defBaseState = $(val).attr('value')!}
        console.log("defBaseState: ", this.defBaseState)

        this.defEffectDate = $("input[name='SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate']").attr('value')!
        console.log("defEffectDate: ", this.defEffectDate)
        this.writtenDate = $("input[name='SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate']").attr('value')!
        console.log("writtenDate: ", this.writtenDate)

        const $extractBuildingsAndLocationsTitle = await this.clickOnNextToBuildingsAndLocationsValidation(await this.next()) 
        return $extractBuildingsAndLocationsTitle;
    }
}


import { APIRequestContext, APIResponse, Page, expect } from '@playwright/test';
import * as cheerio from 'cheerio'
import {test} from 'src/Custom_Fixtures/Custom_apiContext'
import { BaseClass } from 'src/utilities/baseClass';
import { newSubmission } from 'src/ServiceClass/newSubmission';
import Logindata from 'src/utilities/Logindata.json'
import { PagesManager } from 'src/utilities/pageManager';



export class PolicyInfo extends BaseClass{
    
    // Action: Just click on Next Button in Policy Info. screen
    async next(Industry_code: string, Organization_Type: string, UW_Company: string, producerCode: string, quoteType: string , defBaseState: string, defEffectDate: string): Promise<APIResponse> {
        const nextResponse = this.apiContext.post(this.endpoint, {
            form : {
                'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-AccountInfoInputSet-OrganizationType': Organization_Type,
                 'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-TermType' : Logindata.Term_Type,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate_date' : defEffectDate,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-EffectiveDate' : defEffectDate,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate_date' : defEffectDate,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-WrittenDate' : defEffectDate,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoInputSet-BaseState' : defBaseState,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-Producer' : Logindata.ORG_name,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-PolicyInfoProducerOfRecordInputSet-ProducerCode' : producerCode,
            'SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-UWCompanyInputSet-UWCompany' : UW_Company,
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
        expect($extractBuildingsAndLocationsTitle('#SubmissionWizard-LOBWizardStepGroup-LineWizardStepSet-CPBuildingsScreen-ttlBar').text()).toContain('Buildings and Locations');
        return $extractBuildingsAndLocationsTitle;
    }

// Combined Method
    async policyInfo() : Promise<cheerio.CheerioAPI> {
    const $extractBuildingsAndLocationsTitle = await this.clickOnNextToBuildingsAndLocationsValidation(await this.next((await newSubmissionAction()).Industry_code, 
    (await pm.newSubmission_obj.newSubmissionAction()).Organization_Type,
    (await pm.newSubmission_obj.newSubmissionAction()).UW_Company,
    (await pm.newSubmission_obj.newSubmissionAction()).producerCode,
    (await pm.newSubmission_obj.newSubmissionAction()).quoteType,
    (await pm.newSubmission_obj.newSubmissionAction()).defBaseState,
    (await pm.newSubmission_obj.newSubmissionAction()).defEffectDate));
    return $extractBuildingsAndLocationsTitle;

}
}
import Logindata from 'src/utilities/Logindata.json'
import TestingJsonData from 'src/utilities/TestingJsonData.json'
import { APIRequestContext, expect, Page } from '@playwright/test';
import * as cheerio from 'cheerio'
import { BaseClass } from 'src/utilities/baseClass';
import { APIResponse } from '@playwright/test'

export class LOBSelection extends BaseClass{
    
    private industryCode!: string
    private orgType!: string

    private effectDate!: string
    private writtenDate!: string
    private baseState!: string
    private organization!: string
    private uwCompany!: string
    private producerCode!: string
    private quoteType!: string
    private defBaseState!: string
    private defEffectDate!: string

    // Action 1: In Account Summary screen, Click on Actions, and then on New Submission 
    private async newSubmissionButtonAction() : Promise<APIResponse> {
        // Action 1: Click on Actions and then on New Submission
        const submissionResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'AccountFile_Summary-AccountSummaryDashboard-CurrentPoliciesTileLV-CurrentPolicyTermsListViewTile-CurrentPolicyTermsListViewTile_LV-displayPolicyPeriodByStatus': 'PolicyFilters.InForceOrScheduledStatusFilter/In Force/Scheduled',
                csrfToken: this.csrftoken2,
                eventSource: 'AccountFile-AccountFileMenuActions-AccountFileMenuActions_Create-AccountFileMenuActions_NewSubmission_act'
            }
        })
        return submissionResponse
    }

    // New Submissions Screen Validation
    private async newSubmissionButtonValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $submissionText = cheerio.load(await response.text())
        const extractNewSubmissionsTitle = $submissionText('#NewSubmission-NewSubmissionScreen-ttlBar .gw-TitleBar--title').text()
        expect(extractNewSubmissionsTitle).toContain("New Submissions")
        return $submissionText // returning the cheerio object
    }

    // Combined 1
    async newSubmissionButtonCombined() { 
        const $newSubText = await this.newSubmissionButtonValidation(await this.newSubmissionButtonAction())
        
        const producerCodeElements = $newSubText("select[name='NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode'] option")
        for(let val of producerCodeElements){
            if($newSubText(val).text() === this.data.ProducerCode)
                this.producerCode = $newSubText(val).attr('value')!
        }
        
        const singleMultiplePolicices = $newSubText("[aria-label='Single']").text()
        expect(singleMultiplePolicices).toContain("Single")

        const quoteTypeValues = $newSubText("select[name='NewSubmission-NewSubmissionScreen-ProductSettingsDV-QuoteType'] option")
        for(let val of quoteTypeValues){
            if($newSubText(val).text() === Logindata.Quote_Type)
                this.quoteType = $newSubText(val).attr('value')!}

        const defBaseStateValues = $newSubText("select[name='NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultBaseState'] option")
        //console.log("Deafault_Base_State_Values: ", defBaseStateValues)
        
        for(let val of defBaseStateValues){
            if($newSubText(val).text() === Logindata.state_Q3)
                this.defBaseState = $newSubText(val).attr('value')!
        }
    
        this.defEffectDate = $newSubText("input[name='NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate']").attr('value')!
    }

    // Action 2: Selecting a LOB(Line of business)
    private async selectLOBAction(): Promise<APIResponse> {
        const selectLOBResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-Producer': Logindata.ORG_name!,
                'NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode': this.producerCode,
                'NewSubmission-NewSubmissionScreen-ProductSettingsDV-CreateSingle': true,
                'NewSubmission-NewSubmissionScreen-ProductSettingsDV-QuoteType': this.quoteType,
                'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultBaseState': this.defBaseState,
                'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate_date': this.defEffectDate,
                'NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate': this.defEffectDate,
                csrfToken: this.csrftoken2,
                eventSource: 'NewSubmission-NewSubmissionScreen-ProductOffersDV-ProductSelectionLV-4-addSubmission_act'
            }
        }) 
        return selectLOBResponse
    }

    // // Action 2 Validation: When Commercial Property LOB is selected, Policy Info. Screen appears 
    // private async selectLOBValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
    //     console.log("response: ", response)
        // const $selectLOBText = cheerio.load(await response.text())
        // const policyInfoValidation = $selectLOBText('#SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-ttlBar .gw-TitleBar--title').text()
    //     console.log("policyInfoValidation: ", policyInfoValidation)
    //     expect(policyInfoValidation).toContain("Policy Info")
    //     return $selectLOBText
    // }

    // Action 2 Validation: When Homeowners LOB is selected, Qualification screen appears
    private async selectLOBValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $selectLOBText = cheerio.load(await response.text())
        const extractQualificationTitle = $selectLOBText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        console.log("ProducerCode is ", this.producerCode)
        expect(extractQualificationTitle).toContain("Qualification")
        return $selectLOBText
    }

    // COMBINED 2
    async selectLOBCombined() {
        const $selectLOBText = await this.selectLOBValidation(await this.selectLOBAction())    
    // return {
    //     Industry_code: this.industryCode,
    //     Organization_Type: this.orgType,
    //     UW_Company: this.uwCompany,
    //     producerCode: this.producerCode,
    //     quoteType : this.quoteType,
    //     defBaseState : this.defBaseState,
    //     defEffectDate : this.defEffectDate
    // }
        return $selectLOBText
        
    }

    async newSubmissionAction() {
        await this.newSubmissionButtonCombined()
        return await this.selectLOBCombined()
    }
}

// const producerCodeElements = $newSubText("select[name='NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode'] option");

//         const producerCodes: string[] = [];

//         for (const row of TestingJsonData) {

//             for (const element of producerCodeElements) {

//                 if ($newSubText(element).text().trim() === row.ProducerCode) {

//                     producerCodes.push(
//                         $newSubText(element).attr("value")!
//                     );

//                     break;
//                 }
//             }
//         }

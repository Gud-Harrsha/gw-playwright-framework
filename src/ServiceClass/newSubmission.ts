import Logindata from 'src/utilities/Logindata.json'
import { APIRequestContext, expect, Page } from '@playwright/test';
import * as cheerio from 'cheerio'
import { BaseClass } from 'src/utilities/baseClass';
import { APIResponse } from '@playwright/test'

export class newSubmission extends BaseClass{
    private producerCode!: string
    private quoteType!: string
    private defBaseState!: string
    private defEffectDate!: string
    private industryCode!: string
    private orgType!: string

    private effectDate!: string
    private writtenDate!: string
    private baseState!: string
    private organization!: string
    private uwCompany!: string

    private async newSubmission() : Promise<APIResponse> {
        // Action 1: Click on Actions and then on New Submission
    const subResponse = await this.apiContext.post(this.endpoint, {
        form : {
            'AccountFile_Summary-AccountSummaryDashboard-CurrentPoliciesTileLV-CurrentPolicyTermsListViewTile-CurrentPolicyTermsListViewTile_LV-displayPolicyPeriodByStatus': 'PolicyFilters.InForceOrScheduledStatusFilter/In Force/Scheduled',
            csrfToken: this.csrftoken2,
            eventSource: 'AccountFile-AccountFileMenuActions-AccountFileMenuActions_Create-AccountFileMenuActions_NewSubmission_act'
        }
    })
    return subResponse
}

    // New Submissions Screen Validation
    private async newSubmissionValid(response: APIResponse): Promise<cheerio.CheerioAPI> {
    const $newSubText = cheerio.load(await response.text())
    const newSubValid = $newSubText('#NewSubmission-NewSubmissionScreen-ttlBar .gw-TitleBar--title').text()
    expect(newSubValid).toContain("New Submissions")
    return $newSubText // returning the cheerio object
    }

    // Combined 1
    private async newSubmissionAV() { 
    const $newSubText = await this.newSubmissionValid(await this.newSubmission())
    // Extracting the values of fields in New Submissions Screen
    const producerCodeElements = $newSubText("select[name='NewSubmission-NewSubmissionScreen-SelectAccountAndProducerDV-ProducerSelectionInputSet-ProducerCode'] option");
    for(let element of producerCodeElements){
        if($newSubText(element).text() === Logindata.PROducer_Code){
            this.producerCode = $newSubText(element).attr('value')!;
        }
    }

    const singleMultiplePolicices = $newSubText("[aria-label='Single']").text()
    expect(singleMultiplePolicices).toContain("Single")

    const quoteTypeValues = $newSubText("select[name='NewSubmission-NewSubmissionScreen-ProductSettingsDV-QuoteType'] option")
    let quoteType
    for(let val of quoteTypeValues){
        if($newSubText(val).text() === Logindata.Quote_Type)
            quoteType = $newSubText(val).attr('value')
    }

    const defBaseStateValues = $newSubText("select[name='NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultBaseState'] option")
    //console.log("Deafault_Base_State_Values: ", defBaseStateValues)
    let defBaseState
    for(let val of defBaseStateValues){
        if($newSubText(val).text() === Logindata.state_Q3)
            defBaseState = $newSubText(val).attr('value')
    }

    const defEffectDate = $newSubText("input[name='NewSubmission-NewSubmissionScreen-ProductSettingsDV-DefaultPPEffDate']").attr('value')
    this.defEffectDate = defEffectDate!

    console.log("Producer_Code: ", this.producerCode)
    console.log("Quote_Type: ", quoteType )
    console.log("DefaultBaseState: ", defBaseState)
    console.log("Default_Effective_Date: ", defEffectDate)

    return {  // Why returning these variables is important, and why I don't see error when return type is not mentioned in line 42
        producerCode: this.producerCode,
        quoteType : quoteType,
        defBaseState : defBaseState,
        defEffectDate : this.defEffectDate
    }

}

    // Action 2: Selecting a LOB(Line of business)
    private async selectLOB(): Promise<APIResponse> {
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
                eventSource: 'NewSubmission-NewSubmissionScreen-ProductOffersDV-ProductSelectionLV-2-addSubmission_act'
            }
        }) 
        return selectLOBResponse
    }
        // Action 2 Validation: When LOB is selected, Policy Info. Screen appears 
    private async policyInfo(response: APIResponse): Promise<cheerio.CheerioAPI> {
        console.log("response: ", response)
    const $selectLOBText = cheerio.load(await response.text())
    const policyInfoValidation = $selectLOBText('#SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-ttlBar .gw-TitleBar--title').text()
    console.log("policyInfoValidation: ", policyInfoValidation)
    expect(policyInfoValidation).toContain("Policy Info")
    return $selectLOBText
    }

    // COMBINED 2
    private async policyInfoAV() {
        const $selectLOBText = await this.policyInfo(await this.selectLOB())
    
    // Extrcating the values of fields in Policy Info screen to pass into payload
    const industryCode = $selectLOBText("input[name='SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-AccountInfoInputSet-IndustryCode']").attr('value')
    this.industryCode = industryCode!
    console.log("Industry_Code: ", this.industryCode)

    const orgTypeValues = $selectLOBText("input[name='SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-AccountInfoInputSet-OrganizationType'] option")
    let orgType
    for(let val of orgTypeValues){
        if($selectLOBText(val).text() === Logindata.Org_Type)
            orgType = $selectLOBText(val).attr('value')
    }
    this.orgType = orgType!
    //this.effectDate = this.defEffectDate
    //this.writtenDate = this.defEffectDate
    //this.baseState = this.defBaseState
    //  this.organization = Logindata.ORG_name
    const uwCompanyValues = $selectLOBText("select[name='SubmissionWizard-LOBWizardStepGroup-SubmissionWizard_PolicyInfoScreen-SubmissionWizard_PolicyInfoDV-UWCompanyInputSet-UWCompany'] option")
    let uwCompany
    for(let val of uwCompanyValues){
        if($selectLOBText(val).text() === Logindata.UW_Company)
            uwCompany = $selectLOBText(val).text()}
    this.uwCompany = uwCompany!
    return {
        Industry_code: this.industryCode,
        Organization_Type: this.orgType,
        UW_Company: this.uwCompany,
        producerCode: this.producerCode,
        quoteType : this.quoteType,
        defBaseState : this.defBaseState,
        defEffectDate : this.defEffectDate
    }
    }

    async newSubmissionAction() {
        await this.newSubmissionAV()
        return await this.policyInfoAV()
    }
}
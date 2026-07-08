import { BaseClass } from "src/utilities/baseClass";
import * as cheerio from 'cheerio'
import { APIResponse, expect } from '@playwright/test';

export class CreateAccountScreen extends BaseClass {

    // Declaring required variables
    private country2!: string 
    private addressType2!: string    
    private state2!: string
    private producerCode2!: string

    // Action 4-a: Provided the Address 1 and city values
    private async cityFieldInputAction(): Promise<APIResponse>{

        const cityResponse1 = await this.apiContext.post(this.endpoint, {
            form : {
                '__autocomplete': `{"textSoFar":${this.data.city},"caretPos":9,"widgetId":"CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City","additionalArgs":{}}`,
                csrfToken: this.csrftoken2
            }
        })
        // ACTION 4-b
        const cityResponse2 = await this.apiContext.post(this.endpoint, {
            form : {
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName': this.data.FirstName,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName': this.data.LastName,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country': this.country2,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1': this.data.Address_Line1,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City': this.data.city,
                csrfToken: this.csrftoken2,
                eventSource: '_refresh_',
                pocTrigger: 'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City'
            }
        })
        return cityResponse2
    }

    // ACTIONS 4-a and 4-b Validation: City field Validation
    private async cityFieldInputValidation(response: APIResponse) {
        const $cityText = cheerio.load(await response.text())
        const extractCityFieldValue = $cityText("input[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City']").attr('value')!
        expect(extractCityFieldValue).toBe(this.data.city)
    }

    // COMBINED 4
    async cityFieldInputCombined($: cheerio.CheerioAPI) {

    //Extracting state 
    const stateValues = $("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State'] option")
    for(let val of stateValues){
        if($(val).text() === this.data.State) 
            this.state2 = $(val).attr('value')! }

    // Extracting addressType     
    const addressValues = $("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType'] option")
        
    for(let val of addressValues){
        if($(val).text() === this.data.AddressType)
            this.addressType2 = $(val).attr('value')!}

    // Extracting Country
    const countryValues = $("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country'] option")
    for(let val of countryValues){
        if($(val).text() === this.data.COUNTRY)
            this.country2 = $(val).attr('value')!}

    await this.cityFieldInputValidation(await this.cityFieldInputAction())
    }

    // ACTION 5: Providing State value
    private async stateFieldInputAction(): Promise<APIResponse>{ 
        const stateResponse = await this.apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : this.data.FirstName,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' : this.data.LastName,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : this.country2,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : this.data.Address_Line1,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : this.data.city,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State': this.state2,
                    csrfToken: this.csrftoken2,
                    eventSource: '_refresh_',
                    pocTrigger: 'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State'
                }
        })
        return stateResponse
    }

// ACTION 5 Validation: State Field Validation
    private async stateFieldInputValidation(response: APIResponse) {
    const $stateResponseText = cheerio.load(await response.text())
    const extractStateFieldValue = $stateResponseText("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State'] option[selected]").text()
    expect(extractStateFieldValue).toContain(this.data.State)
    }

    // COMBINED 5
    async stateFieldInputCombined() {
        await this.stateFieldInputValidation(await this.stateFieldInputAction())
    }

    // ACTION 6-a: Providing the ZIP Code
    private async zipCodeFieldInputAction(): Promise<APIResponse> {
        const zipResponse1 = await this.apiContext.post(this.endpoint, {
            form : {
                '__autocomplete': `{"textSoFar":${this.data.PostalCode},"caretPos":2,"widgetId":"CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode","additionalArgs":{}}`,
                csrfToken: this.csrftoken2
            }
        })
        // ACTION 6-b:
        const zipcodeResponse2 = await this.apiContext.post(this.endpoint, {
            form : {
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : this.data.FirstName,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' : this.data.LastName,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : this.country2,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : this.data.Address_Line1,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : this.data.city,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State': this.state2,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode': this.data.PostalCode,
                csrfToken: this.csrftoken2,
                eventSource: '_refresh_',
                pocTrigger: 'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode'      
            }
        })
    return zipcodeResponse2
    }

    // Actions 6-a and 6-b Validation: ZIP_Code field validation
    private async zipCodeFieldInputValidation(response: APIResponse) {
        const $zipcodeText = cheerio.load(await response.text())
        const extractZipCodeFieldValue  = $zipcodeText("input[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode']").attr('value')?.split('-').at(0)!
        expect(extractZipCodeFieldValue).toContain(this.data.PostalCode)    
    }

    // COMBINED 6
    async zipCodeFieldInputCombined() {
        await this.zipCodeFieldInputValidation(await this.zipCodeFieldInputAction())
    }

    // ACTION 7: Click on Organizations field's search bar
    private async clickOnOrganizationFieldSearchBarAction(): Promise<APIResponse> {
        const orgResponse = await this.apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : this.data.FirstName,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' : this.data.LastName,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : this.country2,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : this.data.Address_Line1,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : this.data.city,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : this.state2,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : this.data.PostalCode,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType' : this.addressType2,
                csrfToken : this.csrftoken2,
                eventSource: 'CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer-SelectOrganization_act'

            }
        })
        return orgResponse
    }

    // Action 7 Validation: Organizations screen Validation
    private async clickOnOrganizationFieldSearchBarValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $orgText = cheerio.load(await response.text())
        const extractOrganizationsTitle = $orgText('#OrganizationSearchPopup-OrganizationSearchPopupScreen-ttlBar .gw-TitleBar--title').text()
        expect(extractOrganizationsTitle).toContain("Organizations")
        return $orgText
    }

    // COMBINED 7
    async clickOnorganizationFieldSearchBarCombined(): Promise<cheerio.CheerioAPI> {
        return await this.clickOnOrganizationFieldSearchBarValidation(await this.clickOnOrganizationFieldSearchBarAction())
    }

    
    
    //ACTION 10: CLICK ON UPDATE button 
    private async clickOnUpdateButtonAction(): Promise<APIResponse> {
        
        const updateResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : this.data.FirstName,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' : this.data.LastName,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : this.country2,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : this.data.Address_Line1,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : this.data.city,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : this.state2,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : this.data.PostalCode,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType' : this.addressType2,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer': this.data.Organization,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-ProducerCode': this.producerCode2,
                csrfToken: this.csrftoken2,
                eventSource: 'CreateAccount-CreateAccountScreen-ForceDupCheckUpdate_act'      
            }
        })
        return updateResponse
    }

    //Action 10 Validation: Account Summary screen validation
    private async clickOnUpdateButtonValidation(response : APIResponse): Promise<string> {
        const $updateText = cheerio.load(await response.text())
        const extractAccountSummaryTitle = $updateText('#AccountFile_Summary-ttlBar .gw-TitleBar--title').text()
        expect(extractAccountSummaryTitle).toContain("Account Summary")
        const accountNumber = $updateText('#AccountFile_Summary-AccountSummaryDashboard-AccountDetailsDetailViewTile-AccountDetailsDetailViewTile_DV-AccountNumber .gw-value-readonly-wrapper').text()
        return accountNumber
    }

    // COMBINED 10
    async clickOnUpdateButtonCombined($: cheerio.CheerioAPI): Promise<string> {

        // Extracting the Producer Code
        const producerCodeElements = $("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-ProducerCode'] option");
        for(let element of producerCodeElements){
            if($(element).text() === this.data.ProducerCode){
                this.producerCode2 = $(element).attr('value')!
            }}

        const accNumber = await this.clickOnUpdateButtonValidation(await this.clickOnUpdateButtonAction())
        return accNumber
    }

}
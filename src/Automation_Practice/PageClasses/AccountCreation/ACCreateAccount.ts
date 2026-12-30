import * as cheerio from 'cheerio'
import { accountInfoObjects, ACEnterAccountInfo } from './ACEnterAccountInfo';
import { APIRequestContext, APIResponse, expect } from '@playwright/test'
import { getFormKey } from 'tests/getFormKey';
import Logindata from 'src/utilities/Logindata.json'
import { relativePath } from 'tests/ID-Extraction.test';
import { getEventSource } from 'src/utilities/eventSource';

export type createAccountObjects = {
    organizationKey: string,
    producerCodeKey: string,
    producerCodeValue: string,
    $updateResponseText: cheerio.CheerioAPI}

export class ACCreateAccount  extends ACEnterAccountInfo{

    private countryValue!: string
    private countryKey!: string
    private addressLineKey!: string
    private cityKey!: string
    private countyValue!: string
    private countyKey!: string
    private stateKey!: string
    private stateValue!: string
    private zipCodeKey!: string
    private zipCodeValue!: string
    private addressTypeKey!: string
    private addressTypeValue!: string
    private organizationKey!: string
    private producerCodeKey!: string
    private producerCodeValue!: string
    private searchOrganizationEventSource!: string

    // Provide the values to the fields Address 1 and City
    private async cityFieldInputAction($: cheerio.CheerioAPI, context: APIRequestContext, token: string): Promise<APIResponse> {

        // Extracting the required keys and values of the fields Country, Address Line 1 and City

        // Country
        this.countryKey = getFormKey('Country', $)
        this.countryValue = $("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country'] option[selected]").attr('value')!
        
        // Address Line 1
        this.addressLineKey = getFormKey('Address 1', $)
        expect(this.addressLineKey).toBe('CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1')
                                                                                                                                        
        // City
        this.cityKey = getFormKey('City', $)
        expect(this.cityKey).toBe('CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City')

        // County
        this.countyKey = getFormKey('County', $)
        expect(this.countyKey).toBe('CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-County')

        // State
        this.stateKey = getFormKey('State', $)
        expect(this.stateKey).toBe('CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State')

        // ZIPCode
        this.zipCodeKey = getFormKey('ZIP Code', $)
        expect(this.zipCodeKey).toBe('CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode')

         // Address Type 
        this.addressTypeKey = getFormKey('Address Type', $)
        console.log("addressTypeKey is: ", this.addressTypeKey)
        expect(this.addressTypeKey).toBe('CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType')
        
        const addressTypeValues = $("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType'] option")
        for(let el of addressTypeValues){
            if($(el).text().trim() === Logindata.AddressType)
                this.addressTypeValue = $(el).attr('value')!
        }

        console.log("AddressType Value is:  ", this.addressTypeValue)

        this.searchOrganizationEventSource = getEventSource('Select Organization...', $)

        // Sending post http request
        const cityResponse = await context.post(relativePath, {
            form : {
                [this.firstNameKey]: Logindata.FirstName,
                [this.lastNameKey]: Logindata.Last_Name,
                [this.countryKey]: this.countryValue!,
                [this.addressLineKey]: Logindata.address_line_1,
                [this.cityKey]: Logindata.city,
                csrfToken: token,
                eventSource: '_refresh_'
            }
        })

        return cityResponse
    }

    // Validation (All address realted fields should get populated) 
    private async cityFieldInputValidation(response: APIResponse): Promise<cheerio.CheerioAPI>{

        const $cityResponseText = cheerio.load(await response.text())
        this.countyValue = $cityResponseText("input[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-County']").attr('value')!
        expect(this.countyValue).toBe('Duval')
        return $cityResponseText
    }

    // Combined
    async cityFieldInputCombined($: cheerio.CheerioAPI, context: APIRequestContext, token: string): Promise<cheerio.CheerioAPI>{
        return await this.cityFieldInputValidation(await this.cityFieldInputAction($, context, token))
    }

    // Provide the value to the field Address Type and click on Organization field's search bar(gets navigated to Organizations screen)
    private async organizationSearchAction($: cheerio.CheerioAPI, context: APIRequestContext, token: string){
        // Extracting the required keys and values(county, state, zipcode and addresstype) an the event source of performed action

        const stateValues = $("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State']")
        for(let el of stateValues){
            if($(el).text().trim() === Logindata.State)
                this.stateValue = $(el).attr('value')!
        }

    
        this.zipCodeValue = $("input[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode']").attr('value')?.split('-')[0]!
        console.log('zipcodekey: ', this.zipCodeKey)
        expect(this.zipCodeKey).toBe('CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode')
        console.log('zipcodeValue: ', this.zipCodeValue)   
        expect(this.zipCodeValue).toBe('32205')  


        // Sending http post request
        const organizationsResponse = await context.post(relativePath, {
            form: {
                [this.firstNameKey]: Logindata.FirstName,
                [this.lastNameKey]: Logindata.Last_Name,
                [this.countryKey]: this.countryValue!,
                [this.addressLineKey]: Logindata.address_line_1,
                [this.cityKey]: Logindata.city,
                [this.countyKey]: this.countyValue,
                [this.stateKey]: this.stateValue,
                [this.zipCodeKey]: this.zipCodeValue,
                [this.addressTypeKey]: this.addressTypeValue,
                csrfToken: token,
                eventSource: this.searchOrganizationEventSource
            }
        })

        return organizationsResponse
    }

    // Validation(Should navigate to Organizations Screen)
    private async organizationSearchValidation(response: APIResponse): Promise<cheerio.CheerioAPI>{
        const $organizationsResponseText = cheerio.load(await response.text())
        const organizations = $organizationsResponseText('#OrganizationSearchPopup-OrganizationSearchPopupScreen-ttlBar .gw-TitleBar--title').text().trim()
        expect(organizations).toBe("Organizations")
        return $organizationsResponseText
    }

    // Combined
    async organizationSearchCombined($: cheerio.CheerioAPI, context: APIRequestContext, token: string): Promise<cheerio.CheerioAPI>{
        return await this.organizationSearchValidation(await this.organizationSearchAction($, context, token))
    }

    // Select Producer Code field and Click Update
    private async updateButtonClicked($: cheerio.CheerioAPI, context: APIRequestContext, token: string): Promise<APIResponse> {

        // Extracting the required keys and values
        this.organizationKey = getFormKey('Organization', $)
        this.producerCodeKey = getFormKey('Producer Code', $)
        const producerCodeValues = $("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-ProducerCode'] option")
        for(let el of producerCodeValues){
            if($(el).text().trim() === Logindata.ProducerCode)
                this.producerCodeValue = $(el).attr('value')!
        }
        const updateActionEventSource = getEventSource('Update', $)

        const updateResponse = await context.post(relativePath, {
            form : {
                [this.firstNameKey]: Logindata.FirstName,
                [this.lastNameKey]: Logindata.Last_Name,
                [this.countryKey]: this.countryValue!,
                [this.addressLineKey]: Logindata.address_line_1,
                [this.cityKey]: Logindata.city,
                [this.countyKey]: this.countyValue,
                [this.stateKey]: this.stateValue,
                [this.zipCodeKey]: this.zipCodeValue,
                [this.addressTypeKey]: this.addressTypeValue,
                [this.organizationKey]: Logindata.Org_name,
                [this.producerCodeKey]: this.producerCodeValue,
                csrfToken: token,
                eventSource: updateActionEventSource
            }
        })
        return updateResponse
    }

    // Validation (Must navigate to Account Summary screen)
    private async updateButtonValidation(response: APIResponse): Promise<createAccountObjects> {
        const $updateResponseText = cheerio.load(await response.text())
        const accountSummary = $updateResponseText('#AccountFile_Summary-ttlBar .gw-TitleBar--title').text().trim()
        expect(accountSummary).toContain('Account Summary')
        const organizationKey = this.organizationKey
        const producerCodeKey = this.producerCodeKey
        const producerCodeValue = this.producerCodeValue
        return {organizationKey, producerCodeKey, producerCodeValue, $updateResponseText}
    }
    
    // Combined
    async updateButtonCombined($: cheerio.CheerioAPI, context: APIRequestContext, token: string): Promise<createAccountObjects> {
        return await this.updateButtonValidation(await this.updateButtonClicked($, context, token))
    }
}
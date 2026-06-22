import { APIRequestContext, Page} from '@playwright/test';
import * as cheerio from 'cheerio'
import { expect } from "playwright/test";
import Logindata from 'src/utilities/Logindata.json'
import {test} from 'src/Custom_Fixtures/Custom_apiContext'
import { BaseClass } from 'src/utilities/baseClass';

import { APIResponse } from '@playwright/test';

export class AccountCreation extends BaseClass{

// Action 1: Click on Actions and then on create New Account
private async clickOnCreateNewAccountAction(): Promise<APIResponse> {
const newAccountResponse = await this.apiContext.post(this.endpoint, {
        form : {
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter' : 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter' : 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter' : 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter' : 'NamedFilter/Open with activity for me',
            csrfToken: this.csrftoken2,
            eventSource: 'TabBar-AccountTab-AccountTab_NewAccount_act'
        }
    })
    return newAccountResponse
}
    // ACTION 1 Validation: Enter Account Info. screen validation
private async clickOnCreateNewAccountValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
    const $newAccountResponseText = cheerio.load(await response.text())
    const enterAccountInformatinTitle = $newAccountResponseText('#NewAccount-NewAccountScreen-ttlBar .gw-TitleBar--title').text()
    console.log("Title: ", enterAccountInformatinTitle)
    expect(enterAccountInformatinTitle).toContain("Enter Account Information")
    return $newAccountResponseText
    }

    // COMBINED 1
   async clickOnCreateNewAccountCombined() {
        await this.clickOnCreateNewAccountValidation(await this.clickOnCreateNewAccountAction())
        // const {cookies} = await this.apiContext.storageState()
        // await this.page.context().addCookies(cookies)
        // await this.page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)        
    }

// Action 2: Provide first name, last name and then click on search button
    private async clickOnSearchButtonAction(): Promise<APIResponse> {
    const searchButtonResponse = await this.apiContext.post(this.endpoint, {
        form : {
            'NewAccount-NewAccountScreen-NewAccountSearchDV-CompanyNameExact' : 'true',
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName' : Logindata.Exam_Q3_first_name, 
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-LastName' : Logindata.Exam_Q3_last_name,
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-FirstNameExact' : 'true',
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-LastNameExact' : 'true',
                    csrfToken : this.csrftoken2,
                    eventSource: 'NewAccount-NewAccountScreen-NewAccountSearchDV-SearchAndResetInputSet-SearchLinksInputSet-Search_act'
        }
    })
    return searchButtonResponse
}

 //ACTION 2 Validation: Create New Account Button Validation
    private async clickOnSearchButtonValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
    const $searchButtonText = cheerio.load(await response.text())
    const extractSearchButtonTitle = $searchButtonText("[aria-label='Create New Account']").text()
    expect(extractSearchButtonTitle).toContain("Create New Account")
    return $searchButtonText
    }

    // COMBINED 2
    async clickOnSearchButtonCombined() {
        await this.clickOnSearchButtonValidation(await this.clickOnSearchButtonAction())
    }

//Action 3: Click on Create New Account Button and select Person
    private async clickOnCreateNewAccountButtonAction(): Promise<APIResponse>{
        const personResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
                'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
                'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
                QuickJump: '',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalContactNameInputSet-Name': '',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-CompanyNameExact' : true,
                'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName' : Logindata.Exam_Q3_first_name,
                'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-LastName' : Logindata.Exam_Q3_last_name,
                'NewAccount-NewAccountScreen-NewAccountSearchDV-FirstNameExact' : true,
                'NewAccount-NewAccountScreen-NewAccountSearchDV-LastNameExact' : true,
                'NewAccount-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country': '',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-City': '',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-County': '',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-State': '',
                'NewAccount-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode': '',
                csrfToken : this.csrftoken2,
                eventSource: 'NewAccount-NewAccountScreen-NewAccountButton-NewAccount_Person_act'
            }
        })
        return personResponse
    }

    // These 4 variables are class attributes
    private country2!: string 
    private addressType2!: string    
    private state2!: string
    private producerCode2!: string

// Action 3 Validation: Should Land up in create Account Screen with the provided first and last names

    private async clickOnCreateNewAccountButtonValidation(response: APIResponse): Promise<cheerio.CheerioAPI> { 
        const $personText = cheerio.load(await response.text())
        const extractCreateAccountTitle = $personText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(extractCreateAccountTitle).toContain("Create account")

        // Extracting state 
        const stateValues = $personText("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State'] option")
        for(let val of stateValues){
            if($personText(val).text() === Logindata.state_Q3) 
                this.state2 = $personText(val).attr('value')! }

            // Extracting addressType     
        const addressValues = $personText("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType'] option")
        
        for(let val of addressValues){
            if($personText(val).text() === Logindata.Address_type)
                this.addressType2 = $personText(val).attr('value')!}

            // Extracting Country
        const countryValues = $personText("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country'] option")
        for(let val of countryValues){
            if($personText(val).text() === Logindata.COUNTRY)
                this.country2 = $personText(val).attr('value')!}

        return $personText
    }

    // COMBINED 3

    async clickOnCreateNewAccountButtonCombined(){
        const $cheerio = await this.clickOnCreateNewAccountButtonValidation(await this.clickOnCreateNewAccountButtonAction())
    }

    // Action 4-a: Provided the Address 1 and city values
    private async cityFieldInputAction(): Promise<APIResponse>{
        const cityResponse1 = await this.apiContext.post(this.endpoint, {
            form : {
                '__autocomplete': '{"textSoFar":"Lake Mary","caretPos":9,"widgetId":"CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City","additionalArgs":{}}',
                csrfToken: this.csrftoken2
            }
        })
        // ACTION 4-b
        const cityResponse2 = await this.apiContext.post(this.endpoint, {
            form : {
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName': Logindata.Exam_Q3_first_name,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName': Logindata.Exam_Q3_last_name,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country': this.country2,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1': Logindata.Address_line_1,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City': Logindata.CITY,
                csrfToken: this.csrftoken2,
                eventSource: '_refresh_',
                pocTrigger: 'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City'
            }
        })
        return cityResponse2
    }

    // ACTIONS 4-a and 4-b Validation: City field Validation
    private async cityFieldInputValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $cityText = cheerio.load(await response.text())
        const extractCityFieldValue = $cityText("input[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City']").attr('value')
        expect(extractCityFieldValue).toContain("Lake Mary")
        return $cityText
    }

    // COMBINED 4
    async cityFieldInputCombined() {
        const $cityCheerio = await this.cityFieldInputValidation(await this.cityFieldInputAction())
    }

    // ACTION 5: Providing State value
    private async stateFieldInputAction(): Promise<APIResponse>{ 
        const stateResponse = await this.apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : Logindata.Exam_Q3_first_name,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' : Logindata.Exam_Q3_last_name,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : this.country2,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : Logindata.Address_line_1,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : Logindata.CITY,
                    'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State': this.state2,
                    csrfToken: this.csrftoken2,
                    eventSource: '_refresh_',
                    pocTrigger: 'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State'
                }
        })
        return stateResponse
    }

// ACTION 5 Validation: State Field Validation
    private async stateFieldInputValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
    const $stateResponseText = cheerio.load(await response.text())
    const extractStateFieldValue = $stateResponseText("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State'] option[selected]").attr('value')
    expect(extractStateFieldValue).toContain("FL")
    return $stateResponseText
    }

    // COMBINED 5
    async stateFieldInputCombined() {
        const $stateCheerio = await this.stateFieldInputValidation(await this.stateFieldInputAction())
       
    }
    // ACTION 6-a: Providing the ZIP Code
    private async zipCodeFieldInputAction(): Promise<APIResponse> {
        const zipResponse1 = await this.apiContext.post(this.endpoint, {
            form : {
                '__autocomplete': '{"textSoFar":"32056","caretPos":2,"widgetId":"CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode","additionalArgs":{}}',
                csrfToken: this.csrftoken2
            }
        })
        // ACTION 6-b:
        const zipcodeResponse2 = await this.apiContext.post(this.endpoint, {
            form : {
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : Logindata.Exam_Q3_first_name,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' : Logindata.Exam_Q3_last_name,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : this.country2,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : Logindata.Address_line_1,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : Logindata.CITY,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State': this.state2,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode': Logindata.ZIP_Code,
                csrfToken: this.csrftoken2,
                eventSource: '_refresh_',
                pocTrigger: 'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode'      
            }
        })
    return zipcodeResponse2
    }

    // Actions 6-a and 6-b Validation: ZIP_Code field validation
    private async zipCodeFieldInputValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $zipcodeText = cheerio.load(await response.text())
        const extractZipCodeFieldValue  = $zipcodeText("input[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode']").attr('value')
        expect(extractZipCodeFieldValue).toContain("32056-####")
        return $zipcodeText
    }

    // COMBINED 6
    async zipCodeFieldInputCombined() {
        await this.zipCodeFieldInputValidation(await this.zipCodeFieldInputAction())
    }

    // ACTION 7: Click on Organizations field's search bar
    private async clickOnOrganizationFieldSearchBarAction(): Promise<APIResponse> {
        const orgResponse = await this.apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : Logindata.Exam_Q3_first_name,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' : Logindata.Exam_Q3_last_name,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : this.country2,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : Logindata.Address_line_1,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : Logindata.CITY,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : this.state2,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : Logindata.ZIP_Code,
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
    async clickOnorganizationFieldSearchBarCombined() {
        await this.clickOnOrganizationFieldSearchBarValidation(await this.clickOnOrganizationFieldSearchBarAction())
    }

// ACTION 8: Type Enig in the field Organization Name
    private async organizationSearchAction(): Promise<APIResponse> {
        const orgSearchResponse = await this.apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name' : Logindata.ORG_name,
                csrfToken : this.csrftoken2,
                eventSource: 'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-SearchAndResetInputSet-SearchLinksInputSet-Search_act'
            }
        })
        return orgSearchResponse
    }

    //Action 8 Validation: Enigma Fire & Casualty should appear
    private async organizationSearchValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $orgsearchText = cheerio.load(await response.text());
        const extractorganizationName = $orgsearchText('#OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchResultsLV-0-Name .gw-value-readonly-wrapper').text().trim();
        expect(extractorganizationName).toBe('Enigma Fire & Casualty');
        return $orgsearchText
    }

    //COMBINED 8
    async organizationSearchCombined() {
        await this.organizationSearchValidation(await this.organizationSearchAction())
    }    

    // ACTION 9: Click on Select button (to select Enigma Fire and Casualty)
    private async clickOnSelectButtonAction(): Promise<APIResponse> {
        const selectResponse = await this.apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name': 'Eni',
                csrfToken: this.csrftoken2,
                eventSource: 'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchResultsLV-0-_Select_act'
            }
        })
        return selectResponse
    }

    //Action 9 Validation(Lands back in Create Account Screen with Organization field getting updated)
    private async clickOnSelectButtonValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $selecttext = cheerio.load(await response.text());
        const extractOrganizationFieldValue = $selecttext('input[name="CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer"]').attr('value');
        expect(extractOrganizationFieldValue).toBe('Enigma Fire & Casualty');

        // Extracting the Producer Code
        const producerCodeElements = $selecttext("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-ProducerCode'] option");
        let producerCode1;
        for(let element of producerCodeElements){
            if($selecttext(element).text() === Logindata.PROducer_Code){
                this.producerCode2 = $selecttext(element).attr('value')!
            }}

        return $selecttext
    }

    // COMBINED 9
    async clickOnSelectButtonCombined() {
        await this.clickOnSelectButtonValidation(await this.clickOnSelectButtonAction())
    }

    //ACTION 10: CLICK ON UPDATE button 
    private async clickOnUpdateButtonAction(): Promise<APIResponse> {
        const updateResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : Logindata.Exam_Q3_first_name,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' : Logindata.Exam_Q3_last_name,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : this.country2,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : Logindata.Address_line_1,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : Logindata.CITY,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : this.state2,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : Logindata.ZIP_Code,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType' : this.addressType2,
                'CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer': Logindata.ORG_name,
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
    async clickOnUpdateButtonCombined() {
        const accNumber = await this.clickOnUpdateButtonValidation(await this.clickOnUpdateButtonAction())
        return accNumber
    }


    async accountCreation(): Promise<string>{
        await this.clickOnCreateNewAccountCombined()
        await this.clickOnSearchButtonCombined()
        await this.clickOnCreateNewAccountButtonCombined()
        await this.cityFieldInputCombined()
        await this.stateFieldInputCombined()
        await this.zipCodeFieldInputCombined()
        await this.clickOnorganizationFieldSearchBarCombined()
        await this.organizationSearchCombined()
        await this.clickOnSelectButtonCombined()
        const accNumber = await this.clickOnUpdateButtonCombined()
        return accNumber
    }

}

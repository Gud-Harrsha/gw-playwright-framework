import { APIRequestContext, Page} from '@playwright/test';
import * as cheerio from 'cheerio'
import { expect } from "playwright/test";
import Logindata from 'src/utilities/Logindata.json'
import {test} from 'src/Custom_Fixtures/Custom_apiContext'
import { BaseClass } from 'src/utilities/baseClass';

import { APIResponse } from '@playwright/test';

export class createAccount extends BaseClass{

// Action 1
private async enterDetails(): Promise<APIResponse> {
const accountInfo = await this.apiContext.post(this.endpoint, {
        form : {
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter' : 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter' : 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter' : 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter' : 'NamedFilter/Open with activity for me',
            csrfToken: this.csrftoken2,
            eventSource: 'TabBar-AccountTab-AccountTab_NewAccount_act'
        }
    })
    return accountInfo
}
    // ACTION 1 Validation: Enter Account Info. screen validation
private async accInfoScreenValid(response: APIResponse): Promise<cheerio.CheerioAPI> {
    const $accountText = cheerio.load(await response.text())
    const accountInfoValid = $accountText('#NewAccount-NewAccountScreen-ttlBar .gw-TitleBar--title').text()
    expect(accountInfoValid).toContain("Enter Account Information")
    return $accountText
    }

    // COMBINED 1
   private async enterAccountInfo() {
        await this.accInfoScreenValid(await this.enterDetails())
        // const {cookies} = await this.apiContext.storageState()
        // await this.page.context().addCookies(cookies)
        // await this.page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)        
    }

// Action 2
    private async createNewAccount(): Promise<APIResponse> {
    const createNewAccount = await this.apiContext.post(this.endpoint, {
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
    return createNewAccount
}

 //ACTION 2 Validation: Create New Account Button Validation
    private async createNewAccountButton(response: APIResponse): Promise<cheerio.CheerioAPI> {
    const $createNewAccount = cheerio.load(await response.text())
    const buttonValid = $createNewAccount("[aria-label='Create New Account']").text()
    expect(buttonValid).toContain("Create New Account")
    return $createNewAccount
    }

    // COMBINED 2
    private async createNewAccountValidation() {
        await this.createNewAccountButton(await this.createNewAccount())
    }

//Action 3: Click on Create New Account Button and select Person
    private async createAccount(): Promise<APIResponse>{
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
    private country2!: string
    private addressType2!: string    
    private state2!: string
    private producerCode2!: string
// Action 3 Validation: Should Land up in create Account Screen with first and last name Johnny and Glaze
    private async createAccountScreen(response: APIResponse): Promise<cheerio.CheerioAPI> {
    
        const { cookies } = await this.apiContext.storageState();
        await this.page.context().addCookies(cookies);
        await this.page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)  
        
        
        const $personText = cheerio.load(await response.text())
        const createAccValid = $personText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        console.log("createAccValid: ", createAccValid)
        expect(createAccValid).toContain("Create account")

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

    private async createAccountScreenValidation(){
        const $cheerio = await this.createAccountScreen(await this.createAccount())
    }

    // Action 4-a: Provided the Address 1 and city values
    private async cityResponse(): Promise<APIResponse>{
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
    private async cityInput(response: APIResponse): Promise<cheerio.CheerioAPI> {
    const $cityText = cheerio.load(await response.text())
    const cityValid = $cityText("input[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City']").attr('value')
    expect(cityValid).toContain("Lake Mary")
    return $cityText
    }

    // COMBINED 4
    private async city() {
        const $cityCheerio = await this.cityInput(await this.cityResponse())
    }

   // ACTION 5: Providing State value
    private async stateField(): Promise<APIResponse>{ 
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
    private async stateInput(response: APIResponse): Promise<cheerio.CheerioAPI> {
    const $stateResponseText = cheerio.load(await response.text())
    const stateValid = $stateResponseText("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State'] option[selected]").attr('value')
    expect(stateValid).toContain("FL")
    return $stateResponseText
    }

    // COMBINED 5
    private async state() {
        const $stateCheerio = await this.stateInput(await this.stateField())
       
    }
    // ACTION 6-a: Providing the ZIP Code
    private async zipCode(): Promise<APIResponse> {
    const zipResponse1 = await this.apiContext.post(this.endpoint, {
        form : {
            '__autocomplete': '{"textSoFar":"32056","caretPos":2,"widgetId":"CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode","additionalArgs":{}}',
            csrfToken: this.csrftoken2
        }
    })
    // ACTION 6-b:
    const zipResponse2 = await this.apiContext.post(this.endpoint, {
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
    return zipResponse2
}

    // Actions 6-a and 6-b Validation: ZIP_Code field validation
    private async zip(response: APIResponse): Promise<cheerio.CheerioAPI> {
    const $zipcodeText = cheerio.load(await response.text())
    const zipCodeValid  = $zipcodeText("input[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode']").attr('value')
    expect(zipCodeValid).toContain("32056-####")
    return $zipcodeText
    }

    // COMBINED 6
    private async zipCodeField() {
        await this.zip(await this.zipCode())
    }

    // ACTION 7: Click on Organizations field's search bar
    private async Organizations(): Promise<APIResponse> {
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
    private async orgScreen(response: APIResponse): Promise<cheerio.CheerioAPI> {
    const $orgText = cheerio.load(await response.text())
    const orgValid = $orgText('#OrganizationSearchPopup-OrganizationSearchPopupScreen-ttlBar .gw-TitleBar--title').text()
    expect(orgValid).toContain("Organizations")
    return $orgText
    }

    // COMBINED 7
    private async organizationsScreen() {
        await this.orgScreen(await this.Organizations())
    }

// ACTION 8: Type Enig and search for Enigma
    private async Enigma(): Promise<APIResponse> {
    const searchOrgResponse = await this.apiContext.post('/pc/PolicyCenter.do', {
                form : {
                    'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name' : Logindata.ORG_name,
                    csrfToken : this.csrftoken2,
                    eventSource: 'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-SearchAndResetInputSet-SearchLinksInputSet-Search_act'
                }
            })
        return searchOrgResponse
        }

    //Action 8 Validation: Enigma should appear
    private async organizationAppears(response: APIResponse): Promise<cheerio.CheerioAPI> {
    const $searchOrganization = cheerio.load(await response.text());
    const organizationName = $searchOrganization('#OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchResultsLV-0-Name .gw-value-readonly-wrapper').text().trim();
    expect(organizationName).toBe('Enigma Fire & Casualty');
    return $searchOrganization
    }

    //COMBINED 8
    private async organizationScreen() {
        await this.organizationAppears(await this.Enigma())
    }    

    // ACTION 9: Select Enigma
        private async select(): Promise<APIResponse> {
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
    private async selectValue(response: APIResponse): Promise<cheerio.CheerioAPI> {
    const $selecttext = cheerio.load(await response.text());
    const organizationValidate = $selecttext('input[name="CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer"]').attr('value');
    expect(organizationValidate).toBe('Enigma Fire & Casualty');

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
    private async selectButton() {
        await this.selectValue(await this.select())
    }

    //ACTION 10: CLICK ON UPDATE
    private async summary(): Promise<APIResponse> {
    const accountSummary = await this.apiContext.post(this.endpoint, {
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
    return accountSummary
}

    //Action 10 Validation: Account Summary screen validation
    private async accountSummary(response : APIResponse): Promise<string> {
    const $updateText = cheerio.load(await response.text())
    const screenValidation = $updateText('#AccountFile_Summary-ttlBar .gw-TitleBar--title').text()
    expect(screenValidation).toContain("Account Summary")
    const accountNumber = $updateText('#AccountFile_Summary-AccountSummaryDashboard-AccountDetailsDetailViewTile-AccountDetailsDetailViewTile_DV-AccountNumber .gw-value-readonly-wrapper').text()
    return accountNumber
    }

    // COMBINED 10
    private async accountSummaryAction() {
    const accNumber = await this.accountSummary(await this.summary())
    return accNumber
    }


    async accountCreation(): Promise<string>{
        await this.enterAccountInfo()
        await this.createNewAccountValidation()
        await this.createAccountScreenValidation()
        await this.city()
        await this.state()
        await this.zipCodeField()
        await this.organizationsScreen()
        await this.organizationScreen()
        await this.selectButton()
        const accNumber = await this.accountSummaryAction()
        return accNumber
    }


}
//     // Extracting the fields with Drop-down menus 
    //const stateValues = $personText("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State'] option")
    // selects all <option> elements inside that <select>.
    // Suppose the HTML is:
    // <select name="State">
//   <option value="">--Select--</option>
//   <option value="CA">California</option>
//   <option value="TX">Texas</option>
//   <option value="NY">New York</option>
// </select>
// Then stateElements contains a Cheerio collection representing all four options:

    // let state
    // for(let val of stateValues){
    //     // val is one <option> element from the dropdown.
    //     // For Example:-
    //     // <option value="CA">California</option>
    //     //<option value="TX">Texas</option>
    //     //<option value="NY">New York</option>
    //     // the loop iterates through that collection one element at a time:

    //     // el = first <option>
    //     // el = second <option>
    //     // el = third <option>
    //     // el = fourth <option>
    //     // stateElements = collection of all matching <option> elements.
    //     // el = one specific <option> from that collection during a particular iteration.
    //     if($personText(val).text() === Logindata.state_Q3) // The loop keeps on iterating until it matches with Logindata.state_Q3
    //         // $personText(el) Wraps the HTML element in a Cheerio object so you can use Cheerio methods:
    //         state = $personText(val).attr('value') 
    // }

//     console.log("State : ", state)
    
    // const addressValues = $personText("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType'] option")
    // let addressType
    // for(let val of addressValues){
    //     if($personText(val).text() === Logindata.Address_type)
    //         addressType = $personText(val).attr('value')
    // }
     




    // // ACTION 1 Validation: Enter Account Info. screen validation
    // const $accountText = cheerio.load(await accountInfo.text())
    // const accountInfoValid = $accountText('#NewAccount-NewAccountScreen-ttlBar .gw-TitleBar--title').text()
    // expect(accountInfoValid).toContain("Enter Account Information")
    
    // //ACTION 2 Validation: Create New Account Button Validation
    // const $createNewAccount = cheerio.load(await createNewAccount.text())
    // const buttonValid = $createNewAccount("[aria-label='Create New Account']").text()
    // expect(buttonValid).toContain("Create New Account")
     
    // // Action 3 Validation: Should Land up in create Account Screen with first and last name Johnny and Blaze
    // const $personText = cheerio.load(await personResponse.text())
    // const createAccValid = $personText("input[name='CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName']").attr('value')
    // expect(createAccValid).toContain("Johnny")
    


    
//     console.log("addressType : ", addressType)

//     // console.log("state: ", state)
//     // console.log("addressType: ", addressType)
//     // return {
//     //     state: state!,
//     //     addressType : addressType!

//     // }
//     // 

    
    // // ACTIONS 4-a and 4-b Validation: City field Validation
    // const $cityText = cheerio.load(await cityResponse2.text())
    // const cityValid = $cityText("input[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City']").attr('value')
    // expect(cityValid).toContain("Lake Mary")
    
    // // ACTION 5 Validation: State Field Validation
    // const $stateResponseText = cheerio.load(await stateResponse.text())
    // const stateValid = $stateResponseText("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State'] option[selected]").attr('value')
    // expect(stateValid).toContain("FL")
    
    // // Actions 6-a and 6-b Validation: ZIP_Code field validation
    // const $zipcodeText = cheerio.load(await zipResponse2.text())
    // const zipCodeValid  = $zipcodeText("input[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode']").attr('value')
    // expect(zipCodeValid).toContain("32056-####")
    
    // // Action 7 Validation: Organizations screen Validation
    // const $orgText = cheerio.load(await orgResponse.text())
    // const orgValid = $orgText('#OrganizationSearchPopup-OrganizationSearchPopupScreen-ttlBar .gw-TitleBar--title').text()
    // expect(orgValid).toContain("Organizations")
    

    // //Action 8 Validation: Enigma should appear
    // const searchOrganizationtext = await searchOrgResponse.text();
    // const $searchOrganization = cheerio.load(searchOrganizationtext);
    // const organizationName = $searchOrganization('#OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchResultsLV-0-Name .gw-value-readonly-wrapper').text().trim();
    // expect(organizationName).toBe('Enigma Fire & Casualty');
    
    // ACTION 9: Select Enigma
        // const selectResponse = await this.apiContext.post('/pc/PolicyCenter.do', {
        //     form : {
        //         'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name': 'Eni',
        //         csrfToken: this.csrftoken2,
        //         eventSource: 'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchResultsLV-0-_Select_act'
        //     }
        // })
    
        // //Action 9 Validation(Lands back in Create Account Screen with Organization field getting updated)
        // const selectText = await selectResponse.text();
        // const $selecttext = cheerio.load(selectText);
        // const organizationValidate = $selecttext('input[name="CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer"]').attr('value');
        // expect(organizationValidate).toBe('Enigma Fire & Casualty');
        

    // // Extracting the Producer Code
    // const producerCodeElements = $selecttext("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-ProducerCode'] option");
    // let producerCode;
    // for(let element of producerCodeElements){
    //     if($selecttext(element).text() === Logindata.PROducer_Code){
    //         producerCode = $selecttext(element).attr('value');
    //     }
//     }
    //     //ACTION 10: CLICK ON UPDATE
    // const accountSummary = await this.apiContext.post(this.endpoint, {
    //     form : {
    //         'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName' : Logindata.Exam_Q3_first_name,
    //         'CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-LastName' : Logindata.Exam_Q3_last_name,
    //         'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : Logindata.COUNTRY,
    //         'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1' : Logindata.Address_line_1,
    //         'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : Logindata.CITY,
    //         'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : state!,
    //         'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : Logindata.ZIP_Code,
    //         'CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType' : addressType!,
    //         'CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer': Logindata.ORG_name,
    //         'CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-ProducerCode': producerCode!,
    //         csrfToken: this.csrftoken2,
    //         eventSource: 'CreateAccount-CreateAccountScreen-ForceDupCheckUpdate_act'      
    //     }
    // })

    // //Action 10 Validation: Account Summary screen validation
    // const $updateText = cheerio.load(await accountSummary.text())
    // const screenValidation = $updateText('#AccountFile_Summary-ttlBar .gw-TitleBar--title').text()
    // expect(screenValidation).toContain("Account Summary")
    // const accountNumber = $updateText('#AccountFile_Summary-AccountSummaryDashboard-AccountDetailsDetailViewTile-AccountDetailsDetailViewTile_DV-AccountNumber .gw-value-readonly-wrapper').text()
    // return accountNumber    
// }

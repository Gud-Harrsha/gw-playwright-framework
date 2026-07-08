import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import * as cheerio from 'cheerio'
import Logindata from 'src/utilities/Logindata.json'

export class EnterAccountInformation extends BaseClass {

    // Action 2: Provide first name, last name and then click on search button
    private async clickOnSearchButtonAction(): Promise<APIResponse> {
    const searchButtonResponse = await this.apiContext.post(this.endpoint, {
        form : {
            'NewAccount-NewAccountScreen-NewAccountSearchDV-CompanyNameExact' : 'true',
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName' : this.data.FirstName, 
                    'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-LastName' : this.data.LastName,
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
                'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName' : this.data.FirstName,
                'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-LastName' : this.data.LastName,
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

    // Action 3 Validation: Should Land up in create Account Screen with the provided first and last names
    private async clickOnCreateNewAccountButtonValidation(response: APIResponse): Promise<cheerio.CheerioAPI> { 
        const $personText = cheerio.load(await response.text())
        const extractCreateAccountTitle = $personText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(extractCreateAccountTitle).toContain("Create account")
        return $personText
    }

    // COMBINED 3
    async clickOnCreateNewAccountButtonCombined(): Promise<cheerio.CheerioAPI>{
        return await this.clickOnCreateNewAccountButtonValidation(await this.clickOnCreateNewAccountButtonAction())
    }

    // Calling all combined methods
    async clickOnSearchAndCreateNewAccountButtonActions(): Promise<cheerio.CheerioAPI> {
        await this.clickOnSearchButtonCombined()
        return await this.clickOnCreateNewAccountButtonCombined()
    }
}
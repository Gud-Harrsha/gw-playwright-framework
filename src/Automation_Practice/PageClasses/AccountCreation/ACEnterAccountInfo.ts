import * as cheerio  from "cheerio"
import { APIRequestContext, APIResponse, expect } from '@playwright/test'
import { getFormKey } from "tests/getFormKey"
import { relativePath } from "tests/ID-Extraction.test"
import Logindata from 'src/utilities/Logindata.json'
import { getEventSource } from "src/utilities/eventSource"
import { EnterAccountInformation } from "src/pages/NewAccountCreation/EnterAccountInformation"

export type accountInfoObjects = {
    $personText: cheerio.CheerioAPI,
    firstNameKey: string,
    lastNameKey: string
}

export class ACEnterAccountInfo{

    private companyNameKey!: string
    protected firstNameKey!: string
    protected lastNameKey!: string
    private firstNameExactKey!: string
    private lastNameExactKey!: string

    // In Enter Account Information Screen, click on Search Button
    private async clickOnSearchButtonAction(context: APIRequestContext, $: cheerio.CheerioAPI, token: string): Promise<APIResponse> {

        this.companyNameKey = getFormKey('Company name is an exact match', $)
        this.firstNameKey = getFormKey('First name', $)
        this.lastNameKey = getFormKey('Last name', $)
        this.firstNameExactKey = getFormKey('First name is an exact match', $)
        this.lastNameExactKey = getFormKey('Last name is an exact match', $)
        const searchAccountEventSource = getEventSource('Search', $)

        const searchButtonResponse = await context.post(relativePath, {
            form : {
                [this.companyNameKey] : 'true',
                [this.firstNameKey] : Logindata.FirstName, 
                [this.lastNameKey] : Logindata.LastName,
                [this.firstNameExactKey] : 'true',
                [this.lastNameExactKey] : 'true',
                csrfToken : token,
                eventSource: searchAccountEventSource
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
    private async clickOnSearchButtonCombined(context: APIRequestContext, $: cheerio.CheerioAPI, token: string) {
        return await this.clickOnSearchButtonValidation(await this.clickOnSearchButtonAction(context, $, token))
    }
    
    //Action 3: Click on Create New Account Button and select Person
    private async clickOnCreateNewAccountButtonAction($: cheerio.CheerioAPI, context: APIRequestContext, token: string): Promise<APIResponse>{
        const selectPersonEventSource = getEventSource('Person', $)
        const personResponse = await context.post(relativePath, {
            form : {
                [this.companyNameKey] : 'true',
                [this.firstNameKey] : Logindata.FirstName, 
                [this.lastNameKey] : Logindata.LastName,
                [this.firstNameExactKey] : 'true',
                [this.lastNameExactKey] : 'true',
                csrfToken : token,
                eventSource: selectPersonEventSource
            }
        })
        return personResponse
    }

    // Action 3 Validation: Should Land up in create Account Screen with the provided first and last names
    private async clickOnCreateNewAccountButtonValidation(response: APIResponse): Promise<cheerio.CheerioAPI> { 
        const $personText = cheerio.load(await response.text())
        const firstNameKey = this.firstNameKey
        const lastNameKey = this.lastNameKey
        const extractCreateAccountTitle = $personText('#gw-center-title-toolbar .gw-TitleBar--title').text()
        expect(extractCreateAccountTitle).toContain("Create account")
        
        return $personText
    }

    // COMBINED 3
    private async clickOnCreateNewAccountButtonCombined($: cheerio.CheerioAPI, context: APIRequestContext, token: string): Promise<cheerio.CheerioAPI>{
        return await this.clickOnCreateNewAccountButtonValidation(await this.clickOnCreateNewAccountButtonAction($, context, token))
    }

    // Calling all combined methods
    async clickOnSearchAndCreateNewAccountButtonActions(context: APIRequestContext, $: cheerio.CheerioAPI, token: string): Promise<cheerio.CheerioAPI> {
        const $1 = await this.clickOnSearchButtonCombined(context, $, token)
        return await this.clickOnCreateNewAccountButtonCombined($1, context, token)
    }
}
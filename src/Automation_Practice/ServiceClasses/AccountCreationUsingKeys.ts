import { ACEnterAccountInfo } from "../PageClasses/AccountCreation/ACEnterAccountInfo";
import { ACMySummary } from "../PageClasses/AccountCreation/ACMySummary";
import * as cheerio from 'cheerio'
import { APIRequestContext } from '@playwright/test'
import { ACCreateAccount } from "../PageClasses/AccountCreation/ACCreateAccount";
import { ACOrganizations } from "../PageClasses/AccountCreation/ACOrganizations";
import { accountInfoObjects } from "../PageClasses/AccountCreation/ACEnterAccountInfo";

export class AccountCreationUsingKeys{

    private ACEnterAccountInfoObject: ACEnterAccountInfo
    private ACMySummaryObject: ACMySummary
    private ACCreateAccountObject: ACCreateAccount
    private ACOrganizationsObject: ACOrganizations
    

    constructor(){
        this.ACEnterAccountInfoObject = new ACEnterAccountInfo()
        this.ACMySummaryObject = new ACMySummary()
        this.ACCreateAccountObject = new ACCreateAccount()
        this.ACOrganizationsObject = new ACOrganizations()
    }

    async createAccount(context: APIRequestContext, token: string, $:cheerio.CheerioAPI){
        const $1 = await this.ACMySummaryObject.newAccountCombined(context, token, $)
        const $personText = await this.ACEnterAccountInfoObject.clickOnSearchAndCreateNewAccountButtonActions(context, $1, token)
        
        const $cheerio2 = await this.ACCreateAccountObject.cityFieldInputCombined($personText, context, token)
        const $cheerio3 = await this.ACCreateAccountObject.organizationSearchCombined($cheerio2,  context, token)
        const $cheerio4 = await this.ACOrganizationsObject.organizationNameSearchCombined($cheerio3, context, token)
        const $cheerio5 = await this.ACOrganizationsObject.selectOrganizationCombined($cheerio4, context, token)
        const $updateResponseText = await this.ACCreateAccountObject.updateButtonCombined($cheerio5, context, token)
        return $updateResponseText
        
    }
    
}
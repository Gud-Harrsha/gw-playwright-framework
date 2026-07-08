import { APIRequestContext, Page} from '@playwright/test';
import { expect } from "playwright/test";
import Logindata from 'src/utilities/Logindata.json'
import {test} from 'src/Custom_Fixtures/Custom_apiContext'

import { AccountCreationMySummary } from 'src/pages/NewAccountCreation/AccountCreationMySummary';

import { APIResponse } from '@playwright/test';
import { EnterAccountInformation } from 'src/pages/NewAccountCreation/EnterAccountInformation';
import { CreateAccountScreen } from 'src/pages/NewAccountCreation/CreateAccountScreen';
import { AccountCreationOrganizations } from 'src/pages/NewAccountCreation/AccountCreationOrganizations';

export class AccountCreation{

    private readonly accountCreationMySummary_obj: AccountCreationMySummary
    private readonly enterAccountInformation_obj: EnterAccountInformation
    private readonly createAccountScreen_obj: CreateAccountScreen
    private readonly accountCreationOrganizations_obj: AccountCreationOrganizations

    constructor(){
        this.accountCreationMySummary_obj = new AccountCreationMySummary()
        this.enterAccountInformation_obj = new EnterAccountInformation()
        this.createAccountScreen_obj = new CreateAccountScreen()
        this.accountCreationOrganizations_obj = new AccountCreationOrganizations()
    }

    async createAccount() {

        // In My Summary Screen, click on Actions, New Account and navigate to Enter Account Information screen
        await this.accountCreationMySummary_obj.clickOnCreateNewAccountCombined()

        // In Enter Account Information Screen, provide First and last names, click on Search and Create New Account Buttons and navigate to Create Account Screen
        const $ = await this.enterAccountInformation_obj.clickOnSearchAndCreateNewAccountButtonActions()

        // In Create Account Screen, provide city Field Input
        await this.createAccountScreen_obj.cityFieldInputCombined($)

        // In Create Account Screen, provide state Field Input
        await this.createAccountScreen_obj.stateFieldInputCombined()

        // In Create Account screen, provide zip Code
        await this.createAccountScreen_obj.zipCodeFieldInputCombined()

        // In Create Account screen, click Organization field search bar and navigate to Organizations screen
        const $new = await this.createAccountScreen_obj.clickOnorganizationFieldSearchBarCombined()

        // In Organizations screen, type "Enigma" and click on Search button, Enigma Fire and Casualty Organization will appear
        await this.accountCreationOrganizations_obj.organizationSearchCombined()

        // In Organizations screen, click on Select button beside Organization name and navigate back to Create Account Screen
        const $new1 = await this.accountCreationOrganizations_obj.clickOnSelectButtonCombined()

        // In Create Account screen, provide Producer Code input, click on Update to navigate to Account Summary screen (Account gets created)
        const accNumber =  await this.createAccountScreen_obj.clickOnUpdateButtonCombined($new1)
        return accNumber
    }

}

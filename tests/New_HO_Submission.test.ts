const absolutePath1 = 'https://qa.techieassociates.com/pc/PolicyCenter.do'
import { Login } from 'src/Automation_Practice/ServiceClasses/LoginFunctinality'
import {test} from '../src/Custom_Fixtures/Custom_apiContext'
import { ACMySummary } from 'src/Automation_Practice/PageClasses/AccountCreation/ACMySummary'
import { AccountCreationUsingKeys } from 'src/Automation_Practice/ServiceClasses/AccountCreationUsingKeys'
import { HONewSubmissionUsingKeys } from 'src/Automation_Practice/ServiceClasses/HONewSubmissionUsingKeys'
import { createAccountObjects } from 'src/Automation_Practice/PageClasses/AccountCreation/ACCreateAccount'

test("New_HO_Submission", async({Context, page}) => {

    // Logging into PC application    
    const loginObject = new Login()
    const loginOutput= await loginObject.loginFunctionality(Context)

    const {cookies} = await Context.storageState()
    await page.context().addCookies(cookies)
    await page.goto(`${absolutePath1}`)


    // Creating a new Account

    const accountCreationObject = new AccountCreationUsingKeys()
    const $ = await accountCreationObject.createAccount(Context, loginOutput.csrfToken2,  loginOutput.$loginResponseText)

    // New Submission
    const hoNewSubmissionObject = new HONewSubmissionUsingKeys()
    const $submission = await hoNewSubmissionObject.Submission($.$updateResponseText, $, Context, loginOutput.csrfToken2)
    
})
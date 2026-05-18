import {test, expect, request} from '@playwright/test'
import * as cheerio from 'cheerio'
import dotenv from 'dotenv'
test('Checking Policy Status', async({page}) => {
    dotenv.config()
    const baseURL = 'https://dev.techieassociates.com'
    let apiContext = await request.newContext({baseURL}) // invisible http client creation
    let response = await apiContext.get('/pc/PolicyCenter.do') // API response received from server after making get http request

    //Session-specific token
    let responsetext = await response.text()
    let $responsetext = cheerio.load(responsetext)
    let csrftoken = $responsetext('#csrfToken').attr('value')
        if(!csrftoken)
    {
        throw new Error("csrf not found....");
    }

    console.log(csrftoken)

    // Step1: Log into the PC

    let loginresponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'Login-LoginScreen-LoginDV-username': process.env.pc_username!,
            'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
            csrftoken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
        }
    })

    // I want my page object to directly login into PC using cookies present in apiContext after post request.
    // So, extract cookies from apiContext

    let {cookies} = await apiContext.storageState()
    await page.context().addCookies(cookies)
    await page.goto(`${baseURL}/pc/PolicyCenter.do`)

    // Extracting user-specific token after logging in 

    let loginresponsetext = await loginresponse.text()
    let $loginresponsetext = cheerio.load(loginresponsetext)
    let csrftoken2 = $loginresponsetext('#csrfToken').attr('value')

    //Step2: Accessing the Policy through post request using invisible http client or apicontext or APIRequestContext Object

    let Policy = await apiContext.post('/pc/PolicyCenter.do', 
        {form: {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': process.env.policy_number!,
            'TeamSummary-TeamSummaryScreen-TeamSummaryLV_tb-TeamSummaryStatsType': 'ByRole',
            QuickJump: '',
            csrfToken: csrftoken2!,
            eventSource: 'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem_Button_act'
        }})

    // extracting html context from Policy (APIResponse object) and using cheerio library to extract the required field 

    let Policytext = await Policy.text()
    let $Policytext = cheerio.load(Policytext)
    let data = $Policytext('.gw-TitleBar--title').text()
    expect(data).toContain(process.env.policy_number!)
    
     let data2 = $Policytext('#PolicyFile-PolicyFileMenuInfoBar-StatusAndExpDate .gw-label').text()
     expect(data2).toContain('In Force')
})
import {test, expect, request} from '@playwright/test'
import * as cheerio from 'cheerio'
import dotenv from 'dotenv'
import Logindata from "../src/pages/utilities/Logindata.json"

test('Checking Renewal Status', async({page}) => {
    dotenv.config();
    const baseURL = 'https://dev.techieassociates.com'
    let apiContext = await request.newContext({baseURL}) // invisible http client creation
    let response = await apiContext.get('/pc/PolicyCenter.do') // API response received from server after making get http request

    //Session-specific token
    let responsetext = await response.text()
    let $responsetext = cheerio.load(responsetext)
    const csrftoken = $responsetext('#csrfToken').attr('value')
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

    // let {cookies} = await apiContext.storageState()
    // await page.context().addCookies(cookies)
    // await page.goto(`${baseURL}/pc/PolicyCenter.do`)

    // Extracting user-specific token after logging in 

    let loginresponsetext = await loginresponse.text()
    let $loginresponsetext = cheerio.load(loginresponsetext)
    const csrftoken2 = $loginresponsetext('#csrfToken').attr('value')

// Step2: Accessing Policy summary screen

    const Policyresponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': process.env.policy_number!,
            'TeamSummary-TeamSummaryScreen-TeamSummaryLV_tb-TeamSummaryStatsType': 'ByRole',
            QuickJump: '',
            csrfToken : csrftoken2!,
            eventSource: 'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem_Button_act'

        }
    })
     const { cookies } = await apiContext.storageState();
    await page.context().addCookies(cookies);
    await page.goto(`${baseURL}/pc/PolicyCenter.do`)

    let Policyresponsetext = await Policyresponse.text()
    let $Policyresponsetext = cheerio.load(Policyresponsetext)
    let data = $Policyresponsetext('#PolicyFile_Summary-ttlBar .gw-TitleBar--titles--container').text()
    expect(data).toContain(process.env.policy_number!)

// Step3: Accessing Renewal transaction's View Quote screen

    let Renewalresponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_era': '',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': '05/17/2026',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_time': '',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_ampm': '',
            'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': '05/17/2026',
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            QuickJump: '',
            csrfToken: csrftoken2!,
            eventSource: 'PolicyFile_Summary-PolicyOverviewDashboard-CompletedPolicyTransactionsListViewTile-CompletedPolicyTransactionsListViewTile_LV-0-Number_act'
        }
    });

    let Renewalresponsetext = await Renewalresponse.text()
    let $Renewalresponsetext = await cheerio.load(Renewalresponsetext)
    let data2 = $Renewalresponsetext('#RenewalWizard-JobWizardInfoBar-JobLabel .gw-label').text()
    expect(data2).toContain('Renewal (Bound)')
})
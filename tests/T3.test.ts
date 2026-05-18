import {request, test, expect} from '@playwright/test'
import * as cheerio from 'cheerio'
import dotenv from 'dotenv'
test('search submission no.', async({page}) => {
    dotenv.config();
    const baseURL = 'https://dev.techieassociates.com'
    let apiContext = await request.newContext({baseURL})
    let response = await  apiContext.get('/pc/PolicyCenter.do')
    let responsetext = await response.text()
    let $responsetext = cheerio.load(responsetext)
    let csrftoken = $responsetext('#csrfToken').attr('value')?? '' // Session-specific token extraction

    // Step1: Logging into the PC
    let loginresponse = await apiContext.post('/pc/PolicyCenter.do', 
        {form: {
            'Login-LoginScreen-LoginDV-username': process.env.pc_username!,
            'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
            csrfToken: csrftoken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act' 
    }})
    let {cookies} = await apiContext.storageState()
    await page.context().addCookies(cookies)
    await page.goto(`${baseURL}/pc/PolicyCenter.do`)

    // User-specific token extraction
    let loginresponsetext = await loginresponse.text()
    let $loginresponsetext = cheerio.load(loginresponsetext)
    let csrftoken2 = $loginresponsetext('#csrfToken').attr('value')

    // Step2: Searching Submission number 

    
    const submission = await apiContext.post('/pc/PolicyCenter.do', 
        {form: {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': process.env.s_number!,
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            QuickJump: '',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter': 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter': 'NamedFilter/Open with activity for me',
            csrfToken: csrftoken2!,
            eventSource: 'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem_Button_act'
        }})
        
    await page.goto(`${baseURL}/pc/PolicyCenter.do`)

    let submissiontext = await submission.text()
    let $submissiontext = cheerio.load(submissiontext)
    let info = $submissiontext('#SubmissionWizard-SubmissionWizard_QuoteScreen-ttlBar .gw-TitleBar--title').text().trim()
    
})
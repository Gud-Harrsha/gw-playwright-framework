// tag + content = element in html
// <h1> Hello World </h1>, here <h1> is tag, Hello world is content, the whole thing is
// called HTML element, a HTML element can contain multiple contents
import {test, expect, request, chromium} from '@playwright/test' 
import dotenv from 'dotenv'// dotenv object is imported from dotenv module
dotenv.config()
import * as cheerio from 'cheerio'
test("Policy number", async({page}) => {
let baseURL = 'https://dev.techieassociates.com/'
const apicontext = await request.newContext({baseURL})
const response = await apicontext.get('/pc/PolicyCenter.do')
expect((response.ok())).toBeTruthy()

const responseText = await response.text()
const $responseText = cheerio.load(responseText)
const csrfToken = $responseText('#csrfToken').attr('value') ?? '';

// Step1 - Login to Policy Center

let loginResponse = await apicontext.post('/pc/PolicyCenter.do', {
    form: {
    'Login-LoginScreen-LoginDV-username': process.env.pc_username!,
    'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
    csrfToken,
    eventSource: 'Login-LoginScreen-LoginDV-submit_act'
}
})
expect((loginResponse).ok()).toBeTruthy()
const {cookies} = await apicontext.storageState()
await page.context().addCookies(cookies)
await page.goto(`${baseURL}/pc/PolicyCenter.do`)
// Explanation:

//After successful login using apiContext (invisible HTTP client), the cookies (especially the session cookies)
//  are stored inside apiContext.
//storageState() extracts those cookies.
//page.context().addCookies(cookies) transfers those cookies into the 
// BrowserContext (the actual browser session used by the page object).
//Because of this, when you do page.goto(...), the browser is already 
// authenticated (logged in), so it doesn't show the login screen again.

const loginResponseText = await loginResponse.text()
const $loginResponseText = cheerio.load(loginResponseText)
const csrftoken2 = $loginResponseText('#csrfToken').attr('value') ?? ''

// Step2 - Navigate to Policy tab and search for the Policy Number
const searchPN = await apicontext.post('/pc/PolicyCenter.do', {
    form: {
'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : process.env.policy_number!,
            QuickJump : '',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilte' : 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter' : 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter' : 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter' : 'NamedFilter/Open with activity for me',
            csrfToken : csrftoken2,
            eventSource : 'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem_Button_act'
}
})

const searchPolicy = await searchPN.text()
const $searchPolicy = cheerio.load(searchPolicy)
const pn = $searchPolicy('.gw-TitleBar--title').text().trim()
})


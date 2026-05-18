import{test, expect, request} from '@playwright/test'

import { toASCII } from 'node:punycode';
import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';
 dotenv.config();
 import * as cheerio from 'cheerio';
 
 
test('search policy number using API request context', async({page}) =>{
    let baseURL = 'https://dev.techieassociates.com';
 
    let apiContext  = await request.newContext({baseURL});
 
    let response = await apiContext.get('/pc/PolicyCenter.do');
    expect(response.ok()).toBeTruthy();
 
    let launchResponse = await response.text();
    const $launchResponse = cheerio.load(launchResponse);
    let csrfToken =  $launchResponse('#csrfToken').attr('value') ?? '';
 
    console.log("csrfToken: ", csrfToken);
 
    if(!csrfToken)
    {
        throw new Error("csrfToken not found...");
    }
 
    // step 1
    let loginResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'Login-LoginScreen-LoginDV-username': process.env.PC_USERNAME!,
            'Login-LoginScreen-LoginDV-password': process.env.PC_PASSWORD!,
            csrfToken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
        }
    });
 
     console.log(process.env.PC_USERNAME);
    expect(loginResponse.ok()).toBeTruthy();
 
    let {cookies} = await apiContext.storageState();
    await page.context().addCookies(cookies);
    await page.goto(`${baseURL}/pc/PolicyCenter.do`);
// The page fixture already comes with its own BrowserContext. You're just adding cookies into that existing context.
 // Correct Statement:
//"Cookies are extracted from the APIRequestContext and injected into the BrowserContext (used by the page object), so that 
//the browser is already logged in when we navigate to the application."
    let loginResponseText = await loginResponse.text();
    const $loginResponseText = cheerio.load(loginResponseText);
   let csrfToken2 =  $loginResponseText('#csrfToken').attr('value') ?? '';
 
    console.log("csrfToken: ", csrfToken);
 
    if(!csrfToken)
    {
        throw new Error("csrfToken not found...");
    }
    console.log("csrfToken: ", csrfToken2);
 
    if(!csrfToken2)
    {
        throw new Error("csrfToken not found...");
    }
 
    let searchPolicy = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : process.env.policy_number!,
            QuickJump : '',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilte' : 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter' : 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter' : 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter' : 'NamedFilter/Open with activity for me',
            csrfToken : csrfToken2,
            eventSource : 'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem_Button_act'
        }
    })
 
    expect(searchPolicy.ok()).toBeTruthy();
 
    let searchResponseText = await searchPolicy.text();
    // searchPolicy is the HTTP response object we got after the POST login request.
    //.text() → Reads the raw HTML content of that response as a string.
    //await is needed because reading the body is asynchronous.
    //The result (searchResponseText) is a big string containing the full HTML of the page we landed on after login.
   
    const $searchText = cheerio.load(searchResponseText);
    // cheerio.load(...) takes the HTML string and parses it into a jQuery-like object.
    //$searchText is now a Cheerio object (the $ is just a common naming convention, like in jQuery).
    //Once loaded, you can easily search and extract data using CSS selectors (like .attr(), .text(), etc.).

    let dataInfo = $searchText('#gw-title').attr('data-gw-info') ?? '';
    let policyNumber = dataInfo.split('Policy Summary:')[1]?.trim();
    console.log("Policy Number: ", policyNumber);
 
    expect(policyNumber).toBe("1661377975")
 
    console.log("policy number search success.... ");
 
});
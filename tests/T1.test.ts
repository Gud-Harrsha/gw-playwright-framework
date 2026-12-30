import{test, expect, request} from '@playwright/test'
import dotenv from 'dotenv'// dotenv object is imported from dotenv module
dotenv.config();// used to load the .env file and inject it's values
//  (environment variables we declare)

//`dotenv.config()` reads the variables declared in the `.env` file and 
// loads them into `process.env object`.
// process.env is a built-in Node.js object that stores environment variables as key-value pairs.
// Example:
// process.env.pc_username
// process.env.pc_password
// Here the above 2 environment variables are accessed through the process.env object 

import * as cheerio from 'cheerio'; //cheerio is a node js library used to parse html response
// and extract elements using css selector
// Here 'cheerio' is the package 
// Here * as cheerio means to import all exported members 
// from the cheerio module and store them inside an object named cheerio
// Here * is universal selector
// “All exported members” means all variables, functions,
//  classes, objects, etc. that the module makes available outside the module using keyword export.

// export function load() {}
//export function html() {}
//export const version = "1.0";

//If you do:
// import * as cheerio from 'cheerio';
// then cheerio becomes an object containing all exported members:
//cheerio.load
//cheerio.html
//cheerio.version
 
test('Account number validation through API request', async({page}) => {
// When you write
// test('example', async ({ page }) => {
// Playwright internally does something like:

//Create a Browser
//Create a new isolated BrowserContext(It means a seperate browser session
//  that can contain multiple pages/tabs)
//Create a new Page (tab) inside that Browsercontext
//Give you that page object

// So page is:

//✔ A single browser tab
//✔ Already inside an isolated context
//✔ Pre-created and injected into your test

    let baseURL = "https://dev.techieassociates.com";
 
    const apiContext = await request.newContext({baseURL}); 
    // Here apiContext is an invisible HTTP client (like a headless browser without UI).
   
    const response = await apiContext.get('/pc/PolicyCenter.do');
    // The server receives this GET request.
    // The server responds with the HTML content of that page (same HTML you would see if you opened it in Chrome).
    //Playwright then stores that response in the response variable.
    // This get request is purely a backend http request
    //console.log(response)
// 

// Just creating `apiContext = await request.newContext({ baseURL })` does **not** automatically 
// access the `baseURL` or fetch any cookies.

// - Providing `baseURL` only sets the base for future requests (it doesn't make 
// any HTTP call at creation time).
// - The `apiContext` starts with an **empty** cookie jar (its own isolated storage).
// - Cookies are only received and stored **when you actually make
//  a request** (e.g. `await apiContext.get('/')` or `apiContext.post()`).

// **Correct understanding**: Cookies come from server responses after 
// real API calls, not just from creating the context.
    expect(( response).ok()).toBeTruthy();
 
    let responseText =  await response.text()
    console.log("RT:", responseText)
    let $responseText = cheerio.load(responseText);
    let csrfToken = $responseText('#csrfToken').attr('value');
    // **Clear Explanation of the previous line:**

    //let csrftoken = $responsetext('#csrfToken')


    //### What this line does:

    //- `$responsetext` is a **Cheerio object** (it contains the full parsed HTML of the page).
    //- `$('#csrfToken')` is a **CSS selector** that tells Cheerio: *"Find the HTML element that has `id="csrfToken"`"*.
    //- This line **searches** for that `<input id="csrfToken">` element and stores the result in the variable `csrftoken`.

    //**Important Note**:  
    //Right now, `csrftoken` contains the **entire element** (like a Cheerio wrapper), **not** the actual token value.

    //If you want the actual CSRF token **value**, you should write:


    //let csrftoken = $responsetext('#csrfToken').attr('value') ?? '';
    //console.log("csrfToken: ", csrfToken);
 
    if(!csrfToken)
    {
        throw new Error("csrf not found....");
    }
 
    // step 1 login to Policy Center
    let loginResponse = apiContext.post('/pc/PolicyCenter.do',{
        form: {
            'Login-LoginScreen-LoginDV-username': process.env.pc_username!, // Here ! is non-null assertion operator
            'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
            csrfToken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
// Based on JS object key rules
// Keys with special characters (like - hyphen) must be wrapped in quotes.
//Keys that are valid identifiers (only letters, numbers, _, $) can be written without quotes.
// Key,                                  Needs Quotes?,           Reason
//Login-LoginScreen-LoginDV-username,    Yes,                     Contains - (hyphen) → Not a valid identifier
//Login-LoginScreen-LoginDV-password,    Yes,                     Contains - (hyphen)
//eventSource,                           No,                      Only letters → Valid JavaScript identifier
//csrftoken,                             No,                      Only letters → Valid identifier
// The value of eventSource key is in single quotes because it's a string and 
// all string values msut be wrapped in quotes.
}
    })
 
    expect((await loginResponse).ok()).toBeTruthy();
 
    const { cookies } = await apiContext.storageState();
    //console.log({cookies})
// An object containing the current storage state of the API context — mainly:

//cookies: Array of all cookies (name, value, domain, path, etc.)    
    await page.context().addCookies(cookies);
// The page object you get from the test fixture already has a BrowserContext attached to it. 
// You are not creating a new one with page.context() — you're just accessing the one that already exists.
//page.context()
//Returns the BrowserContext in which the current page is running.
//(BrowserContext is like a browser session/profile that holds cookies, localStorage, etc.)
//.addCookies(cookies)
//This method adds the cookies (that were extracted earlier) into the current browser context.
//await
//Waits for the cookies to be successfully added before moving to the next line.
    await page.goto(`${baseURL}/pc/PolicyCenter.do`);
 
   let loginResponseText = await (await loginResponse).text();
   
   let $loginResponseText = cheerio.load(loginResponseText);
   let csrfToken1 = $loginResponseText('#csrfToken').attr('value')
   //console.log("csrfToken: ", csrfToken1);
 
   if(!csrfToken1)
   {
        throw new Error("csrfToken not found....");
   }
 
   // step 2 Account search in Policy Center
   let searchAccount =  apiContext.post('/pc/PolicyCenter.do', {
    form: {
        'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : process.env.account_number!,
        'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
        'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
        QuickJump : '',
        'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter' : 'NamedFilter/All open',
        'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter' : 'NamedFilter/Open with activity for me',
        'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter' : 'NamedFilter/Open with activity for me',
        'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter' : 'NamedFilter/Open with activity for me',
        csrfToken: csrfToken1,
        eventSource : 'TabBar-AccountTab-AccountTab_AccountNumberSearchItem_Button_act'
    }
   })
 
   expect((await searchAccount).ok()).toBeTruthy();
 
   let searchAccountText = await (await searchAccount).text();
   let $searchAccountText = cheerio.load(searchAccountText);
   let account = $searchAccountText(".gw-TitleBar--title").text().trim();
 
   expect(account).toBe('Account Summary: Test Account');
   //console.log("search account: ", account);
 
});
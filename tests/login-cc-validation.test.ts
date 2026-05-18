import { test, expect, request, chromium } from '@playwright/test';
 
test("login to PolicyCenter using API request context", async () => {
    const baseURL = 'https://dev.techieassociates.com';
 
    // Create a fresh API request context
    const apiContext = await request.newContext({ baseURL }); 

    //The confusion is because the word “environment” was used informally earlier.
//Here is the exact meaning:


//const apiContext = await request.newContext({ baseURL });


//This does **NOT** create a real server or website.
//`https://dev.techieassociates.com` already exists.

//What Playwright creates is simply an **API request context object** called `apiContext`.

//That object stores configuration like:

//* baseURL
//* cookies
//* headers
//* authentication

//So later when you do:


//await apiContext.get('/users');


//Playwright automatically converts it into:


//https://dev.techieassociates.com/users


//So the correct understanding is:

//* Website/server → already exists
//* `request.newContext()` → creates a Playwright helper object for 
// making API requests to that server easily

    //`request` can access `newContext()` because `request` is a Playwright fixture object of 
    // type `APIRequest`.
//`newContext()` is an instance method of the `APIRequest` class/interface.
// APIContexts(apiContext) are generally created first to deal with domain changes,
//Reusing common headers, authentication, cookies, and tokens
//Keeping API requests isolated from each other
//Cleaner and more maintainable test code

 
    // Step 1: Launch the login page
    const launchResponse = await apiContext.get('/pc/PolicyCenter.do');
    // `apiContext` can access `get()` because it is an object of type `APIRequestContext`.
//    `get()` is an instance method defined inside the `APIRequestContext` class/interface.
// launchResponse is an object of type APIResponse
// Here APIResponse object is just storing metadata like url, ok, body etc.,

    expect(launchResponse.ok()).toBeTruthy(); //Real-time meaning

//You are basically telling Playwright:

//"I sent a request to the login page.
//Please confirm that the server responded successfully."
// Here ok() is an instance method of the class APIResponse, that's why the object of
//  type APIResponse can access it
  
    // Step 2: Extract CSRF token from the HTML
    const responseText = await launchResponse.text();
    // Here text() method will only be providing the response body from the API response object
    //  in the form of a string.
    // so the responseText is a string type
    const match = responseText.match(/id=['"]csrfToken['"][^>]*value=['"]([^'"]+)['"]/i);
    // this match method usually returns an array of matched strings(or null if no match is found)
    const csrfToken = match?.[1] ?? ''; // Here csrf token extraction is happening, 
    console.log('csrf -------------> ' + csrfToken);
    if (!csrfToken) {
        throw new Error('CSRF token not found on login page');
    }
 
    // Step 3: Make the login POST call
    const loginResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'Login-LoginScreen-LoginDV-username': 'su',
            'Login-LoginScreen-LoginDV-password': 'gw',
            csrfToken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
        },
    });
 
    expect(loginResponse.ok()).toBeTruthy();
 
    const loginResponseText = await loginResponse.text()
 
    const match2 = loginResponseText.match(/id=['"]csrfToken['"][^>]*value=['"]([^'"]+)['"]/i);
    const csrfToken2 = match2?.[1] ?? '';
    console.log('csrf2 -------------> ' + csrfToken2);
    if (!csrfToken) {
        throw new Error('CSRF token not found on login page');
    }
 
    // Step 3: Make the login POST call
    const myActivitiesResponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            // Tab bar items (empty values if not used in this navigation)
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            QuickJump: '',
 
            // My Activities filter
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter': 'NamedFilter/All open',
 
            // My Submissions filter
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter': 'NamedFilter/Open with activity for me',
 
            // My Renewals filter
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter': 'NamedFilter/Open with activity for me',
 
            // Change Requests filter
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter': 'NamedFilter/Open with activity for me',
            csrfToken: csrfToken2,
            // Event source for navigation
            eventSource: 'Desktop-MenuLinks-Desktop_DesktopActivities_act'
        },
    });
 
     expect(myActivitiesResponse.ok()).toBeTruthy();
    // Extract response text
  const myActivitiesResponseText = await myActivitiesResponse.text();
 
  // Validate that "My Activities" panel is present
  const match1 = myActivitiesResponseText.match(/aria-label=['"]My Activities['"]/i);
  expect(match1).not.toBeNull();
 
  console.log("Navigation to My Activities tab succeeded");
});
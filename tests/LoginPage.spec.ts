import {test, request, expect} from "@playwright/test"
// here request object is named import, you must put curly braces around named imports

import * as cheerio   from "cheerio"
// I’m importing the Cheerio library using a namespace import so I can parse the HTML content received from the API responses 
// and extract required values using CSS selectors.

// What is a namespace import?
// A namespace import is a programming technique that brings all exported functions, classes, and variables from a module
// into a single object or container under one assigned name

import dotenv from 'dotenv'
dotenv.config()

test("Logging into PC", async({page}) => {
 
// When my test requests the custom fixture, Playwright's Test Runner initializes the fixture by executing its fixture function,
//  which creates an APIRequestContext object and provides it to the test through await use(context) for further use."

// Your custom fixture function executes once per test case that requests it, creates one APIRequestContext object, and provides that 
// same object for reuse throughout the test case. After the test finishes, the object is disposed of.

// When a test requests a custom fixture, Playwright's Test Runner executes its asynchronous fixture function.

// The moment this line gets executed, Playwright TestRunner will inject the page fixture into the test callback function because 
// only page fixture is requested using the test async callback function.

// Playwright's Test Runner:
// When you run a test case:
// 1. Playwright Test Runner assigns the test case to a worker process.
// 2. The worker process initializes the requested fixtures and their dependencies under the management of Playwright Test Runner.
// 3. Once all required fixtures are initialized and ready to use, Playwright invokes the test callback function.
// 4. Playwright provides (injects) the requested fixture values into the test callback function, 
// where they can be accessed or stored into a variable through object destructuring.

// Playwright passes an object containing the available fixtures as the first argument to your test callback function.
// I am using object destructuring to extract the required built-in fixtures like context, page, and request properties.
// You can use these fixtures directly inside your test. 


// test("verification of Quote Generation", async({context, page}) => {})
// In the above code, tell me
// 1. Why an arrow function is used as a callback function instead of a normal function?
// Using an arrow function is not mandatory.
// It is used because it is cleaner, modern, and the standard style in Playwright.


// Yes, the page fixture sets up the BrowserContext and Page before the test body runs,
//  so they are already available when I call page.context().addCookies().”

    const baseURL = "https://dev.techieassociates.com/"
    const apiContext = await request.newContext({baseURL})

// Why this is an async action?
// Creating a new API request context involves some internal setup work by Playwright
//  (allocuting resources, preparing cookie storage, applying any options like baseURL, headers, etc.)

    const response = await apiContext.get('pc/PolicyCenter.do')
    console.log("Headers are ", response.headers())
    // In Playwright (and most modern automation tools), actions like sending an HTTP request, waiting for a response, or 
    // navigating a page are asynchronous because they involve waiting for something outside your code to finish.

    // const {cookies} = await apiContext.storageState()

    // “I’m using object destructuring here.
    // The storageState() method returns an object that contains properties like cookies and origins.
// By writing const { cookies } = await apiContext.storageState(), I’m extracting only the cookies property from that object.”
    
    // await page.context().addCookies(cookies)
// I’m adding the cookies extracted from the APIRequestContext into the BrowserContext that belongs to the page fixture.


    // await page.goto(`${baseURL}pc/PolicyCenter.do`)
// I am using already created page to navigate to the application. Since the cookies are already present in the browser context, 
// browser opens the application in an authenticated state.
    //await page.pause()    

    // Validating the login page
    const responseText = await response.text()
    // The response.text() method reads the body of the HTTP response as plain text or string. Since the server returns an HTML page, 
    // I’m storing that HTML content in a string variable

    const $responseText = cheerio.load(responseText)
    // I am loading html string into cheerio library. 
    // Cheerio parses the string and builds its own internal tree structure and then returns a Cheerio object.
    // We use this Cheerio Object to query the parsed tree

    // Why Cheerio Library does parsing?
    // Without parsing, the library would only have a flat string and could not understand tags, hierarchy, 
    // attributes, or relationships between elements.

    //Important clarification:
    // Cheerio does not create a real browser DOM. It creates its own simplified tree that behaves similarly to a DOM for
    //  querying purposes. It is not the same as the DOM you see in Chrome DevTools.

    const loginLabel = $responseText('#Login-LoginScreen-LoginDV-username_Input .gw-label').text()
    // I am querying the parsed tree using a CSS selector to locate the Username label in the Cheerio Object and extracts 
    // its text content using Cheerio’s .text() method.

    // What is a CSS selector?
    // A CSS selector is a pattern that is used to target specific elements on a html page.
    // Example:
    // title Selector selects the <title> element
    // .login-btn Selector selects the elements with class='login-btn'
    // #username Selector selects the element with id="username"
    
    expect(loginLabel).toBe('Username')
    // This line asserts that the value of loginLabel variable is exactly equal to Username. If it's same, 
    // then test proceeds further, if not then the test is marked as failed.
    
    // Extracting csrf token
    const csrfToken = $responseText('#csrfToken').attr('value')
    if(!csrfToken){
        throw new Error("csrfToken is not found")
    }

    // A CSRF token is a security token that the server generates and expects the client to send back with form submissions.

    // It helps the server verify that the request is coming from a legitimate user and not from a malicious website.
    // ”How it is used in your test case (you can also mention this):
    // “In my test, after loading the login page, I extract the CSRF token from the HTML using Cheerio.

    // Then I include that token in every subsequent POST request.

    // If I don’t send the correct CSRF token, the server will reject the request.”

    // Log into PC
    const loginResponse = await apiContext.post('pc/PolicyCenter.do', {
        form : {
            'Login-LoginScreen-LoginDV-username': process.env.pc_username!,
            'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
            csrfToken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
        }
    })

    const {cookies} = await apiContext.storageState()
    await page.context().addCookies(cookies)
    await page.goto(`${baseURL}pc/PolicyCenter.do`)


    // Validation
    const loginResponseText = await loginResponse.text()
    const $loginResponseText = cheerio.load(loginResponseText)
    // We use the $ symbol as a naming convention to indicate that the variable is a Cheerio object.
    //  It helps distinguish it from other normal variables.”

    const mySummary = $loginResponseText('#Underwriter_MySummary-ttlBar .gw-TitleBar--title').text()
    expect(mySummary).toBe('My Summary')


})

console.log("Harrsha Guduru")

// Why Only Chromium Runs?
// When you click the green play button next to a single test in VS Code (the gutter icon), the Playwright Test extension 
// runs the test only on the first project (or the currently selected project in the Test Explorer). By default that is Chromium.

// How to run the test on all browsers?
// npx playwright test LoginPage

// 1. Inside the same test function → Sequential (paused)Look at this part of your code:
// Inside this one test, the code after each await does not run in parallel.

// It waits. Step by step.

// 2. Outside this test / other independent work → Can still runWhen your test hits an await, this particular test function is 
// paused.But:
// Other tests can still run (if you have parallel mode enabled)
// Timers, other network requests from different places, console logs from other places, etc. can still execute
// That’s what we mean by:“await only pauses this async function. Other independent tasks can still run.”

// Clear breakdown:
// Playwright sees async ({ page }) in your test.
// Before your test code runs, Playwright:
// Creates a new isolated BrowserContext
// Creates a Page inside that context
// Injects that page into your test

// Only then does your test function start executing.
// So when you reach page.context().addCookies(...), the context and page already exist.

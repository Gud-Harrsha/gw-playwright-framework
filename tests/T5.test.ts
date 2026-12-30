// Q) What is API Testing ?
// A) When someone says they are doing API testing for an application, they are directly interacting
//  with the application's backend API by sending HTTP requests to API endpoints 
// exposed by the application's web server (or API gateway/reverse proxy such as Nginx).

// Generally a application's web server will host the application(https://dev.techieassociates.com)
// the application link and base address of webserver that hosts that application can both be the same
// Application URL: https://zomato.com
// Web server base address: https://zomato.com
// Application URL: https://dev.techieassociates.com
// Web server base address: https://dev.techieassociates.com

// Q) What is API endpoint?
// A) An API endpoint is a specific URL path exposed by the application's backend API and 
// made reachable through the web server, which can be accessed using an HTTP request to perform a particular operation.
import {test, expect, request} from '@playwright/test'
import * as cheerio from 'cheerio'
import dotenv from 'dotenv'
import { APIRequestContext } from '@playwright/test'

test('Checking Policy Status', async({page}) => {
    dotenv.config()
    const baseURL = 'https://dev.techieassociates.com'
    let apiContext = await request.newContext({baseURL}) 
    
    // request.newContext({ baseURL }) is called.
    // It immediately returns a Promise.
    // await pauses your function until the API request context has been created.

    // "I use await for methods (asynchronous methods) that return a Promise, 
    // regardless of whether they take a long time or a short time to complete."

    // By mentioning {baseURL} inside the paranthesis of newContext() method
    // "I am providing the base address (origin) of the web server. 
    // Playwright appends resource paths such as /pc/PolicyCenter.do to this base address to construct the full URL."

    // "A web server has one base address (or origin), and many different URL paths (resources/endpoints) under that base address."

    // Once the above line gets executed, apiContext(an isolated http request session) is created 
    // which makes use of invisible http client(because it has access) provided by Playwright to send 
    // the http request to the web server

    // The invisible HTTP client is the piece of software inside Playwright that actually performs
    //  the HTTP communication with the server without opening a browser. It sends the http request to web server.

    // Here apiContext stores https://dev.techieassociates.com as its default base URL (server address)
    // Here apiContext does not launch or control a browser. 
    // It creates an object that can send HTTP requests directly to your application's web server.
    // This is why API testing with Playwright is often much faster than browser automation.
    // it bypasses the browser entirely and communicates directly with the server.
    
    let response = await apiContext.get('/pc/PolicyCenter.do') 
    // Here /pc/PolicyCenter.do is just the relative path and
    // https://dev.techieassociates.com/pc/PolicyCenter.do is the absolute path
    // When th line 
    // API response received from server after making get http request
    // Q) Tell me what the invisible http client is doing?
    // A) 1) It constructs the full URL
    // If your baseURL is https://dev.techieassociates.com and you call apiContext.get("/pc/PolicyCenter.do"), then it creates
    // https://guidewire.company.com/pc/PolicyCenter.do
    // 2) It creates http get request
    // It builds a http request similar to
    // GET /pc/PolicyCenter.do HTTP/1.1
    //Host: guidewire.company.com


    //Session-specific token

    let responsetext = await response.text()
    let $responsetext = cheerio.load(responsetext)
    let csrftoken = $responsetext('#csrfToken').attr('value')
        if(!csrftoken)
    {
        throw new Error("csrf token not found....");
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
}
)
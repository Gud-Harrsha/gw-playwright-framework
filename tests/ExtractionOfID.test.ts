import {request, test, expect} from '@playwright/test'
import * as cheerio from 'cheerio'
import dotenv from 'dotenv'
dotenv.config();
import { getKey } from './getKey';
import { Fields } from 'src/utilities/FieldsOfForm';



test("LoginPageValidation with IDExtraction", async({page}) => {

    const baseURL = 'https://qa.techieassociates.com'
    const context = await request.newContext({baseURL}) 
    const response = await context.get('/pc/PolicyCenter.do')
 

    // Extracting html data after landing in login page
    const responseText = await response.text()

    // Creating a cheerio object using responseText and cheerio library
    const $responseText = cheerio.load(responseText)

    // Login Page validation after landing in login page
    const username2 = $responseText('#Login-LoginScreen-LoginDV-username_Input .gw-label').text()
    expect(username2).toBe("Username")

    // csrf-token extraction by using cheerio object
    const csrftoken = $responseText('#csrfToken').attr('value')

    // csrf-token validation and printing First csrf-token
    if(!csrftoken)
        throw new Error("csrf-token not found")
    console.log("First csrf-token: ", csrftoken)

    // Getting the keys of the fields present in loginPage
    const usernameKey = getKey(Fields.Login, $responseText)
    const passwordKey = getKey(Fields.Password, $responseText)

    // Logging into application using post request and page object
    const loginResponse = await context.post('/pc/PolicyCenter.do', {
        form : {
            usernameKey: process.env.pc_username!,
            passwordKey: process.env.pc_password!,
            csrftoken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
        }
    })

    const loginResponseText = await loginResponse.text()
    const $loginResponseText = cheerio.load(loginResponseText)

    // After logging in, application provides a user specific csrf-token
    // csrf-token extraction
    const csrftoken2 = $loginResponseText('#csrfToken').attr('value')
    
    // Second csrf-token validation and printing second csrf-token
    if(!csrftoken)
        throw new Error("csrf-token not found")   
    console.log("Second csrf-token: ", csrftoken2)

    const { cookies } = await context.storageState();
    await page.context().addCookies(cookies);
    await page.goto('https://qa.techieassociates.com/pc/PolicyCenter.do');
   
})



// Here an isolated http request session is created for sending http requests
    // The key point is that baseURL is not the parameter of newContext()—it is a property inside the parameter.

    // The method signature is conceptually:
    // newContext(options?: APIRequestNewContextOptions)
    // Notice that the parameter is options, not baseURL.

    // The type of options is APIRequestNewContextOptions which is an object type(an interface), something like:
    // interface APIRequestNewContextOptions {
    // baseURL?: string;
    // timeout?: number;
    // ignoreHTTPSErrors?: boolean;
    // extraHTTPHeaders?: Record<string, string>;
    // ... }

    // So when you write:
    // request.newContext({ baseURL })

    // you are passing one object:
    // {
    //     baseURL: "https://qa.techieassociates.com"
    // }
    // This object matches the expected type APIRequestNewContextOptions.

    // When you write:
    // request.newContext(baseURL)
    // you are passing just a string:
    // "https://qa.techieassociates.com"

    // But newContext() is not expecting a string. 
    // It is expecting an object that may contain properties like baseURL, timeout, proxy, etc.

import { test as base, APIRequestContext, request, expect } from '@playwright/test'
const endpoint = '/pc/PolicyCenter.do'
import dotenv from 'dotenv'
dotenv.config()
import * as cheerio from 'cheerio'
const baseURL = 'https://dev.techieassociates.com'

type newFixture =
    {myFixture: {
    apiContext: APIRequestContext
    csrfToken: string} }
// A TypeScript type that defines the name and type of my custom fixture.

// Creating a Custom Test Function 
//let apiContext: APIRequestContext | undefined 
export const test = base.extend<newFixture>({ // Custom test function that allows my testcases to use myFixture
    myFixture:  async ({}, use) => { // Here I am defining a custom fixture using one asynchronous fixture function
          
        //if(!apiContext){ // Lazy initialization
           // const apiContext = await request.newContext()
        //}
        const apiContext = await request.newContext({baseURL})
        const endpoint = '/pc/policyCenter.do'

        // Accessing the login Page
        const loginPageResponse = await apiContext.get(endpoint)

        const $loginPageResponseText = cheerio.load(await loginPageResponse.text())
        const title = $loginPageResponseText('title').text()
        expect(title).toBe('[DEV mode - 10.2.4.2029] Guidewire PolicyCenter')

        // Extracting csrf token before logging into the application
        const csrfToken = $loginPageResponseText('#csrfToken').attr('value')

        // Logging into the application
        const loginResponse = await apiContext.post(endpoint, {
            form : {
                'Login-LoginScreen-LoginDV-username': process.env.pc_username!,
                'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
                csrfToken: csrfToken!,
                eventSource: 'Login-LoginScreen-LoginDV-submit_act'
            }
        })

        const $loginResponseText = cheerio.load(await loginResponse.text())
        const desktop = $loginResponseText('[aria-label="Desktop"]').text()
        expect(desktop).toBe('Desktop')

        // Extracting csrf token after logging into the application
        const csrfToken2 = $loginResponseText('#csrfToken').attr('value')




        await use({apiContext,
                csrfToken: csrfToken2!
        })
        await apiContext.dispose()
    }
})

// Explanation of extend method (it is a generic method)
// Generic methods can accept different types as generic type arguments, but those types must satisfy the constraints
//  declared by the method. 

// Although extend() is a generic method which supports generic type parameters, its generic type arguments must 
// satisfy specific constraints.
// This is because Playwright's extend() expects generic type arguments representing objects containing fixture names and their types.

// extend method Extends Playwright's existing test function with your custom fixture.
// test.extend() accepts two generic type parameters (T and W) and one regular parameter (fixtures).

// Simplified method signature of extend method:
// extend<T, W>(fixtureDefinitions))  // Here T is generic type argument
// Here T defines the names and types of custom test-scoped fixtures.

// Regular Parameter - fixtureDefinitions
// Explanation - An object containing the actual Fixture Definitions(fixtures and their implementations.)

// Explanation of line 9
// When defining a custom Playwright fixture using an asynchronous fixture function, the function receives two parameters:
// 1. First parameter ("Fixture Dependencies"): An object containing the available fixtures. You use destructuring
//  to request the fixtures your custom fixture depends on. If it is empty like this {}, then it means that our custom fixture 
// doesn't need any other fixtures.
// 2. Second parameter ("use"): A callback function provided by Playwright, you should call it to supply your custom 
// fixture's value to the testcase.

// Explanation of line 9
// In your code, the fixture definition is the myFixture property along with its asynchronous function.
// Here:
// myFixture — The name of your custom fixture.
// async ({}, use) => { ... } — The fixture function that defines how the fixture is initialized, provided to the test, and cleaned up.
// apiContext — the "Fixture value" provided to your test through await use(apiContext).

// What is a "Fixture Definition"?
// A Fixture Definition defines how a fixture is initialized, provided, and cleaned up.
// What is a "Fixture Value"?
// A Fixture value is the actual value supplied to the test, which can be an object, string, number, or another type.


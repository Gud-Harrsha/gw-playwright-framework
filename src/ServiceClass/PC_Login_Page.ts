import Logindata from 'src/utilities/Logindata.json'
import {APIRequestContext} from '@playwright/test';
import * as cheerio from 'cheerio'
import { expect, Page } from "playwright/test";
import {test} from 'src/Custom_Fixtures/Custom_apiContext'
import { BaseClass } from 'src/utilities/baseClass';
import { APIResponse } from '@playwright/test';
import dotenv from 'dotenv'// dotenv object is imported from dotenv module
dotenv.config()

export class PC extends BaseClass{
    //constructor(private apiContext: APIRequestContext, private endpoint: string, private page : Page) {}
//constructor parameters are not automatically class properties. Hence, the error Property 'apiContext' does not exist on type 'PC'
// Use access modifiers in the constructor: 
// // class PC {
//     constructor(
//         private apiContext: APIRequestContext, // Here, the class property apiContext is created
//         private endpoint: string // Here, the class property endpoint is created
//     ) {}
// }
// then, TypeScript automatically creates and initializes:
// private apiContext: APIRequestContext;
// private endpoint: string;
    private csrftoken!: string
    
// Action : Accessing the login Page
    private async accessLoginPage(): Promise<APIResponse> {
        return await this.apiContext.get(this.endpoint)
    }

    
    // LoginPage Validation
    private async loginPageValidation(response: APIResponse) : Promise<cheerio.CheerioAPI>{
        const $loginPageText = cheerio.load(await response.text())
        const loginPageValid = $loginPageText('#Login-LoginScreen-LoginDV-username_Input .gw-label').text()
        expect(loginPageValid).toContain("Username")
        return $loginPageText
    }

    // Combined
    // csrf token extraction at login page
    async tokenBeforeLogin() {
        const $csrftoken = await this.loginPageValidation(await this.accessLoginPage())
         this.csrftoken = $csrftoken('#csrfToken').attr('value')!
        if(!this.csrftoken)throw new Error("csrf token not found")
        console.log("csrftoken: ", this.csrftoken)
        return this.csrftoken
    }

    // Action: Logging into the PC(Policy Center) - lands in Desktop Screen
    private async login(token: string): Promise<APIResponse> {
        const loginResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'Login-LoginScreen-LoginDV-username': process.env.pc_username!,
                'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
                csrfToken: token,
                eventSource: 'Login-LoginScreen-LoginDV-submit_act'
            }
        })
        return loginResponse    
    }

    // DesktopPage Validation
    private async desktopPageValidation(response: APIResponse) : Promise<cheerio.CheerioAPI> {
        const $desktopPageText = cheerio.load(await response.text())
        const desktopPageValid = $desktopPageText('#Underwriter_MySummary-ttlBar .gw-TitleBar--title').text()
        expect(desktopPageValid).toContain("My Summary")
        return $desktopPageText
    }

    // Combined: csrf token extraction after logging in
    async tokenAfterLogin(): Promise<string>{
        const $csrftoken2 = await this.desktopPageValidation(await this.login(await this.tokenBeforeLogin()))
        const csrftoken2 = $csrftoken2('#csrfToken').attr('value')
        if(!csrftoken2)throw new Error("csrftoken2 not found")
        console.log("csrftoken2: ", csrftoken2)
        return csrftoken2
    }

    // Calling 2 methods for 2 tokens
    async login_PC() : Promise<string>{
        
        const csrftoken2 = await this.tokenAfterLogin()
        // const {cookies} = await this.apiContext.storageState()
        // await this.page.context().addCookies(cookies)
        // await this.page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)
        return csrftoken2
    }
}
        
            // error (small e)
            // error is just a variable name. It has no special meaning.
            // Error (capital E)
            // Error is a built-in JavaScript/TypeScript class used to create error objects.
    
    

    

 
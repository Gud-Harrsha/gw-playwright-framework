import Logindata from 'src/utilities/Logindata.json'
import {APIRequestContext} from '@playwright/test';
import * as cheerio from 'cheerio'
import { expect, Page } from "playwright/test";
import {test} from 'src/Custom_Fixtures/Custom_apiContext'
import { BaseClass } from 'src/utilities/baseClass';
import { APIResponse } from '@playwright/test';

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

// Actions
    private async accessLoginPage(): Promise<APIResponse> {
        return await this.apiContext.get(this.endpoint)
    }
    private async login(csrftoken: string): Promise<APIResponse> {
        const loginResponse = await this.apiContext.post(this.endpoint, {
            form : {
                'Login-LoginScreen-LoginDV-username': process.env.pc_username!,
                'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
                csrfToken: csrftoken,
                eventSource: 'Login-LoginScreen-LoginDV-submit_act'
            }
        })
        return loginResponse    
    }

    // Validations
    // LoginPage Validation
    private async loginPageValidation(response: APIResponse) : Promise<cheerio.CheerioAPI>{
        const $loginPageText = cheerio.load(await response.text())
        const loginPageValid = $loginPageText('#Login-LoginScreen-LoginDV-username_Input .gw-label').text()
        expect(loginPageValid).toContain("Username")
        return $loginPageText
    }
    // DesktopPage Validation
    private async desktopPageValidation(response: APIResponse) : Promise<cheerio.CheerioAPI> {
        const $desktopPageText = cheerio.load(await response.text())
        expect($desktopPageText('#Underwriter_MySummary-ttlBar .gw-TitleBar--title').text()).toContain("My Summary")
        return $desktopPageText
    }

    // Combined
    // csrf token extraction at login page
    private async tokenBeforeLogin() : Promise<string> {
        const $csrftoken = await this.loginPageValidation(await this.accessLoginPage())
        const csrftoken = $csrftoken('#csrfToken').attr('value')
        if(!csrftoken)throw new Error("csrf token not found")
        console.log("csrftoken: ", csrftoken)
        return csrftoken
    }
    private async tokenAfterLogin(): Promise<string>{
        const $csrftoken2 = await this.desktopPageValidation(await this.login(await this.tokenBeforeLogin()))
        const csrftoken2 = $csrftoken2('#csrfToken').attr('value')
        if(!csrftoken2)throw new Error("csrftoken2 not found")
        console.log("csrftoken2: ", csrftoken2)
        return csrftoken2
    }

    // Calling 2 methods for 2 tokens
    async login_PC() : Promise<string>{
        //const csrftoken = await this.tokenBeforeLogin()
        const csrftoken2 = await this.tokenAfterLogin()
        const {cookies} = await this.apiContext.storageState()
        // await this.page.context().addCookies(cookies)
        // await this.page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)
        return csrftoken2
    }
}
        
            // error (small e)
            // error is just a variable name. It has no special meaning.
            // Error (capital E)
            // Error is a built-in JavaScript/TypeScript class used to create error objects.
    
    

    

 
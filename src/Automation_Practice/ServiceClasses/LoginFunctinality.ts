import {request, expect, APIRequestContext, APIResponse} from '@playwright/test'
import * as cheerio from 'cheerio'
import { relativePath } from 'tests/ID-Extraction.test';
import { getFormKey } from 'tests/getFormKey';
import { getEventSource } from 'src/utilities/eventSource';


export class Login {
    private userNameKey!: string
    private passwordKey!: string
    private loginEventSourceKey!: string

    // Accessing the login Page
    private async accessLoginPageAction(context: APIRequestContext) {   
        return await context.get(relativePath);  
    }

    private async accessLoginPageValidation(response: APIResponse): Promise<string> {
         
        const $loginPageResponseText = cheerio.load(await response.text())
        
        const userName = $loginPageResponseText('#Login-LoginScreen-LoginDV-username_Input .gw-label').text().trim();
        expect(userName).toBe('Username');
        
        const csrfToken = $loginPageResponseText('#csrfToken').attr('value');
        if(!csrfToken)
        {
        throw new Error('csrfToken not found');
        }
        console.log("csrfToken: ",csrfToken);
            
        // Find Id's
        this.userNameKey= getFormKey('Username', $loginPageResponseText);
        this.passwordKey = getFormKey('Password', $loginPageResponseText);
        this.loginEventSourceKey = getEventSource('Log In', $loginPageResponseText);
        return csrfToken
    }

    // Accessing and validating the login page(Combined)
    private async accessLoginPageCombined(context: APIRequestContext): Promise<string>{
        return await this.accessLoginPageValidation(await this.accessLoginPageAction(context))
    }

    // Login Action Method (Provide Username and Password)
    private async loginAction(context: APIRequestContext, token: string){
        
        const loginResponse = await context.post(relativePath, {
            form: {
                [this.userNameKey]: process.env.pc_username!,
                [this.passwordKey]: process.env.pc_password!,
                token,
                eventSource: this.loginEventSourceKey
            }
        })
        return loginResponse
    }

    private async loginValidation(response: APIResponse): Promise<{csrfToken2: string, $loginResponseText: cheerio.CheerioAPI}>{
        const $loginResponseText = cheerio.load(await response.text())
        const mySummary = $loginResponseText('#Underwriter_MySummary-ttlBar .gw-TitleBar--title').text().trim()
        expect(mySummary).toBe("My Summary")
        const csrfToken2 = $loginResponseText('#csrfToken').attr('value')
        if(!csrfToken2)
            throw new Error(`${csrfToken2} is not found`)
        console.log("csrftoken2: ", csrfToken2)
        return {csrfToken2, $loginResponseText}
    }

    private async loginCombined(context: APIRequestContext, token: string){
        return await this.loginValidation(await this.loginAction(context, token))
    }

    async loginFunctionality(context: APIRequestContext){
        const token1 = await this.accessLoginPageCombined(context)
        return await this.loginCombined(context, token1)
    }
}

//     private userName_key!: string
//. What does ! tell TypeScript?

// When you write:

// private userName_key!: string;

// you are telling TypeScript:

// "I know this property isn't initialized here, but trust me — it will definitely be assigned before I use it."

// The ! doesn't assign any value.

// It only tells the TypeScript compiler not to complain about definite assignment.

// For example:

// class User {
//     private userName_key!: string;

//     setUserName(name: string) {
//         this.userName_key = name;
//     }
// }

// TypeScript accepts this because you have asserted that you will take care of assigning the property.
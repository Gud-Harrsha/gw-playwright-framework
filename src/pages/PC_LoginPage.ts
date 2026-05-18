import { APIRequestContext, APIResponse, expect } from "@playwright/test";
import { promises } from "node:dns";
import * as cheerio from 'cheerio'
 
class PC_LoginPage
{
    // Actions
    async login(csrfToken : string, apiContext : APIRequestContext) : Promise<{loginResponse:APIResponse, apiContext: APIRequestContext}>
    {
        const loginResponse = await apiContext.post('/pc/PolicyCenter.do',{
        form: {
            'Login-LoginScreen-LoginDV-username': process.env.PC_USERNAME!,
            'Login-LoginScreen-LoginDV-password': process.env.PC_PASSWORD!,
            csrfToken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
        }
 
    });
    return {
        loginResponse: loginResponse,
        apiContext: apiContext
 
    }
   
    }
    //Validations
    async loginValidation(response: APIResponse) : Promise<cheerio.CheerioAPI>
    {
        const loginResponseText = await response.text();
        const $loginResponseText = cheerio.load(loginResponseText);
        const desktop = $loginResponseText('#TabBar-DesktopTab')
        console.log(desktop)
        expect(desktop.length).toBe(1);
 
        return $loginResponseText
    }
   
    //Combined
 
    async loginToPc(csrfToken: string, apiContext: APIRequestContext): Promise<{ csrfToken: string, apiContext: APIRequestContext }> {
 
    const response = await this.login(csrfToken, apiContext)
 
    const $validationResponseText =await this.loginValidation(response.loginResponse)
 
    const extractCsrfToken =$validationResponseText('#csrfToken').attr('value')
 
    if (!extractCsrfToken)
    {
        throw new Error("csrfToken not found....")
    }
       
    return {
        csrfToken: extractCsrfToken,
        apiContext: response.apiContext
    }
}
}

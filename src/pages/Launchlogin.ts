import { APIRequestContext, APIResponse, expect } from "@playwright/test";
import * as cheerio from "cheerio";
 
class PC_LaunchLogin {
    // Actions
    async launchPCLogin(apiContext : APIRequestContext) : Promise<{ response : APIResponse, LoginAPIContext : APIRequestContext}> {
          const response = await apiContext.get('/pc/PolicyCenter.do');
          return {
          response : response,
          LoginAPIContext : apiContext
          }
 
    }
    // Validations
    async loginValidation(response : APIResponse) : Promise<cheerio.CheerioAPI>{
        const responseText = await response.text();
        const $ = cheerio.load(responseText);
        const username_text = $('#Login-LoginScreen-LoginDV-username_Input');
        expect(username_text.length).toBe(1);
       return $;
 
    }
    // Combined
    async launch_PC(apiContext : APIRequestContext)  : Promise<{csrfToken : string, apiContext : APIRequestContext}>{
      const { response,  LoginAPIContext } =  await this.launchPCLogin(apiContext);
      const ExtractCsrfToken = await this.loginValidation(response);
      const  csrfToken = ExtractCsrfToken('#csrfToken').attr('value');
      if(!csrfToken) throw new Error('CSRF Token is not found on Login Page');
      return  {
        csrfToken : csrfToken,
        apiContext :LoginAPIContext
      }
    }
}
 
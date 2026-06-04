import { APIRequestContext } from "@playwright/test";

export class APIResponse {
     APIendpoint: string = 'pc/PolicyCenter.do'
    async postCall( apiContext: APIRequestContext, form: Record<string, string>) {
        
        
        return await apiContext.post(this.APIendpoint, {form: form})
    }
}
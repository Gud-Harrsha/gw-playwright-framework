import{test, expect, request} from '@playwright/test'
import dotenv from 'dotenv'
dotenv.config();
import * as cheerio from 'cheerio';
 
test('navigation to other policy transaction', async({page}) =>{
    let baseURL = "https://dev.techieassociates.com";
 
    let apiContext = await request.newContext({baseURL});
   
    let response = apiContext.get('/pc/PolicyCenter.do');
    expect((await response).ok()).toBeTruthy();
 
    let responseText = await (await response).text();
    let $responseText = cheerio.load(responseText);
    let csrfToken = $responseText('#csrfToken').attr('value');
    console.log("csrfToken: ", csrfToken);
 
    if(!csrfToken)
    {
        throw new Error("csrf not found....");
    }
 
    // step 1 login to PC using user name and password
    let loginResponse = apiContext.post('/pc/PolicyCenter.do',{
        form: {
            'Login-LoginScreen-LoginDV-username': process.env.pc_username!,
            'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
            csrfToken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
        }
    })
 
    expect((await loginResponse).ok()).toBeTruthy();
 
     const { cookies } = await apiContext.storageState();
     await page.context().addCookies(cookies);
     await page.goto(`${baseURL}/pc/PolicyCenter.do`);
 
   let loginResponseText = await (await loginResponse).text();
   
   let $loginResponseText = cheerio.load(loginResponseText);
   let csrfToken1 = $loginResponseText('#csrfToken').attr('value')
   console.log("csrfToken: ", csrfToken1);
 
   if(!csrfToken1)
   {
        throw new Error("csrfToken not found....");
   }
 
   // step2 navigate to other policy transaction
   let otherPolicyTransaction = apiContext.post('/pc/PolicyCenter.do', {
    form: {
        'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
        'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
        'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
        QuickJump : '',
        'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter' : 'NamedFilter/All open',
        'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter' : 'NamedFilter/Open with activity for me',
        'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter' : 'NamedFilter/Open with activity for me',
        'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter' : 'NamedFilter/Open with activity for me',
        csrfToken: csrfToken1,
        eventSource: 'Desktop-MenuLinks-Desktop_DesktopOtherWorkOrders_act'
    }
   })
 
   expect((await otherPolicyTransaction).ok()).toBeTruthy();
 
   let otherPolicyTransactionText = await (await otherPolicyTransaction).text();
   let $otherPolicyText= cheerio.load(otherPolicyTransactionText);
   let otherPolicy = $otherPolicyText('#gw-title').attr('data-gw-info')?.split(')')[1]?.trim() ?? '';
   console.log("other policy transaction: ", otherPolicy);
 
   expect(otherPolicy).toBe('Other Policy Transactions');
 
   console.log("other policy transaction navigation success....");
 
   // step 3 click on type(Rewrite Full Term)
   let type = apiContext.post('/pc/PolicyCenter.do', {
    form: {
        'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
        'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
        'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
        QuickJump : '',
        'DesktopOtherWorkOrders-DesktopOtherWorkOrdersScreen-DesktopOtherWorkOrdersLV-workOrdersFilter' : 'NamedFilter/Open with activity for me',
        csrfToken: csrfToken1,
        eventSource: 'DesktopOtherWorkOrders-DesktopOtherWorkOrdersScreen-DesktopOtherWorkOrdersLV-0-Type_act'
    }
   })
 
   expect((await type).ok()).toBeTruthy();
 
   let typeText = await (await type).text();
   let $typeText = cheerio.load(typeText);
   let typeMatch = $typeText('#gw-title').attr('data-gw-info')?.split(')')[1]?.trim() ?? '';
   console.log("type match: ", typeMatch);
 
   expect(typeMatch).toBe('Quote');
 
   console.log("page opened success....");
 
});
import{test, expect, request} from '@playwright/test'
import dotenv from 'dotenv'
dotenv.config();
import * as cheerio from 'cheerio';

import { match } from 'node:assert';
 
// 
 test('account exist or not using API Request Context', async({page}) =>{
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
 
    // step 1 login to Policy Center
    let loginResponse = await apiContext.post('/pc/PolicyCenter.do',{
        form: {
            'Login-LoginScreen-LoginDV-username': process.env.pc_username!,
            'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
            csrfToken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
        }
    })
 
    expect((await loginResponse).ok()).toBeTruthy();
 

 
   let loginResponseText = await loginResponse.text();
   
   let $loginResponseText = cheerio.load(loginResponseText);
   let csrfToken1 = $loginResponseText('#csrfToken').attr('value')
   //console.log("csrfToken: ", csrfToken1);
 
   if(!csrfToken1)
   {
        throw new Error("csrfToken not found....");
   }
 
   // step 2 click on new Account
   let enterAccountInfo = apiContext.post('/pc/PolicyCenter.do', {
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
        eventSource: 'TabBar-AccountTab-AccountTab_NewAccount_act'
    }
   });
 
   let enterAccountInfoText = await (await enterAccountInfo).text();
   let $enterAccountInfoText = cheerio.load(enterAccountInfoText);
   let match = $enterAccountInfoText('#gw-title').attr('data-gw-info')?.split(')')[1]?.trim() ?? '';
 
   expect(match).toBe("Enter Account Information");
   
 
   // step 3 enter first name and last name and search
   let accountInfo = await apiContext.post('/pc/PolicyCenter.do', {
    form: {
        'TabBar-AccountTab-AccountTab_AccountNumberSearchItem' : '',
        'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem' : '',
        'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem' : '',
        QuickJump : '',
        'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalContactNameInputSet-Name' : '',
        'NewAccount-NewAccountScreen-NewAccountSearchDV-CompanyNameExact' : 'true',
        'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName' : LoginData.FIRST_NAME,
        'NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-LastName' : LoginData.LAST_NAME,
        'NewAccount-NewAccountScreen-NewAccountSearchDV-FirstNameExact' : 'true',
        'NewAccount-NewAccountScreen-NewAccountSearchDV-LastNameExact' : 'true',
        'NewAccount-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country' : '',
        'NewAccount-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-City' : '',
        'NewAccount-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-County' : '',
        'NewAccount-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-State' : '',
        'NewAccount-NewAccountScreen-NewAccountSearchDV-AddressOwnerAddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode' : '',
        csrfToken : csrfToken1,
        eventSource: 'NewAccount-NewAccountScreen-NewAccountSearchDV-SearchAndResetInputSet-SearchLinksInputSet-Search_act'
    }
   });
 
//         const { cookies } = await apiContext.storageState();
//      await page.context().addCookies(cookies);
//      //await page.goto(`${baseURL}/pc/PolicyCenter.do`);   
   
//    let accountInfoText = await accountInfo.text();
 
//     if((accountInfoText).includes('The search returned zero results.')){
//            throw new Error("Account not existed");
//    }
//    else{
//         const $accountInfoText = cheerio.load(accountInfoText);
//         const match1= $accountInfoText('#NewAccount-NewAccountScreen-NewAccountSearchResultsLV--label').text() ?? '';
//         expect(match1).toBe('Search Results');
//         console.log("Account already existed....");
//    }
});
 
 
const Names = [
    'Harrsha Hilarious Guduru',
    'Aura Advance Arun',
    'Nikhil Nexus Nice',
    'Bombastic Base Bhavya',
    'All-in-one Alchemist Atharva'
]

for (let name of Names){

    const parts = name.split(" ")
    console.log(parts)
    const firstName = parts.slice(0, -1).join(' ')
    const lastName = parts[parts.length - 1]
    console.log(`FirstName : ${firstName}`)
    console.log( `LastName : ${lastName}`)


}
 
 
 
 
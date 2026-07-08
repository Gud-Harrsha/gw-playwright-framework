import * as cheerio from 'cheerio'
import {expect, request, test} from '@playwright/test'
 
// let $exposure = cheerio.load(response);
// let match = $exposure('#gw-title').attr('data-gw-info')?.split(')')[1]?.trim() ?? '';
// expect(match).toBe("Exposure")
 
 
 
test("validate pageTitle", async() =>{
    const response = `<div id=DesktopExposures-DesktopExposuresScreen-0" class="gw-TitleBarWidget gw-styleTag--CenterPanelWidget gw-isScreenTitle gw-heading-1" role="group"><div class="gw-TitleBar--titles--container"><div class="gw-TitleBar--title" role="heading" aria-level="1">Exposures</div></div><div class="gw-TitleBar--children"></div></div>`
    const expectTitle = "Exposures"
    console.log(pageLoad(expectTitle, response));
});
 
function pageLoad(page: string, response: string): boolean
{
    let $exposure = cheerio.load(response);
    let match = $exposure('.gw-TitleBar--title[role="heading"]').first().text().trim();
    expect(match).toBe("Exposures")
    return match === page;
}



























test('MyActivities screen validation', async({page}) => {
    //dotenv.config();
    const baseURL = 'https://dev.techieassociates.com'
    let apiContext = await request.newContext({baseURL}) // invisible http client creation
    let response = await apiContext.get('/pc/PolicyCenter.do') // API response received from server after making get http request

    //Session-specific token
    let responsetext = await response.text()
    let $responsetext = cheerio.load(responsetext)
    const csrftoken = $responsetext('#csrfToken').attr('value')
        if(!csrftoken)
    {
        throw new Error("csrf not found....");
    }

    console.log(csrftoken)

    // Step1: Log into the PC

    let loginresponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'Login-LoginScreen-LoginDV-username': Logindata.username,
            'Login-LoginScreen-LoginDV-password': Logindata.password,
            csrftoken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
        }
    })

    let loginresponsetext = await loginresponse.text()
    let $loginresponsetext = cheerio.load(loginresponsetext)
    const csrftoken2 = $loginresponsetext('#csrfToken').attr('value')
    
    // Step 2: Accessing My Activities Screen

    let Activitiesresponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'TabBar-AccountTab-AccountTab_AccountNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_SubmissionNumberSearchItem': '',
            'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': '',
            QuickJump: '',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter': 'NamedFilter/All open',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter': 'NamedFilter/Open with activity for me',
            'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter': 'NamedFilter/Open with activity for me',
            csrfToken: csrftoken2!,
            eventSource: 'Desktop-MenuLinks-Desktop_DesktopActivities_act' 
        }
    })

    let Activitiesresponsetext = await Activitiesresponse.text()
    let $Activitiesresponsetext = cheerio.load(Activitiesresponsetext)
    let data8 = $Activitiesresponsetext('#DesktopActivities-DesktopActivitiesScreen-0 .gw-TitleBar--title').text()
    expect(data8).toContain('My Activities')
    
    const { cookies } = await apiContext.storageState();
    await page.context().addCookies(cookies);

    // Step 2: Navigate to application
    await page.goto(`${baseURL}/pc/PolicyCenter.do`);    

})

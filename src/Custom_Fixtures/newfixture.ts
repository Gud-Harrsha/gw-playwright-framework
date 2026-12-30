import { test as base, APIRequestContext, request, expect } from '@playwright/test'
const endpoint = '/pc/PolicyCenter.do'
import dotenv from 'dotenv'
dotenv.config()
import * as cheerio from 'cheerio'
const baseURL = 'https://dev.techieassociates.com'
import Exam from 'src/utilities/Exam.json'

type newFixture =
    {
        myFixture: {
                        apiContext: APIRequestContext,
                        csrfToken: string,
                        endpoint : string,
                        date: string
                    }
    }
// A TypeScript type that defines the name and type of my custom fixture.

// Creating a Custom Test Function 
//let apiContext: APIRequestContext | undefined 
export const test = base.extend<newFixture>({ // Custom test function that allows my testcases to use myFixture
    myFixture:  async ({page}, use) => { // Here I am defining a custom fixture using one asynchronous fixture function
          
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

        // Search for a policy and land in Policy Summary Screen
        const policySearchResponse = await apiContext.post(endpoint, {
            form : {
                'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem': Exam.policyNumber,
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyActivitiesListViewTile-MyActivitiesListViewTile_LV-activitiesFilter': 'NamedFilter/All open',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MySubmissionsListViewTile-MySubmissionsListViewTile_LV-submissionsFilter': 'NamedFilter/Open with activity for me',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-MyRenewalListViewTile-MyRenewalListViewTile_LV-renewalsFilter': 'NamedFilter/Open with activity for me',
                'Underwriter_MySummary-UnderwriterMySummaryDashboard-ChangeRequestsListViewTile-ChangeRequestsListViewTile_LV-workOrdersFilter': 'NamedFilter/Open with activity for me',
                csrfToken: csrfToken2!,
                eventSource: 'TabBar-PolicyTab-PolicyTab_PolicyRetrievalItem_Button_act'
            }
        })

        // const {cookies} = await apiContext.storageState()
        // await page.context().addCookies(cookies)
        // await page.goto('https://dev.techieassociates.com/pc/PolicyCenter.do')

        const $policySearchResponseText = cheerio.load(await policySearchResponse.text())

        const object = {
            submission: $policySearchResponseText('#PolicyFile_Summary-PolicyOverviewDashboard-CompletedPolicyTransactionsListViewTile-CompletedPolicyTransactionsListViewTile_LV-1-Type .gw-value-readonly-wrapper').text(),
            change: $policySearchResponseText('#PolicyFile_Summary-PolicyOverviewDashboard-CompletedPolicyTransactionsListViewTile-CompletedPolicyTransactionsListViewTile_LV-0-Type .gw-value-readonly-wrapper').text()
        }

        // expect(object).toEqual({
        //     submission: 'Submission',
        //     change: 'Policy Change'
        // })

        const date = $policySearchResponseText('#PolicyFile_Summary-PolicyOverviewDashboard-CompletedPolicyTransactionsListViewTile-CompletedPolicyTransactionsListViewTile_LV-0-EffectiveDate .gw-value-readonly-wrapper').text()

        // Start a new Change Transaction
        const changeResponse = await apiContext.post(endpoint, {
            form : {
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg_date': date,
                'PolicyFile-PolicyFileAcceleratedMenuActions-PolicyPeriodEffDateID-PolicyPeriodEffDateID_Arg': date,
                csrfToken: csrfToken2!,
                eventSource: 'PolicyFile-PolicyFileMenuActions-PolicyFileMenuActions_NewWorkOrder-PolicyFileMenuActions_ChangePolicy_act'
            }
        })

        const $changeResponseText = cheerio.load(await changeResponse.text())
        const screenTitle = $changeResponseText('.gw-TitleBar--title').text()
        expect(screenTitle).toBe("Start Policy Change")

        await use({apiContext,
                csrfToken: csrfToken2!,
                endpoint: endpoint,
                date: date
        })
        await apiContext.dispose()
    }
})
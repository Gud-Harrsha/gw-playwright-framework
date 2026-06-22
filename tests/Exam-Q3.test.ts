import {request, expect} from '@playwright/test'
import dotenv from 'dotenv'
import * as cheerio from 'cheerio'
import Logindata from '../src/utilities/Logindata.json'
import { end } from 'cheerio/dist/commonjs/api/traversing'
import { PC } from 'src/ServiceClass/PC_Login_Page'
const endpoint = '/pc/PolicyCenter.do'
import {test} from 'src/Custom_Fixtures/Custom_apiContext'
import { newSubmission } from 'src/ServiceClass/NewSubmission'
import { BaseClass } from 'src/utilities/baseClass'
import { Endpoint } from 'src/Constants/constants'
import {PagesManager} from 'src/utilities/pageManager'
import { PolicyInfo } from 'src/pages/pages_Q3/policy-info'

test("Commercial Property Submission with Multiple Buildings", async({page, Context}) => {
    dotenv.config()
    BaseClass.setAPIContext(Context)
    BaseClass.setPage(page)

    const pm = new PagesManager()
    const csrftoken2 = await pm.login_object.login_PC()

    const {cookies} = await Context.storageState()
    await page.context().addCookies(cookies)
    await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)
  
    //Step 2: Click on Actions and then Create new Account 
    BaseClass.setCsrfToken(csrftoken2)
    const accNumber = await pm.createAccount_obj.accountCreation()
    console.log("account_number: ", accNumber)
    // const output = await createAccount_obj.enterDetails()
    // console.log("output: ", output)

    // Step 3: Click on New Submission
     const $ = await pm.newSubmission_obj.newSubmissionAction()

    // Step 4: In Policy Info. screen Click on Next  button
        await pm.policyInfo_obj.policyInfo($)

    // Step 5: In Buildings and Location screen, click on add new building and fill the fields in the details screen and navigate to Coverages Tab
    //const $covergaesText = await pm.newBuilding_obj.allmethods()

    // Step 6: In Coverages Tab, fill the required field and click OK (will land in Buildings and Locations screen)
    //await pm.coverages_obj.okAV($covergaesText)

    // Step 7: 3 Buildings should be added in Buildings and Locations screen
    await pm.buildingsAndLocations_obj.blankets()

    // Step 8: Click Rate button in Blankets screen and navigate to Quote screen
        await pm.blankets_obj.rateAV()

    // step 9: Click on finish quote button in quote screen
    await pm.quote_obj.allActionsPerformed()

    // Step 10: In Submission bound screen, click on view your Policy to see Policy Summary screen
    await pm.policySummary_obj.viewYourPolicyCombined()

})
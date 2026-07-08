import {request, expect} from '@playwright/test'
import dotenv from 'dotenv'
import * as cheerio from 'cheerio'
import Logindata from 'src/utilities/Logindata.json'

const endpoint = '/pc/PolicyCenter.do'
import { APIRequestContext, APIResponse } from '@playwright/test'
import {test} from 'src/Custom_Fixtures/Custom_apiContext'
import { BaseClass } from 'src/utilities/baseClass'
import { Endpoint } from 'src/Constants/constants'
import {PagesManager} from 'src/utilities/pageManager'
// testing with Excel data
import { ExcelReader } from 'src/utilities/ExcelData'
import { HO_PC_Coverages } from 'src/pages/pages_Q2/HO_PC_Coverages'
 //import {data} from 'src/utilities/TestHelper'
import { dataMapper, DataMapper } from 'src/utilities/MappingData'
import { PC_HO_Cancellation } from 'src/ServiceClass/PC_HO_Cancellation'
import { AccountCreation } from 'src/ServiceClass/AccountCreation'
import { PC_HO_NewSubmission } from 'src/ServiceClass/PC_HO_NewSubmission'
import { ExcelDataInput } from 'src/utilities/TestData/ExcelDataInput'
import { TestDataManager } from 'src/utilities/TestData/TestDataManager'
// import { data } from 'node_modules/cheerio/dist/esm/api/attributes'


test("Homeowners Policy Cancellation verification", async({page, Context}) => {
    BaseClass.setAPIContext(Context)
    BaseClass.setPage(page)

    const pm = new PagesManager()
    // Step1: Log into PC(Policy Center)
    const csrftoken2 = await pm.login_object.login_PC()
  
    BaseClass.setCsrfToken(csrftoken2)
    // Step 2: Give the policy number and click on search
    const pc_cancellation_obj = new PC_HO_Cancellation()
    await pc_cancellation_obj.cancelPolicy()

    // await pm.mySummary_obj.policyNumberInputCombined()
    

    // // Step 3: Click on Actions and cancel policy and land on Start Cancellation for Policy screen
    // const $ = await pm.hoPolicySummary_obj.cancelPolicyCombined()

    // // Step 4: Provide values for the fields Source and Reason and click on Start Cancellation Button(should land in confirmation screen)
    // await pm.startCancellation_obj.sourceAndReasonFieldInputs($)
    
    // // Step 5: In confirmation screen, in bind options, click on Cancel Now and then ok(should land in Cancellation Bound screen)
    // await pm.confirmation_obj.cancelNowCombined()

    // // Step 6: In Cancellation Bound screen, click on view your policy (Should navigate to Policy Summary screen)
    // await pm.cancellationBound_obj.viewYourPolicyCombined()
})

test("Homeowners Coverage Modification", async({page, Context}) => {
// dotenv.config()
    

    BaseClass.setAPIContext(Context)
    BaseClass.setPage(page)

    const pm = new PagesManager()
    // Step1: Log into PC(Policy Center)
    const csrftoken2 = await pm.login_object.login_PC()

    BaseClass.setCsrfToken(csrftoken2)
    // Step 2: Give the policy number and click on search, gets navigated to Policy Summary screen
    const $new7 = await pm.ho_pc_mySummary_obj.policyNumberInputCombined()

    // Step 3: In Policy Summary Screen, click on Actions and then on Change Policy (Should navigate to Start Policy Change screen)
    await pm.ho_pc_policySummary_obj.changePolicyCombined($new7)

    // Step 4: In Start Policy change screen, click Next to navigate to Policy Info screen
    const $ = await pm.startPolicyChange_obj.nextToPolicyInfoScreenCombined()

    // Step 5: In Policy Info screen, click next and navigate to Dwelling screen
    const $new = await pm.ho_pc_policyInfo_obj.nextToDwellingScreenCombined($)

    // Step 6: In Dwelling Screen, click Next and navigate to Dwelling Construction Screen
    await pm.dwelling_obj.clickNextToDwellingConstructionScreenCombined($new)

    // Step 7: In Dwelling Construction Screen, click Next and navigate to Coverages screen
    const $new2 = await pm.dwellingConstruction_obj.clickNextToCoveragesScreenCombined()

    // Step 8: Extract variables in Coverages screen, update coverage A Dwelling Limit(increase by 20%), click next and navigate to Modifiers screen
    await pm.ho_pc_coverages_obj.updateDwellingCoverageAndClickNextToModifiersScreenCombined($new2)

    // Step 9: In Modifiers screen, click Next and navigate to Risk ANalysis screen
    await pm.ho_pc_modifiers_obj.clickNextToRiskAnalysisCombined()

    // Step 10: In Risk Analysis screen, click next and navigate to Policy Review screen
    await pm.cp_pc_riskAnalysis_obj.clickNextToPolicyReviewScreenCombined()

    // Step 11: In policy Review Screen, click quote and navigate to quote screen
    const $new3 = await pm.ho_pc_policyReview_obj.clickOnQuoteCombined()

    // Step 12: In quote screen, click on Cost Change Details Tab, extract the values and click on issue policy
    await pm.ho_pc_quote_obj.clickOnIssuePolicyCombined($new3)

    expect(pm.ho_pc_quote_obj.totalPremiumNumber).toBeGreaterThan(pm.ho_pc_policySummary_obj.basePremium)

    const {cookies} = await Context.storageState()
    await page.context().addCookies(cookies)
    await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)


})


// const Exceldata = ExcelReader.getData('AccountData');
// let test_num = 1

// for(let object of Exceldata) {
//     const data = DataMapper(object)

//     test(`Homeowners New Submission ${test_num}`, async({page, Context}) => {
    
//         BaseClass.setAPIContext(Context)
//         BaseClass.setPage(page)
    
        
//         BaseClass.setData(data)
    
    
//         const pm = new PagesManager()
//         // Step1: Log into PC(Policy Center)
//         const csrftoken2 = await pm.login_object.login_PC()
     
//         const {cookies} = await Context.storageState()
//         await page.context().addCookies(cookies)
//         await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)
    
//         console.log("State_value: ", data.State)
     
//         BaseClass.setCsrfToken(csrftoken2)
//         // Step 2: Account Creation
//         // const accNumber = await pm.createAccount_obj.accountCreation(data)
//         const accountCreationObject = new AccountCreation()
//         const accNumber = await accountCreationObject.createAccount() 
         
//         console.log("account_number: ", accNumber)
    
//         // Step 3: Creating a new Submission
//         const newSubmissionObject = new PC_HO_NewSubmission()
//         await newSubmissionObject.newSubmission()
    
//     })

//     test_num++
// }

const dataSource = TestDataManager.getTestData()!
let row = 1;
for (let data of dataSource) 
{
test(`Homeowners New Submission - ${row++}`, async({page, Context}) => {
    
    console.log("Javascript Object: ", data)
    
        const Data = dataMapper(data);
        BaseClass.setAPIContext(Context)
        BaseClass.setPage(page)
    
        const pm = new PagesManager()
        // Step1: Log into PC(Policy Center)
        const csrftoken2 = await pm.login_object.login_PC()
    
        const {cookies} = await Context.storageState()
        await page.context().addCookies(cookies)
        await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)
    
        //console.log("State_value: ", data.State)
    
        BaseClass.setCsrfToken(csrftoken2)
        BaseClass.setData(Data)
        // Step 2: Account Creation
        // const accNumber = await pm.createAccount_obj.accountCreation(data)
        const accountCreationObject = new AccountCreation()
        const accNumber = await accountCreationObject.createAccount() 
        
        console.log("account_number: ", accNumber)
    
        // Step 3: Creating a new Submission
        const newSubmissionObject = new PC_HO_NewSubmission()
        await newSubmissionObject.newSubmission()
    
    })
}

test("Commercial Property Coverage Enhancement", async({page, Context}) => {
    BaseClass.setAPIContext(Context)
    BaseClass.setPage(page)

    const pm = new PagesManager()
    // Step1: Log into PC(Policy Center)
    const csrftoken2 = await pm.login_object.login_PC()
  
    BaseClass.setCsrfToken(csrftoken2)
   
    // Step 2: Provide a Policy Number (Should navigate to Policy Summary screen)
    const $ = await pm.cp_mySummary_obj.policyNumberInputCombined()

    // Step 3: In Policy Summary Screen, click on Actions and then on Change Policy (Should navigate to Start Policy Change screen)
    const basePremium = await pm.cp_pc_policysummary_obj.changePolicyCombined($)
    
    // Step 4: In Start Policy Change screen, click on Next (should navigate to Policy Info. screen)
    const $new = await pm.startPolicyChange_obj.nextToPolicyInfoScreenCombined()

    // Step 5: In Policy Info. screen, click on Next (should navigate to Buildings and Locations Screen)
    await pm.cp_pc_policyInfo_obj.nextToBuildingsAndLocationsCombined($new)

    // step 6: In Buildings and Locations screen, click on building1 (should navigate to building 1 screen)
    const $new2 = await pm.cp_buildingsAndLocations_obj.clickOnBuildingCombined()

    // Step 7: In building 1 screen, click on Coverages Tab, should navigate to covearges tab
    const $new3 = await pm.building1_obj.clickOnCoveragesCombined($new2)

    // Step 8: In building 1 screen's coverages tab, add a coverage(Business Personal Property) and click ok to update(navigates to Buildings and Locations Screen)
    await pm.building_coverages_obj.addingAndUpdatingBusinessPersonalPropertyCoverage($new3)

    // Step 9: In Buildings and Locations screen, click next and navigate to Blankets screen
    await pm.cp_buildingsAndLocations_obj.clickOnNextToBlanketsCombined()

    // Step 10: In Blankets screen, click next and navigate to Modifiers screen
    const $new4 = await pm.cp_pc_blankets_obj.clickOnNextToModifiersScreenCombined()

    // Step 11: In Modifiers screen, click next and navigate to Risk Analysis screen
    await pm.cp_pc_modifiers_obj.clickNextToRiskAnalysisCombined($new4)

    // Step 12: In Risk Analysis screen, click next and navigate to Policy Review screen
    await pm.cp_pc_riskAnalysis_obj.clickNextToPolicyReviewScreenCombined()

    // Step 13: In Policy Review screen, click rate and navigate to quote screen
    const $new5 = await pm.cp_pc_policyreview_obj.clickRateToQuoteScreenCombined()

    // Step 14: Finish quote and issue policy in Quote screen and navigate to Policy Change Bound screen
    await pm.cp_pc_quote_obj.finishQuoteAndIssuePolicyCombined($new5, basePremium)

    // Step 15: Click on View your Policy in Policy Change Bound Screen and navigate to Policy Summary screen
    await pm.cp_pc_policyChnageBound_obj.clickOnViewPolicyCombined()
    
    const {cookies} = await Context.storageState()
    await page.context().addCookies(cookies)
    await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)
})


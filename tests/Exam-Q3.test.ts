import {request, expect} from '@playwright/test'
import dotenv from 'dotenv'
import * as cheerio from 'cheerio'
import Logindata from '../src/utilities/Logindata.json'
import { end } from 'cheerio/dist/commonjs/api/traversing'
import { PC } from 'src/ServiceClass/PC_Login_Page'
const endpoint = '/pc/PolicyCenter.do'
import {test} from 'src/Custom_Fixtures/Custom_apiContext'
import { createAccount } from 'src/ServiceClass/accountCreate'
import { newSubmission } from 'src/ServiceClass/newSubmission'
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
  
    //Step 2: Click on Actions and then Create new Account 
    BaseClass.setCsrfToken(csrftoken2)
    const accNumber = await pm.createAccount_obj.accountCreation()
    console.log("account_number: ", accNumber)
    // const output = await createAccount_obj.enterDetails()
    // console.log("output: ", output)

    // Step 3: Click on New Submission
     const {Industry_code,
        Organization_Type,
        UW_Company,
        producerCode,
        quoteType ,
        defBaseState,
        defEffectDate} = await pm.newSubmission_obj.newSubmissionAction()
        
    const {cookies} = await Context.storageState()
    await page.context().addCookies(cookies)
    await page.goto(`${Logindata.baseURL}/pc/PolicyCenter.do`)

    // Step 4: In Policy Info. screen Click on Next  button
        await pm.policyInfo_obj.policyInfo()
})
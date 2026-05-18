import {test, expect, request} from '@playwright/test'
import * as cheerio from 'cheerio'
import dotenv from 'dotenv'
test('Verify Logout functionality works correctly and redirects to Login page', async({page}) => {
    dotenv.config();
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

    

    // Step1: Log into the PC

    let loginresponse = await apiContext.post('/pc/PolicyCenter.do', {
        form: {
            'Login-LoginScreen-LoginDV-username': process.env.pc_username!,
            'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
            csrftoken,
            eventSource: 'Login-LoginScreen-LoginDV-submit_act'
        }
    })

    // I want my page object to directly login into PC using cookies present in apiContext after post request.
    // So, extract cookies from apiContext
    const { cookies } = await apiContext.storageState();
    await page.context().addCookies(cookies);

    // Step 3: Navigate to application
    await page.goto(`${baseURL}/pc/PolicyCenter.do`);

    // Step 4: Click on Logout
    // Common logout selectors in Guidewire PolicyCenter
     await page.getByText('Log Out').click();

     await expect(page).toHaveURL(`${baseURL}/pc/PolicyCenter.do`);   // Adjust regex as needed
    await expect(page.getByText('Login')).toBeVisible(); // or any login page indicator

    await expect(page.locator('#Login-LoginScreen-LoginDV-username')).toBeVisible();  
    
})
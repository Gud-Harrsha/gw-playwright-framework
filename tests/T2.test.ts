// tag + content = element in html
// <h1> Hello World </h1>, here <h1> is tag, Hello world is content, the whole thing is
// called HTML element, a HTML element can contain multiple contents
import {test, expect, request, chromium} from '@playwright/test' 
import * as cheerio from "cheerio"
test("Account number", async() => {
const baseURL = 'https://dev.techieassociates.com/'
const apicontext = await request.newContext({baseURL})
const response = await apicontext.get('/pc/PolicyCenter.do')
expect((response.ok())).toBeTruthy()

const responseText = await response.text()
const $responseText = cheerio.load(responseText)
const csrftoken = $responseText('#csrftoken').attr('value') ?? '';

// Step1 - Login to Policy Center

let loginResponse = apicontext.post('/pc/PolicyCenter.do', {form: {
    'Login-LoginScreen-LoginDV-username': process.env.pc_username!,
    'Login-LoginScreen-LoginDV-password': process.env.pc_password!,
    csrftoken,
    eventSource: 'Login-LoginScreen-LoginDV-submit_act'
}})
expect((await loginResponse).ok()).toBeTruthy()
})


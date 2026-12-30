import { getFormKey } from './getFormKey'
import { getEventSource } from '../src/utilities/eventSource'
import * as cheerio from 'cheerio'
import {request, test, expect} from '@playwright/test'
import dotenv from 'dotenv'
dotenv.config()
import Logindata from '../src/utilities/Logindata.json'
export const relativePath = '/pc/PolicyCenter.do'
const absolutePath = 'https://qa.techieassociates.com/pc/PolicyCenter.do'

 
test('Extraction of Id in Form', async({page})=> {
    const baseURL = 'https://qa.techieassociates.com';
 
    const context = await request.newContext({baseURL});
 
    const launchresponse = await context.get(relativePath);
    
    const {cookies} = await context.storageState()
    await page.context().addCookies(cookies)
    await page.goto(`${absolutePath}`)
 
    const launchResponseText = await launchresponse.text();
    const $launch = cheerio.load(launchResponseText);
 
   const userName = $launch('#Login-LoginScreen-LoginDV-username_Input .gw-label').text().trim();
   expect(userName).toBe('Username');
 
 
   const csrfToken = $launch('#csrfToken').attr('value');
   
   if(!csrfToken)
   {
    throw new Error('csrfToken not found');
   }
   console.log("csrfToken: ",csrfToken);
 
 
   // Find Id's
    const userName_key= getFormKey('Username', $launch);
    const password_key = getFormKey('Password', $launch);
    const Login_key = getEventSource('Log In', $launch);
    console.log("userName: ",userName_key);
    console.log("Password: ",password_key);
    console.log("Login: ",Login_key);
 
    
    // Login to PC using Username and Password (lands in My Summary Screen)
    const loginResponse = await context.post(relativePath, {
        form: {
            [userName_key]: process.env.pc_username!,
            [password_key]: process.env.pc_password!,
            csrfToken,
            eventSource: Login_key
        }
    });
    
    const loginResponseText = await loginResponse.text();
    const $loginText = cheerio.load(loginResponseText);
    const csrfToken1 = $loginText('#csrfToken').attr('value');
    
    if(!csrfToken1)
    {
        throw new Error('csrfToken1 not found');
    }
    console.log("csrfToken1: ",csrfToken1);

    // Sending http request from http request(post) session(context) to webserver hosting https://qa.techieassociates.com/pc/PolicyCenter.do

    const enterAccountInformationResponse = await context.post(relativePath, {
        form : {
            [getFormKey('My Activities', $loginText)]: 'NamedFilter/All open',
            [getFormKey('My Submissions', $loginText)]: 'NamedFilter/Open with activity for me',
            [getFormKey('My Renewals', $loginText)]: 'NamedFilter/Open with activity for me',
            [getFormKey('Other Policy Transactions', $loginText)]: 'NamedFilter/Open with activity for me',
            csrfToken: csrfToken1,
            eventSource: getEventSource('New Account', $loginText)
        }
    }) 

    const $enterAccountInformationResponseText =  cheerio.load(await enterAccountInformationResponse.text())
    const enterAccountInformation = $enterAccountInformationResponseText('#NewAccount-NewAccountScreen-ttlBar .gw-TitleBar--title').text()
    expect(enterAccountInformation).toBe("Enter Account Information")

    const searchResponse = await context.post(relativePath, {
        form : {
            [getFormKey('Company name is an exact match', $enterAccountInformationResponseText)]: true,
            [getFormKey('First name', $enterAccountInformationResponseText)]: Logindata.FirstName,
            [getFormKey('Last name', $enterAccountInformationResponseText)]: Logindata.Last_Name,
            [getFormKey('First name is an exact match', $enterAccountInformationResponseText)]: true,
            [getFormKey('Last name is an exact match', $enterAccountInformationResponseText)]: true,
            csrfToken: csrfToken1,
            eventSource: getEventSource('Search', $enterAccountInformationResponseText)
        }
    })

    const $searchResponseText = cheerio.load(await searchResponse.text())
    const createNewAccountButton = $searchResponseText("#NewAccount-NewAccountScreen-NewAccountButton [aria-label]").first().text()
    expect(createNewAccountButton).toContain("Create New Account")

    // Click on Create New Account Button and then select Person(navigates to Create Account Screen)

    const createNewAccountActionKey = getEventSource('Create New Account', $searchResponseText)
    console.log(createNewAccountActionKey)

    const personResponse = await context.post(relativePath, {
        form : {
            [getFormKey('Company name is an exact match', $enterAccountInformationResponseText)]: true,
            [getFormKey('First name', $enterAccountInformationResponseText)]: Logindata.FirstName,
            [getFormKey('Last name', $enterAccountInformationResponseText)]: Logindata.Last_Name,
            [getFormKey('First name is an exact match', $enterAccountInformationResponseText)]: true,
            [getFormKey('Last name is an exact match', $enterAccountInformationResponseText)]: true,
            csrfToken: csrfToken1,
            eventSource: getEventSource('Person', $searchResponseText)
        }
    })

    const $personResponseText = cheerio.load(await personResponse.text())
    const createAccount = $personResponseText('#CreateAccount-CreateAccountScreen-ttlBar .gw-TitleBar--title').text()
    expect(createAccount).toBe("Create account")

    // Extracting the value of Country Field in Create Account Screen
    const country = $personResponseText("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country'] option[selected]").attr('value')
    console.log("country: ", country)

    // Extracting the keys of the fields related to Address
    const countryKey = getFormKey('Country', $personResponseText)
    // CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country

    const address1Key = getFormKey('Address 1', $personResponseText)
    
    const cityKey = getFormKey('City', $personResponseText)
    
    // Creating variables to store the keys 
    const firstNameKey = getFormKey('First name', $enterAccountInformationResponseText)
    const lastNamekey = getFormKey('Last name', $enterAccountInformationResponseText)
    const refresh: string = "_refresh_"

    // Providing the values Address Line 1 and city in Create Account Screen
    const cityResponse = await context.post(relativePath, {
        form : {
            [firstNameKey]: Logindata.FirstName,
            [lastNamekey]: Logindata.Last_Name,
            [countryKey]: country!,
            [address1Key]: Logindata.address_line_1,
            [cityKey]: Logindata.city,
            csrfToken: csrfToken1,
            eventSource: refresh
        }
    })

    // Address Validation and extract the values
    const $cityResponseText = cheerio.load(await cityResponse.text())
    const state = $cityResponseText("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State'] option[selected]").text()
    expect(state).toBe("Florida")

    const county = $cityResponseText("input[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-County']").attr('value')
    expect(county).toBe("Duval")
    const stateValue = $cityResponseText("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State'] option[selected]").attr('value')
    expect(stateValue).toBe('FL')
    const zipCodeValue = $cityResponseText("input[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-PostalCode']").attr('value')?.split("-")[0]
    expect(zipCodeValue).toBe("32205")


    // In Select Producer section click on search (at Organization field) - gets navigated to Organizations screen

    // Extract the remaining keys
    const countyKey = getFormKey('County', $personResponseText)
    const stateKey = getFormKey('State', $personResponseText)
    const zipCodeKey = getFormKey('ZIP Code', $personResponseText)
    const addressTypeKey = getFormKey('Address Type', $personResponseText)
    const selectOrganizationEventSource = getEventSource('Select Organization...', $personResponseText)

    // Extract the vlaue of Address Type field
    const addressTypeValues = $personResponseText("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType'] option")
    let addressTypeValue
    for(let i of addressTypeValues){
        if($personResponseText(i).text() == Logindata.AddressType)
            addressTypeValue = $personResponseText(i).attr('value')
    }
 
    const organizations = await context.post(relativePath, {
        form : {
            [firstNameKey]: Logindata.FirstName,
            [lastNamekey]: Logindata.Last_Name,
            [countryKey]: country!,
            [address1Key]: Logindata.address_line_1,
            [cityKey]: Logindata.city,
            [countyKey]: county!,
            [stateKey]: stateValue!,
            [zipCodeKey]: zipCodeValue!,
            [addressTypeKey]: addressTypeValue!,
            csrfToken: csrfToken1,
            eventSource: selectOrganizationEventSource
        }
    })

    const $organizationsText = cheerio.load(await organizations.text())
    const organizationsTitle = $organizationsText('#OrganizationSearchPopup-OrganizationSearchPopupScreen-ttlBar .gw-TitleBar--title').text()
    expect(organizationsTitle).toBe("Organizations")

    // In Organizations Screen, provide the value "Enigma" to the Organization Name field and click on Search Button
    // Extract the keys from the generated payload
    const organizationNameKey = getFormKey('Organization Name', $organizationsText)
    const organizationNameSearch = getEventSource('Search', $organizationsText)
    
    const organizationnameSearchResponse = await context.post(relativePath, {
        form :{
            [organizationNameKey]: Logindata.Org_name,
            csrfToken: csrfToken1,
            eventSource: organizationNameSearch
        }
    })

    // Select Button Validation
    const $organizationNameSearchText = cheerio.load(await organizationnameSearchResponse.text())
    const selectField = $organizationNameSearchText('#OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchResultsLV-0-_Select .gw-label').text()
    expect(selectField).toBe("Select")

    // Click Select Button (gets navigated back to Create Account Screen where Organization field holds the value "Enigma Fire and Casualty" and Producer Code field appears)
    // Extract the required keys from payload
    const selectOrganization = getEventSource('Select', $organizationNameSearchText)

    const organizationSelectResponse = await context.post(relativePath, {
        form : {
            [organizationNameKey]: Logindata.Org_name,
            csrfToken: csrfToken1,
            eventSource: selectOrganization
        }
    })

    // Organization Field Validation
    const $organizationSelectResponseText = cheerio.load(await organizationSelectResponse.text())
    const organizationField = $organizationSelectResponseText("input[name='CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer']").attr('value')
    expect(organizationField).toBe("Enigma Fire & Casualty")

    // Provide the value to the field Producer Code and click on Update Button

    // Extract the value of ProducerCode
    const producerCodeElements = $organizationSelectResponseText("select[name='CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-ProducerCode'] option")
    let producerCodeValue
    for(let i of producerCodeElements){
        if($organizationSelectResponseText(i).text() == Logindata.ProducerCode)
            producerCodeValue = $organizationSelectResponseText(i).attr('value')
    }

    // Extract the required keys from the payload
    const producerCodeKey = getFormKey('Producer Code', $organizationSelectResponseText)
    const updateAction = getEventSource('Update', $organizationSelectResponseText)

    const updateResponse = await context.post(relativePath, {
        form : {
            [firstNameKey]: Logindata.FirstName,
            [lastNamekey]: Logindata.Last_Name,
            [countryKey]: country!,
            [address1Key]: Logindata.address_line_1,
            [cityKey]: Logindata.city,
            [countyKey]: county!,
            [stateKey]: stateValue!,
            [zipCodeKey]: zipCodeValue!,
            [addressTypeKey]: addressTypeValue!,
            [organizationNameKey]: Logindata.Org_name,
            [producerCodeKey]: producerCodeValue!,
            csrfToken: csrfToken1,
            eventSource: updateAction
        }
    })

    // Account Summary Screen Validation
    const $updateText = cheerio.load(await updateResponse.text())
    const accountSummaryTitle = $updateText('#AccountFile_Summary-ttlBar .gw-TitleBar--title').text()
    expect(accountSummaryTitle).toContain("Account Summary")
})

 
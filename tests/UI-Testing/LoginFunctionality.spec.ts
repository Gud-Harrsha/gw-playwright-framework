import test, { expect } from "playwright/test";
import LoginData from 'src/utilities/Logindata.json'
const appURL = 'https://dev.techieassociates.com/pc/PolicyCenter.do'

test("Login Functionality and Account Creation verification", async({page}) => {

    // Navigating to PC URL
    await page.goto(appURL)
    const a = await page.title()
    expect(a).toBe("[DEV mode - 10.2.4.2029] Guidewire PolicyCenter")

    // Logging into PC
    await page.locator("input[name='Login-LoginScreen-LoginDV-username']").fill('su')
    await page.locator("input[name='Login-LoginScreen-LoginDV-password']").fill('gw')
    await page.getByRole("button", {name: "Log In"}).click()

    // Account Creation
    await page.locator('div[id="TabBar-AccountTab"] div[class="gw-icon gw-icon--expand"]').click()
    await page.getByRole('menuitem', {name: 'New Account'}).click()
    expect(await page.locator('div[id="NewAccount-NewAccountScreen-ttlBar"] div[class="gw-TitleBar--title"]').textContent()).toBe('Enter Account Information')

    await page.locator('input[name="NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName"]').fill('Ramesh')
    await page.locator('input[name="NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-LastName"]').fill('Babu')

    await page.getByRole('button', {name: 'Search'}).click()
    const createNewAccountLocator =  page.getByRole('button', {name: 'Create New Account'})
    await expect(createNewAccountLocator).toBeEnabled()

    await createNewAccountLocator.click()
    await page.getByRole('menuitem', {name: 'Person'}).click()
    expect(await page.locator('div[id="CreateAccount-CreateAccountScreen-ttlBar"] div[class="gw-TitleBar--title"]').textContent()).toBe('Create account')
    
    await page.locator('input[name="CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1"]').fill(LoginData.Address_Line1)
    await page.locator('input[name="CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City"]').fill(LoginData.city)
    await page.locator('input[name="CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-County"]').click()

    await expect(page.locator('input[name="CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-County"]')).toHaveValue('Duval')

    await page.locator('select[name="CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType"]').selectOption({value: 'billing'})
    await page.locator('div[id="CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer-SelectOrganization"] span[aria-label="gw-search-icon"]').click()
    expect(await page.locator('div[id="OrganizationSearchPopup-OrganizationSearchPopupScreen-ttlBar"] div[class="gw-TitleBar--title"]').textContent()).toBe("Organizations")

    await page.locator('input[name="OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name"]').fill('Enig')
    await page.getByRole('button', {name: 'Search'}).click()
    await expect(page.getByRole("button", {name: 'Select'})).toBeEnabled()

    await page.getByRole("button", {name: 'Select'}).click()
    await page.locator('select[name="CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-ProducerCode"]').selectOption({value: 'ProducerCode:4'})

    await page.getByRole('button', {name: 'Update'}).click()
    expect(await page.locator('div[id="AccountFile_Summary-ttlBar"] div[class="gw-TitleBar--title"]').textContent()).toContain('Account Summary')
})

test("RahulShetty Login", async({page}) => {

    await page.goto("https://rahulshettyacademy.com/client/#/auth/register")
    expect(await page.title()).toBe("Let's Shop")

    await page.locator("input[id='firstName']").fill("Rahuls")
    await page.locator("input[id='lastName']").fill("Shettys")
    await page.locator("input[id='userEmail']").fill("harrshaguduru@gmail.com")
    await page.locator("input[id='userMobile']").fill("7659020778")
    await page.locator("[formcontrolname='occupation']").selectOption({label: 'Engineer'})
    await page.locator('[formcontrolname="gender"][value="Male"]').check()
    await page.locator('[id="userPassword"]').fill("S@ntoor!@345")
    await page.locator('[id="confirmPassword"]').fill("S@ntoor!@345")
    await page.locator('[type="checkbox"][formcontrolname="required"]').check()
    await page.getByRole("button", {name: "Register"}).click()
    const title = await page.locator('[class="headcolor"]').textContent()
    expect(title).toBe("Account Created Successfully")


})


// Writing a testcase using XPath instead of CSS Selector to log into PC

test("Login Functionality Verification", async({page}) => {

    // Accessing the loginpage of PC
    await page.goto(appURL)

    const html = await page.content()
    console.log(html)

    // Providing credentials to login

    // Creating usernameLabel locator object using XPath
    //const usernameLabel = page.locator('//div[@id="Login-LoginScreen-LoginDV-username_Input"]//div[@class="gw-label"]')
    
    // Creating usernameLabel locator object 
    const usernameLabel = page.getByText('Username', {exact: true}) // Using user-facing locator
    //page.locator('div.gw-label', {hasText: 'Username'}) // Using CSS selector 
    await expect(usernameLabel).toBeVisible()

    // Checking whether the Username textbox is visible using Xpath starts-with() method
    const usernameInput = page.locator('//input[@type="text" and starts-with(@name, "Login-LoginScreen")]')
    await expect(usernameInput).toBeVisible()
    //await page.locator('//input[@name="Login-LoginScreen-LoginDV-username"]').fill('su')

    // creating usernameInput2 locator that doesn't contain the attribute type = password using not function 
    const usernameInput2 =  page.locator('//input[contains(@name, "Login-LoginScreen") and not(@type="password")]')
    await expect(usernameInput2).toBeVisible()
    console.log("The name attribute value of usernameInput2 loactor: ", await usernameInput2.getAttribute('name'))
    await usernameInput.fill('su')

    const usernameInput3 = page.locator('(//div[@id="Login-LoginScreen-LoginDV"]//input)[1]')
    console.log("usernameInput3's type: ", await usernameInput3.getAttribute('type'))

    // Identifying Password Label
     const passwordLabel = page.locator('//div[@class="gw-label" and contains(normalize-space(.),  "Password")]') // using Xpath
   // const passwordLabel = page.getByText('Password', {exact: true}) // using user-facing locator
    await expect(passwordLabel).toBeVisible()

    // Identifying password textbox
    const passwordInput = page.locator('//input[(contains(@name, "password") or starts-with(@name, "Login-LoginScreen")) and @type="password"]') // Using contains, starts-with, or, and
    //await page.locator('//input[@name="Login-LoginScreen-LoginDV-password"]').fill('gw')
    const passwordInput2 = page.locator('(//input)[3]') // using XPath indexing, but don't use this in this case, because 
    // DOM order of <input> elements is not always the same as the visual order.
    const passwordInput3 = page.locator('(//div[@id="Login-LoginScreen-LoginDV"]//input)[position()=2]')
    console.log("passwordInput3's type attribute value: ", await passwordInput3.getAttribute('type'))
    await expect(passwordInput3).toBeVisible()
    await expect(passwordInput2).toBeVisible()
    await expect(passwordInput).toBeVisible()
    await passwordInput.fill('gw')

    // Identifying the parent of password textbox
    const parent = page.locator('(//input[@name="Login-LoginScreen-LoginDV-password"])/ancestor::div[contains(@id, "password_Input")]')
    console.log("ParentID: ", await parent.getAttribute('id'))

    // Identifying the direct child of a child
    const child = page.locator('(//div[@id="Login-LoginScreen-LoginDV-username_Input"])/child::div[@class="gw-label"]')
    console.log("Child's Innertext: ", await child.innerText())

    // Finding a following sibling
    const downSibling = page.locator('(//div[@id="Login-LoginScreen-LoginDV-password_Input"])/following-sibling::div[contains(@id, submit_Input)]')
    console.log("FollowingSibling's ID: ", await downSibling.getAttribute('id'))

    // Finding a preceding sibling
    const upSibling = page.locator('(//div[@id="Login-LoginScreen-LoginDV-password_Input"])/preceding-sibling::div[contains(@id, username_Input)]')
    console.log("PrecedingSibling's ID: ", await upSibling.getAttribute('id'))

    // identify login button and check if it is enabled
    const loginButton = page.getByRole('button', {name: 'Log In'}) // Using user-facing locator
    //const loginButton = page.locator('//div[text()="Log In"]') // Using X-Path text() method
    const loginButton2 = page.locator('(//div[@role="button"])[1]')    
    await expect(loginButton2).toBeVisible()
    await expect(loginButton).toBeEnabled()

    // Click on Login button
    await page.locator('//div[@id="Login-LoginScreen-LoginDV-submit"]//div[@role="button"]').click() // This is good
    //await page.getByRole("button", {name: "Log In"}).click() // This is actually preferred because getByRole is a user-facing locator

    //Screen Title validation
    const title = await page.locator('//div[@id="Underwriter_MySummary-ttlBar"]//div[@class="gw-TitleBar--title"]').textContent()
    expect(title).toBe('My Summary')

                                            // New Account Creation using CSS

    // In My Summary Screen, click Account Tab dropdown menu and select New Account
    await page.locator('//div[@id="TabBar-AccountTab"]//div[@class="gw-icon gw-icon--expand"]').click()
    await page.getByRole('menuitem', {name: 'New Account'}).click()
    const screenTitle = await page.locator('//div[@id="NewAccount-NewAccountScreen-ttlBar"]//div[@class="gw-TitleBar--title"]').textContent()
    
    console.log(screenTitle)
    expect(screenTitle).toContain('Enter Account Information')

    // Providing first and last names
    await page.locator('//input[@name="NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName"]').fill('Mahesh')
    await page.locator('//input[@name="NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-LastName"]').fill('Rathod')
    await page.locator('//div[@id="NewAccount-NewAccountScreen-NewAccountSearchDV-SearchAndResetInputSet-SearchLinksInputSet-Search"]').click()
    
    await page.getByLabel('Create New Account').click()
    await page.getByLabel('Person', {exact: true}).click()
    // const accountTitle = await page.locator('//div[@id="CreateAccount-CreateAccountScreen-ttlBar"]//div[@class="gw-TitleBar--title"]').textContent()
    // console.log(accountTitle)
    const accountTitle = await page.getByRole('heading', {name: 'Create account'}).textContent()
    expect(accountTitle).toBe('Create account')

    await page.locator('//input[@name="CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1"]').fill(LoginData.Address_Line1)
    await page.locator('//input[@name="CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City"]').fill(LoginData.city)
    await page.locator('//input[@name="CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-County"]').click()
    
    await expect(page.locator('//select[@name="CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-State"]')).toHaveValue('FL')
    await page.locator('//select[@name="CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType"]').selectOption({ value: 'billing' })

    await page.getByLabel('Select Organization...').click()
    const organizationsTitle = await page.getByRole('heading', {name: 'Organizations'}).textContent()
    expect(organizationsTitle).toBe('Organizations')

    await page.locator('//input[@name="OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name"]').fill('Enig')
    await page.getByRole('button', {name: 'Search'}).click()

    await page.getByRole('button', {name: 'Select'}).click()
    await page.locator('//select[@name="CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-ProducerCode"]').selectOption({value:"ProducerCode:4"})

    await page.getByRole('button', {name: 'Update'}).click()

    // You are asking Playwright to click the Update button.

    // What Playwright does internally:

    // 1. Playwright runs a retry loop until the action timeout(property of use object) set by me.
    // 2. Playwright resolves the locator and locates the Update button.(this already requires the element to be attached to the DOM)
    
        // Performing Actionability checks
    // 3. It checks whether the button is visible.
    // 4. It checks whether the button is stable.
    // 5. It checks whether the button is enabled.
    // 6. It checks whether the button is receiving pointer events (i.e., whether another element, such as an overlay, is 
    // blocking the click).
    // Receiving pointer events means that the target element can receive the intended pointer interaction 
    // without another element intercepting it. Playwright checks whether the target element is the 
    // actual element that would receive pointer events at the intended click position.
    // 7. If any of the actionability checks fail — including the element becoming detached mid-check — the whole action is  
    // retried from the beginning and starts the entire action over from step 1 (resolve the locator again and re-run all the checks). 
    // So attachment is continuously verified during the actionability checks.
    // 8. Playwright scrolls the Update button into viewport if necessary.
    // 9. If all checks pass, Playwright performs the click by injecting real mouse input events to the browser.
    // 10. The browser is responsible for: 
    // a. Turning that input into official DOM events (mousedown → mouseup → click)
    // b. Delivering those events to the correct element(relevant DOM element which contains multiple event listeners) in the page
    // 11. Once the events are delivered, and if a JavaScript event listener is registered for that event, 
    // the page’s own JavaScript (the multiple event listeners for events mousedown, mouseup and click) runs, then the browser 
    // invokes or calls their associated event handlers (callback function) and corresponding Event Object as an argument.

    // NOTE: It is not mandatory to have an event listener registered for every DOM event generated by the browser.
    // 12. The event handler executes the JavaScript functionality defined by the developer for the Update button's click event.


    // Another topic related to eventListener
    // await page.getByRole('button', {name: 'Update'}).click() - After this line of code gets executed
    
    //What browser does internally

    // 1. When the browser generates and dispatches DOM events such as mousedown, mouseup and click, it also creates
    // an Event Object representing each event such as MouseEvent object, MouseEvent object and PointerEvent object respectively.
    // 2. If an event listener has been registered for that event, the browser passes the corresponding Event Object 
    // to it's callback function (event handler).

    // Remember these three possibilities:
    // 1. Element remains attached to DOM + all actionability checks pass: Playwright clicks it.
    // 2. Element remains attached to DOM + an actionability check fails: Playwright waits and retries.
    // 3. Element becomes detached from DOM: Playwright retries the action by resolving the locator again.

    // Q) Why the html element becomes detached from DOM?
    // A) When the webpage gets dynamically updated two things can happen 
    // 1. An existing HTML element might get modified.
    // 2. An existing HTML element might be completely removed and replaced with a new HTML element.
    // If the existing HTML element is only modified (for example, its text or attributes change) but it remains attached to the
    //  DOM, Playwright does not necessarily need to resolve the locator again
    // When the original HTML element gets removed and replaced, Playwright detects that the element it was previously
    //  working with is detached from the DOM and the action (resolving locator and actionability checks) needs to be retried.

    // Q) When can a page get dynamically updated?
    // When JavaScript updates the DOM.
    // When an AJAX/API response updates page content.
    // When a user selects an option from a dropdown.
    // When a form is submitted and the application refreshes a particular section.
    // When a background operation updates the UI.


    // Important topic
    // Each event listener receives the Event Object corresponding to the event it is registered to listen for.
    // Event listener	Event Object received
    // mousedown listener	mousedown Event Object
    // mouseup listener	mouseup Event Object
    // click listener	click Event Object
})

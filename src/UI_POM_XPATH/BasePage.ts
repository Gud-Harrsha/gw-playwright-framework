// UI-Testing (using Page Object Model)

// If an interviewer asks why you didn't implement teardown in your custom fixture, you can answer:

//"Playwright automatically manages the lifecycle of built-in fixtures such as page and browser context. Since my custom fixture 
// only performs login and passes the authenticated page to the test, I don't need additional teardown logic unless I have 
// application-specific cleanup requirements, such as logging out."

//One important distinction: Even though you don't write teardown logic, your fixture still has a teardown phase. It simply
//  has no additional cleanup instructions, and Playwright handles the built-in fixture cleanup automatically.

import { Page, Locator } from '@playwright/test'

export class BasePage {

    readonly page: Page

    constructor(page: Page) {
        this.page = page;
    }
    
    async waitForPageLoad(){
        await this.page.waitForLoadState('networkidle')
    // waitForLoadState(): Playwright method that waits for the loading state of a particular page.
    }

    async click(locator: Locator) {
        await locator.waitFor({state: 'visible'})
        await locator.click()
    }

    async fill(locator: Locator, value: string) {
        await locator.waitFor({state: 'visible'})
        await locator.fill(value)
    }
}

// "Why did you create a BasePage in your POM framework?"

// "I created a BasePage to maintain common functionalities that are reused across multiple page classes. 
// It helps avoid code duplication and makes maintenance easier because changes to common functionality can be handled in
//  one place. However, I only put genuinely reusable methods there rather than wrapping every Playwright method."
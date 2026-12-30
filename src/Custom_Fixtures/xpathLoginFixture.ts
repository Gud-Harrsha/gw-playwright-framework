import {Page, test as base, expect} from '@playwright/test'
const url = "http://192.168.1.75:8180/pc/PolicyCenter.do"
const endpoint = "/pc/PolicyCenter.do"

type myLoginFixture = {
    loginPage: Page
}

export const test = base.extend<myLoginFixture>({
    loginPage: async({page}, use) => {

        await page.goto(url)

        const usernameLabel = page.getByText('Username', {exact: true})
        await expect(usernameLabel).toBeVisible()

        const usernameInput = page.locator('//input[@name="Login-LoginScreen-LoginDV-username"]')
        await usernameInput.fill('su')

        const passwordLabel = page.getByText('Password', {exact: true})
        await expect(passwordLabel).toBeVisible()

        const passwordInput = page.locator('//input[@name="Login-LoginScreen-LoginDV-password"]')
        await passwordInput.fill('gw')

        const loginButton = page.getByRole('button', {name: 'Log In'})
        await loginButton.click()

        await use(page)
        
    }
})

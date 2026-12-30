import { Page, Locator, expect } from '@playwright/test'
import { BasePage } from './BasePage'

export class CreateAccountPage extends BasePage {

    private firstNameLocator: Locator
    private countryLocator: Locator
    private addressLocator: Locator
    private cityLocator: Locator
    private countyLocator: Locator
    private addressTypeLocator: Locator
    private searchIconLocator: Locator
    private updateLocator: Locator


    constructor(page: Page) {
        super(page)

        this.firstNameLocator = page.locator('//input[@name="CreateAccount-CreateAccountScreen-CreateAccountDV-CreateAccountContactInputSet-GlobalPersonNameInputSet-FirstName"]')
        this.countryLocator = page.locator('//select[@name="CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-Country"]//option[@selected]')
        this.addressLocator = page.locator('//input[@name="CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-AddressLine1"]')
        this.cityLocator = page.locator('//input[@name="CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-City"]')
        this.countyLocator = page.locator('//input[@name="CreateAccount-CreateAccountScreen-CreateAccountDV-AddressInputSet-globalAddressContainer-GlobalAddressInputSet-County"]')
        this.addressTypeLocator = page.locator('//select[@name="CreateAccount-CreateAccountScreen-CreateAccountDV-AddressType"]')
        this.searchIconLocator = page.locator('//div[@aria-label="Select Organization..."]')
        this.updateLocator = page.getByRole("button", {name: "Update"})
    }

    async accountInformation() {
        
        // Validating the first name and default value of Country in create account screen

        expect(await this.firstNameLocator.getAttribute("value")).toBe('Ghost')
        await expect(this.countryLocator).toHaveText("United States")

        // Providing Account Details
        await this.fill(this.addressLocator, "12627 San Jose Blvd, STE 804")
        await this.fill(this.cityLocator, "Jacksonville")
        await this.click(this.countyLocator)
        await this.addressTypeLocator.selectOption({label: "Billing"})
        await this.click(this.searchIconLocator)
       
    }

    async update() {
        await this.click(this.updateLocator)
    }
}

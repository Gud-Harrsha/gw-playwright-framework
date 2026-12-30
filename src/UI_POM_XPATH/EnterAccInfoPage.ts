import { BasePage } from "./BasePage";
import { Page, Locator, expect } from '@playwright/test'

export class EnterAccInfoPage extends BasePage{

    private firstNameLocator: Locator
    private lastNameLocator: Locator
    private searchLocator: Locator
    private createNewAccLocator: Locator
    private personLocator: Locator
    
    constructor(page: Page) {
        super(page)

        this.firstNameLocator = page.locator('//input[@name="NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-FirstName" and @type="text"]')
        this.lastNameLocator = page.locator('//input[@name="NewAccount-NewAccountScreen-NewAccountSearchDV-GlobalPersonNameInputSet-LastName" and @type="text"]')
        this.searchLocator = page.getByRole("button", {name: "Search"})
        this.createNewAccLocator = page.getByRole("button", {name: "Create New Account"})
        this.personLocator = page.getByRole("menuitem", {name: "Person"})
    }

    async enterInfo() {

        await this.fill(this.firstNameLocator, "Ghost")
        await this.fill(this.lastNameLocator, "Rider")
        await this.click(this.searchLocator)
        await this.click(this.createNewAccLocator)
        await this.click(this.personLocator)
    }
}
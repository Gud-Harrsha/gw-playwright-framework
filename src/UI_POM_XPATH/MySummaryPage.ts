import { expect, Locator, Page } from '@playwright/test'
import { BasePage } from './BasePage'

export class MySummaryPage extends BasePage{

    private pageTitle: Locator
    private actionsButton: Locator
    private newAccountMenuItem: Locator

    constructor(page: Page) {
        super(page)

        this.pageTitle = page.locator('//div[@id="Underwriter_MySummary-ttlBar"]//div[@class="gw-TitleBar--title"]')
        this.actionsButton = page.getByRole('button', {name: 'Actions'})
        this.newAccountMenuItem = page.getByRole('menuitem', {name: 'New Account'})
    }


    async verifyMySummaryPage() {
        await expect(this.pageTitle).toHaveText('My Summary')
    }

    async newAccount() {
        await this.actionsButton.click()
        await this.newAccountMenuItem.click()
    }
    
}
import { BasePage } from "./BasePage";
import { expect, Locator, Page } from '@playwright/test'

export class OrganizationsPage extends BasePage {

    private titleLocator: Locator
    private organizationnameLocator: Locator
    private searchLocator: Locator
    private resultsLocator: Locator
    private selectLocator: Locator
    private producerCodeLocator: Locator
    
    constructor(page: Page) {
        super(page)

        this.titleLocator = page.locator('//div[@id="OrganizationSearchPopup-OrganizationSearchPopupScreen-ttlBar"]//div[@class="gw-TitleBar--title"]')
        this.organizationnameLocator = page.locator('//input[@name="OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name"]')
        this.searchLocator = page.getByRole('button', {name: "Search"})
        this.resultsLocator = page.locator('//div[@id="OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchResultsLV--label"]')
        this.selectLocator = page.getByRole("button", {name: "Select"})
        this.producerCodeLocator = page.locator('//select[@name="CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-ProducerCode"]')
        
    }

    async organizations() {

        await expect(this.titleLocator).toHaveText("Organizations")
        await this.fill(this.organizationnameLocator, "Enig")
        await this.click(this.searchLocator)
        await expect(this.resultsLocator).toHaveText("Search Results")
        await this.click(this.selectLocator)
        await this.producerCodeLocator.selectOption("ProducerCode:4")
    }
}
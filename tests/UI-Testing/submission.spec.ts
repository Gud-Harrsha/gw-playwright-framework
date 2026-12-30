import { test } from 'src/Custom_Fixtures/xpathLoginFixture'
import { MySummaryPage } from 'src/UI_POM_XPATH/MySummaryPage'
import { EnterAccInfoPage } from 'src/UI_POM_XPATH/EnterAccInfoPage'
import { CreateAccountPage } from 'src/UI_POM_XPATH/CreateAccountPage'
import { OrganizationsPage } from 'src/UI_POM_XPATH/OrganizationsPage'

test("New Submission Verification", async({loginPage}) => {

    const mySummary = new MySummaryPage(loginPage)
    await mySummary.verifyMySummaryPage()
    await mySummary.newAccount()

    // In Enter Account Info Screen
    const enterAccInfoObj = new EnterAccInfoPage(loginPage)
    await enterAccInfoObj.enterInfo()

    // In Create Account Screen
    const createAccountObj = new CreateAccountPage(loginPage)
    await createAccountObj.accountInformation()

    // In Organizations Screen
    const organizationsObj = new OrganizationsPage(loginPage)
    await organizationsObj.organizations()

    // In Create Account Screen, call the update method
    await createAccountObj.update()
    

})
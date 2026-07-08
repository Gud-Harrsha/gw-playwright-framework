import { BaseClass } from "src/utilities/baseClass";
import { APIResponse, expect } from '@playwright/test';
import Logindata from 'src/utilities/Logindata.json'
import * as cheerio from 'cheerio'

export class AccountCreationOrganizations extends BaseClass {

    // ACTION 8: Type Enig in the field Organization Name and click on Search Button
    private async organizationSearchAction(): Promise<APIResponse> {
        const orgSearchResponse = await this.apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name' : this.data.Organization,
                csrfToken : this.csrftoken2,
                eventSource: 'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-SearchAndResetInputSet-SearchLinksInputSet-Search_act'
            }
        })
        return orgSearchResponse
    }

    //Action 8 Validation: Enigma Fire & Casualty should appear
    private async organizationSearchValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $orgsearchText = cheerio.load(await response.text());
        const extractorganizationName = $orgsearchText('#OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchResultsLV-0-Name .gw-value-readonly-wrapper').text().trim();
        expect(extractorganizationName).toBe(this.data.Organization);
        return $orgsearchText
    }

    //COMBINED 8
    async organizationSearchCombined() {
        await this.organizationSearchValidation(await this.organizationSearchAction())
    }    

    // ACTION 9: Click on Select button (to select Enigma Fire and Casualty)
    private async clickOnSelectButtonAction(): Promise<APIResponse> {
        const selectResponse = await this.apiContext.post('/pc/PolicyCenter.do', {
            form : {
                'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchDV-GlobalContactNameInputSet-Name': this.data.Organization,
                csrfToken: this.csrftoken2,
                eventSource: 'OrganizationSearchPopup-OrganizationSearchPopupScreen-OrganizationSearchResultsLV-0-_Select_act'
            }
        })
        return selectResponse
    }

    //Action 9 Validation(Lands back in Create Account Screen with Organization field getting updated)
    private async clickOnSelectButtonValidation(response: APIResponse): Promise<cheerio.CheerioAPI> {
        const $selecttext = cheerio.load(await response.text());
        const extractOrganizationFieldValue = $selecttext('input[name="CreateAccount-CreateAccountScreen-CreateAccountDV-ProducerSelectionInputSet-Producer"]').attr('value');
        expect(extractOrganizationFieldValue).toBe(this.data.Organization);
        return $selecttext
    }

    // COMBINED 9
    async clickOnSelectButtonCombined(): Promise<cheerio.CheerioAPI> {
        return await this.clickOnSelectButtonValidation(await this.clickOnSelectButtonAction())
    }
}
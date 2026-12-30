import { APIRequestContext } from '@playwright/test'
import { AccountCreationUsingKeys } from "./AccountCreationUsingKeys";
import * as cheerio from 'cheerio'
import { AccountSummary } from '../PageClasses/HONewSubmission/AccountSummary';
import { createAccountObjects } from '../PageClasses/AccountCreation/ACCreateAccount';
import { NewSubmissions } from '../PageClasses/HONewSubmission/NewSubmissions';
import { Qualification } from '../PageClasses/HONewSubmission/Qualification';

export class HONewSubmissionUsingKeys{

    //private accountCreationUsingKeysObject!: AccountCreationUsingKeys
    private accountSummaryObject!: AccountSummary
    private newSubmissionsObject!: NewSubmissions
    private qualificationObject!: Qualification

    constructor(){
        //this.accountCreationUsingKeysObject = new AccountCreationUsingKeys()
        this.accountSummaryObject = new AccountSummary()
        this.newSubmissionsObject = new NewSubmissions()
        this.qualificationObject = new Qualification()
    }

    async Submission($: cheerio.CheerioAPI, obj: createAccountObjects, context: APIRequestContext, token: string){
        const $newSubmissionResponseText = await this.accountSummaryObject.newSubmissionCombined($, context, token)
        const $hoSelectResponseText = await this.newSubmissionsObject.homeOwnersLineOfBusinessCombined($newSubmissionResponseText, obj, token, context)
        const $policyTypeResponseText = await this.qualificationObject.policyTypeCombined($hoSelectResponseText, context, token) // cheerio of this response isn't needed
        await this.qualificationObject.coverageFormCombined($policyTypeResponseText, context, token) // cheerio of this response isn't needed
        const $responseText = await this.qualificationObject.dwellingOccupierCombined(context, token)
        await this.qualificationObject.dwellingOccupancySelected($responseText, context, token)
    }
}
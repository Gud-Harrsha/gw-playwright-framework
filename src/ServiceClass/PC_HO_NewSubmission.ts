import { LOBSelection } from "./LOBSelection";
import { Qualification } from "src/pages/pages_Q1/Qualification";
import { SubmissionPolicyInfo } from "src/pages/pages_Q1/SubmissionPolicyInfo";
import { SubmissionDwelling } from "src/pages/pages_Q1/SubmissionDwelling";
import { SubmissionDwellingConstruction } from "src/pages/pages_Q1/SubmissionDwellingConstruction";
import { SubmissionCoverages } from "src/pages/pages_Q1/SubmissionCoverages";
import { SubmissionModifiers } from "src/pages/pages_Q1/SubmissionModifiers";
import { SubmissionRiskAnalysis } from "src/pages/pages_Q1/SubmissionRiskAnalysis";
import { SubmissionPolicyReview } from "src/pages/pages_Q1/SubmissionPolicyReview";
import { SubmissionQuote } from "src/pages/pages_Q1/SubmissionQuote";

export class PC_HO_NewSubmission {
    private readonly lobSelection_obj: LOBSelection
    private readonly qualification_obj: Qualification
    private readonly submissionPolicyInfo_obj: SubmissionPolicyInfo
    private readonly submissionDwelling_obj: SubmissionDwelling
    private readonly submissionDwellingConstruction_obj: SubmissionDwellingConstruction
    private readonly submissionCoverages_obj: SubmissionCoverages
    private readonly submissionModifiers_obj: SubmissionModifiers
    private readonly submissionRiskAnalysis_obj: SubmissionRiskAnalysis
    private readonly submissionPolicyReview_obj: SubmissionPolicyReview
    private readonly submissionQuote_obj: SubmissionQuote

    constructor() {
        this.lobSelection_obj = new LOBSelection()
        this.qualification_obj = new Qualification()
        this.submissionPolicyInfo_obj = new SubmissionPolicyInfo()
        this.submissionDwelling_obj = new SubmissionDwelling()
        this.submissionDwellingConstruction_obj = new SubmissionDwellingConstruction()
        this.submissionCoverages_obj = new SubmissionCoverages()
        this.submissionModifiers_obj = new SubmissionModifiers()
        this.submissionRiskAnalysis_obj = new SubmissionRiskAnalysis()
        this.submissionPolicyReview_obj = new SubmissionPolicyReview()
        this.submissionQuote_obj = new SubmissionQuote()
    }

    async newSubmission() {

        // In Account Summary screen, Click on Actions, and then on New Submission (naviagates to New Submission screen)
        // In New Submissions screen, select HomeOwners LOB, (should navigate to Homeowners Qualification screen)
        const $ = await this.lobSelection_obj.newSubmissionAction()

        // Providing a value to the field Policy Type in Qualification screen
        const $policyTypeResponseText = await this.qualification_obj.policyTypeFieldInputCombined($)

        // Providing a value to the field Coverage Form in Qualification screen
        await this.qualification_obj.coverageFormFieldInputCombined($policyTypeResponseText)

        // Select the value 'Myself' to the Pre-qualification question who occupies this dwelling
        await this.qualification_obj.preQualificationQuestionInputCombined()

        // Select the value "Yes" for the pre-qualification question (Do you occupy this dwelling full time?)
        await this.qualification_obj.dwellingOccupancyInputCombined()

        //Click on Next button Action (navigates to Policy Info screen)
        const $policyInfoText = await this.qualification_obj.clickOnNextButtonCombined()

        //  In Policy Info screen, click Next (navigates to Dwelling screen)
        const $dwellingText = await this.submissionPolicyInfo_obj.clickOnNextToDwellingScreenCombined($policyInfoText)

        // In dwelling screen, click Next to Dwelling Construction Screen
        await this.submissionDwelling_obj.clickOnNextToDwellingConstructionCombined($dwellingText)

        // In Dwelling Construction screen, click Next to Coverages screen
        const $coveragesText = await this.submissionDwellingConstruction_obj.clickOnNexttoCoveragesScreenCombined()

        // In Coverages screen, provide the value "Replacement Cost" to the field Cov-C Valuation Method
        await this.submissionCoverages_obj.valuationMethodFieldInputCombined($coveragesText)

        // Provide value "No" to Loss of Rental Income and "14Days" to Prohibited Use - Civil Authority
        await this.submissionCoverages_obj.civilAuthorityFieldInputCombined()

        // Click Next to Modifiers screen
        await this.submissionCoverages_obj.clickOnNextToModifiersScreenCombined()

        // Action: In Modifiers screen, click Next to Risk Analysis Screen
        await this.submissionModifiers_obj.clickOnNextToRiskAnalysisScreenCombined()

        // In Risk Analysis Screen,  Click Next to Policy Review Screen
        await this.submissionRiskAnalysis_obj.clickNextToPolicyReviewScreenCombined()

        // In Policy Review Screen, click on Quote button and navigate to Quote screen
        await this.submissionPolicyReview_obj.clickOnQuoteCombined()

        // Action: In Quote screen, click bind options, issue policy and ok
        await this.submissionQuote_obj.issuePolicyCombined()  
    }
}
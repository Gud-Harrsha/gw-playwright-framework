import { BaseClass } from "src/utilities/baseClass";
import { MySummary } from "src/pages/pages_Q5/MySummary";
import { HO_PolicySummary } from "src/pages/pages_Q5/HO_PolicySummary";
import { StartCancellation } from "src/pages/pages_Q5/StartCancellation";
import { Confirmation } from "src/pages/pages_Q5/Confirmation";
import { CancellationBound } from "src/pages/pages_Q5/CancellationBound";


export class PC_HO_Cancellation {

    private readonly mySummary_cancellation_obj: MySummary
    private readonly ho_PolicySummary_obj: HO_PolicySummary
    private readonly startCancellation_obj: StartCancellation
    private readonly confirmation_obj: Confirmation
    private readonly cancellationBound_obj: CancellationBound

    constructor(){
        this.mySummary_cancellation_obj = new MySummary()
        this.ho_PolicySummary_obj = new HO_PolicySummary()
        this.startCancellation_obj = new StartCancellation()
        this.confirmation_obj = new Confirmation()
        this.cancellationBound_obj = new CancellationBound()
    }

    async cancelPolicy() {
        
        // Providing the Policy Number and landing on Policy Summary Screen
        await this.mySummary_cancellation_obj.policyNumberInputCombined()

        // Click on Cancel Policy, Start cancellation for Policy Screen appears
        const $cancelPolicyText = await this.ho_PolicySummary_obj.cancelPolicyCombined()

        // In "Start cancellation for Policy" screen , provide source field input 
        const $sourceFieldResponseText = await this.startCancellation_obj.sourceFieldInputCombined($cancelPolicyText)

        // In "Start cancellation for Policy" screen , provide reason field input
        const $reasonFieldResponseText = await this.startCancellation_obj.reasonFieldInputCombined($sourceFieldResponseText)

        // Click on Start Cancellation Button, should land in Confirmation screen 
        await this.startCancellation_obj.startCancellationCombined()

        // In confirmation screen, in bind options, click on Cancel Now and then ok
        await this.confirmation_obj.cancelNowCombined()

        // In Cancellation Bound screen, Click on View Your Policy link
        await this.cancellationBound_obj.viewYourPolicyCombined() 
    }
}
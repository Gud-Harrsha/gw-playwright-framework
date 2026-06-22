import {PC} from 'src/ServiceClass/PC_Login_Page'
import { AccountCreation } from 'src/ServiceClass/AccountCreation'
import { NewSubmission } from 'src/ServiceClass/NewSubmission'
import { PolicyInfo } from 'src/pages/pages_Q3/policy-info'
import { NewBuilding } from 'src/pages/pages_Q3/details'
import { Coverages } from 'src/pages/pages_Q3/coverages'
import { BuildingsAndLocations } from 'src/pages/pages_Q3/buildings'
import { Blankets } from 'src/pages/pages_Q3/blankets'
import { Quote } from 'src/pages/pages_Q3/quote'
import { CP_PolicySummary } from 'src/pages/pages_Q3/CP_PolicySummary'

// Homeowners Policy Cancellation
import { MySummary } from 'src/pages/pages_Q5/MySummary'
import { HO_PolicySummary } from 'src/pages/pages_Q5/HO_PolicySummary'
import { StartCancellation } from 'src/pages/pages_Q5/StartCancellation'
import { Confirmation } from 'src/pages/pages_Q5/Confirmation'
import { CancellationBound } from 'src/pages/pages_Q5/CancellationBound'

// Commerical Property Coverage Enhancement
import { CP_PC_MySummary } from 'src/pages/pages_Q4/CP_PC_MySummary'
import { CP_PC_PolicySummary } from 'src/pages/pages_Q4/CP_PC_PolicySummary'
import { StartPolicyChange } from 'src/pages/pages_Q4/StartPolicyChange'
import { CP_PC_PolicyInfo } from 'src/pages/pages_Q4/CP_PC_PolicyInfo'
import { CP_BuildingsAndLocations } from 'src/pages/pages_Q4/CP_BuildingsAndLocations'
import { BuildingsAndLocations_Details } from 'src/pages/pages_Q4/BuildingsAndLocations_Details.ts'
import { BuildingsAndLocations_Coverages } from 'src/pages/pages_Q4/BuildingAndLocations_Coverages'
import { CP_PC_Blankets } from 'src/pages/pages_Q4/CP_PC_Blankets'
import { CP_PC_Modifiers } from 'src/pages/pages_Q4/CP_PC_Modifiers'
import { CP_PC_RiskAnalysis } from 'src/pages/pages_Q4/CP_PC_RiskAnalysis'
import { CP_PC_PolicyReview } from 'src/pages/pages_Q4/CP_PC_PolicyReview'
import { CP_PC_Quote } from 'src/pages/pages_Q4/CP_PC_Quote'
import { CP_PC_PolicyChangeBound } from 'src/pages/pages_Q4/CP_PC_PolicyChangeBound'

// Homeowners Coverage Modification
import { HO_PC_MySummary } from 'src/pages/pages_Q2/HO_PC_MySummary'
import { HO_PC_PolicySummary } from 'src/pages/pages_Q2/HO_PC_PolicySummary'
import { HO_PC_PolicyInfo } from 'src/pages/pages_Q2/HO_PC_PolicyInfo'
import { Dwelling } from 'src/pages/pages_Q2/Dwelling'
import { DwellingConstruction } from 'src/pages/pages_Q2/DwelingConstruction'
import { HO_PC_Coverages } from 'src/pages/pages_Q2/HO_PC_Coverages'
import { HO_PC_Modifiers } from 'src/pages/pages_Q2/HO_PC_Modifiers'
import { HO_PC_PolicyReview } from 'src/pages/pages_Q2/HO_PC_PolicyReview'
import { HO_PC_Quote } from 'src/pages/pages_Q2/HO_PC_Quote'

// Homeowners New Submission
import { Qualification } from 'src/pages/pages_Q1/Qualification'
import { SubmissionPolicyInfo } from 'src/pages/pages_Q1/SubmissionPolicyInfo'
import { SubmissionDwelling } from 'src/pages/pages_Q1/SubmissionDwelling'
import { SubmissionDwellingConstruction } from 'src/pages/pages_Q1/SubmissionDwellingConstruction'
import { SubmissionCoverages } from 'src/pages/pages_Q1/SubmissionCoverages'
import { SubmissionModifiers } from 'src/pages/pages_Q1/SubmissionModifiers'
import { SubmissionRiskAnalysis } from 'src/pages/pages_Q1/SubmissionRiskAnalysis'
import { SubmissionPolicyReview } from 'src/pages/pages_Q1/SubmissionPolicyReview'
import { SubmissionQuote } from 'src/pages/pages_Q1/SubmissionQuote'

export class PagesManager{
readonly login_object = new PC()
readonly createAccount_obj = new AccountCreation()
readonly newSubmission_obj = new NewSubmission()
readonly policyInfo_obj = new PolicyInfo()
readonly newBuilding_obj = new NewBuilding()
readonly coverages_obj = new Coverages()
readonly buildingsAndLocations_obj = new BuildingsAndLocations()
readonly blankets_obj = new Blankets()
readonly quote_obj = new Quote()
readonly policySummary_obj = new CP_PolicySummary()

// Homeowners Policy Cancellation
readonly mySummary_obj = new MySummary()
readonly hoPolicySummary_obj = new HO_PolicySummary()
readonly startCancellation_obj = new StartCancellation()
readonly confirmation_obj = new Confirmation()
readonly cancellationBound_obj = new CancellationBound()

// Commerical Property Coverage Enhancement
readonly cp_mySummary_obj = new CP_PC_MySummary()
readonly cp_pc_policysummary_obj = new CP_PC_PolicySummary()
readonly startPolicyChange_obj = new StartPolicyChange()
readonly cp_pc_policyInfo_obj = new CP_PC_PolicyInfo()
readonly cp_buildingsAndLocations_obj = new CP_BuildingsAndLocations()
readonly building1_obj = new BuildingsAndLocations_Details()
readonly building_coverages_obj = new BuildingsAndLocations_Coverages()
readonly cp_pc_blankets_obj = new CP_PC_Blankets()
readonly cp_pc_modifiers_obj = new CP_PC_Modifiers()
readonly cp_pc_riskAnalysis_obj = new CP_PC_RiskAnalysis()
readonly cp_pc_policyreview_obj = new CP_PC_PolicyReview()
readonly cp_pc_quote_obj = new CP_PC_Quote()
readonly cp_pc_policyChnageBound_obj = new CP_PC_PolicyChangeBound()

// Homeowners Coverage Modification
readonly ho_pc_mySummary_obj = new HO_PC_MySummary()
readonly ho_pc_policySummary_obj = new HO_PC_PolicySummary()
readonly ho_pc_policyInfo_obj = new HO_PC_PolicyInfo()
readonly dwelling_obj = new Dwelling()
readonly dwellingConstruction_obj = new DwellingConstruction()
readonly ho_pc_coverages_obj = new HO_PC_Coverages()
readonly ho_pc_modifiers_obj = new HO_PC_Modifiers()
readonly ho_pc_policyReview_obj = new HO_PC_PolicyReview()
readonly ho_pc_quote_obj = new HO_PC_Quote()

// Homeowners New Submission
readonly qualification_obj = new Qualification()
readonly submissionPolicyInfo_obj = new SubmissionPolicyInfo()
readonly submissionDwelling_obj = new SubmissionDwelling()
readonly submissionDwellingConstruction_obj = new SubmissionDwellingConstruction()
readonly submissionCoverages_obj = new SubmissionCoverages()
readonly submissionModifiers_obj = new SubmissionModifiers()
readonly submissionRiskAnalysis_obj = new SubmissionRiskAnalysis()
readonly submissionPolicyReview_obj = new SubmissionPolicyReview()
readonly submissionQuote_obj = new SubmissionQuote()
}
// Important topic: readonly keyword
// ✅ Property (most accurate)

// readonly is a property modifier that controls whether a property can be reassigned after initialization.

// ✅ Class member (also accurate)

// readonly is a modifier that prevents a class member from being reassigned after initialization.

// ✅ Variable (acceptable in casual explanation)

// readonly prevents a variable from being reassigned after initialization.

// My Question
// import {PC} from 'src/ServiceClass/PC_Login_Page'

// class PagesManager{
// readonly login_object = new PC()
// }  What is readonly keyword doing in this .ts file

// Chatgpt answer
// In your code:

// ```ts
// import { PC } from 'src/ServiceClass/PC_Login_Page'

// class PagesManager {
//   readonly login_object = new PC()
// }
// ```

// `readonly` means **the property can be assigned only once** (during declaration or inside the constructor).

// So:

// ```ts
// const pages = new PagesManager();

// pages.login_object;   // ✅ Allowed
// ```

// but:

// ```ts
// pages.login_object = new PC();
// ```

// gives a TypeScript error:

// ```txt
// Cannot assign to 'login_object' because it is a read-only property.
// ```

// ---

// ### Why use it?

// To prevent accidental reassignment.

// Without `readonly`:

// ```ts
// class PagesManager {
//   login_object = new PC();
// }

// const pages = new PagesManager();

// pages.login_object = new PC(); // Allowed
// ```

// With `readonly`:

// ```ts
// class PagesManager {
//   readonly login_object = new PC();
// }

// const pages = new PagesManager();

// pages.login_object = new PC(); // ❌ Error
// ```

// ---

// ### Important distinction

// `readonly` protects the **reference**, not the object itself.

// Example:

// ```ts
// class PC {
//   username = "";
// }

// const pages = new PagesManager();

// pages.login_object.username = "John"; // ✅ Allowed
// ```

// You're modifying the object that `login_object` points to, not changing the `login_object` reference itself.

// Only this is forbidden:

// ```ts
// pages.login_object = new PC(); // ❌
// ```

// ---

// Think of it as:

// ```ts
// const obj = new PC();
// ```

// A `readonly` class property behaves similarly to a `const` variable:

// * `const` → variable reference cannot change.
// * `readonly` → class property reference cannot change after initialization.

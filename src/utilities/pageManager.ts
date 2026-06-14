import {PC} from 'src/ServiceClass/PC_Login_Page'
import { createAccount } from 'src/ServiceClass/accountCreate'
import { newSubmission } from 'src/ServiceClass/newSubmission'
import { PolicyInfo } from 'src/pages/pages_Q3/policy-info'


export class PagesManager{
readonly login_object = new PC()
readonly createAccount_obj = new createAccount()
readonly newSubmission_obj = new newSubmission()
readonly policyInfo_obj = new PolicyInfo()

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

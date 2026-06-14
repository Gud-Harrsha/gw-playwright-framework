import {test as base, request, APIRequestContext} from '@playwright/test'

type custom_fixture =
     {Context: APIRequestContext} // Fixture name and it's type

let context: APIRequestContext | undefined
export const test = base.extend<custom_fixture>({ // Here extend method is defining trhe shape of the new fixtures
                                                    //  that will be added or created
                                                    //<APIFixture> = TypeScript generic — tells the compiler what new fixtures 
                                                    // this custom test will provide.
//You cannot directly use a variable of type APIRequestContext as a custom fixture name because:

//Playwright’s fixture system works on named fixtures.
//The extend() method needs a TypeScript type that describes the shape (names + types) of the new fixtures you are adding.
//A plain variable doesn’t tell TypeScript “I am adding a fixture called apiContext”.
    Context: async({}, use) => { // Why there is {} after async? For listing the dependencies or fixtures 
        if (!context) // Why lazy initialization is being done? because a new context is created only when it is created
            context = await request.newContext({})
        await use(context) // Playwright now injects context as apiContext into every test, this makes the custom fixture
        //  available to the test 
    }
    
})
// Inside the extend method, everything that's present between flower braces {} is an object literal which means a key-value pair
// The custom fixture apiContext is the "Key" and the 
// value returned by the async arrow function is the "Value"

//// ❌ This will NOT work properly
// let myContext: APIRequestContext;

// export const test = base.extend({   // ← No generic type
//     myContext: async ({ request }, use) => { ... }
// });
// Even if you try to use the variable as the key, it won’t give you proper type safety and auto-completion in your test files.


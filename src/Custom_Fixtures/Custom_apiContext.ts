import {test as base, request, APIRequestContext} from '@playwright/test'

type custom_fixture =
     {Context: APIRequestContext} // Fixture name and it's type

export const test = base.extend<custom_fixture>({ 
    Context: async({}, use) => { 
           const context = await request.newContext({})
        await use(context) // Playwright now injects context as apiContext into every test, this makes the custom fixture
        //  available to the test 
        await context.dispose() // cleans up the APIRequestContext after the test finishes
    }
    
})


// Explanation of line 6
// In Playwright, test.extend() is used to create a custom test function by adding custom fixtures to 
// Playwright's existing built-in fixtures.


// Explanation of line 7
// When I create a custom test function using Playwright's test.extend(), it inherits all the built-in fixtures from Playwright. 
// Therefore, I can use the built-in page fixture along with my custom Context fixture in the same test case, even though 
// I haven't declared page as a dependency while creating my custom fixture."

// Playwright provides the fixture dependencies object.
// Playwright also provides the use callback.
// The use callback is provided by Playwright when defining fixture functions, not when defining normal test functions.

// Why there is {} after async? For listing the dependencies or fixtures 
// Why lazy initialization is being done? because a new context is created only when it is required
// Here extend method is defining the shape of the new fixtures
                                                    //  that will be added or created
                                                    //<APIFixture> = TypeScript generic — tells the compiler what new fixtures 
                                                    // this custom test will provide.
//You cannot directly use a variable of type APIRequestContext as a custom fixture name because:

//Playwright’s fixture system works on named fixtures.
//The extend() method needs a TypeScript type that describes the shape (names + types) of the new fixtures you are adding.
//A plain variable doesn’t tell TypeScript “I am adding a fixture called apiContext”.

// Inside the extend method, everything that's present between flower braces {} is an object literal which means a key-value pair
// The custom fixture apiContext is the "Key" and the 
// value returned by the async arrow function is the "Value"

//// ❌ This will NOT work properly
// let myContext: APIRequestContext;

// export const test = base.extend({   // ← No generic type
//     myContext: async ({ request }, use) => { ... }
// });
// Even if you try to use the variable as the key, it won’t give you proper type safety and auto-completion in your test files.


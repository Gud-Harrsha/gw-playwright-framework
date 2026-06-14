import { APIRequestContext, test as base, request} from '@playwright/test';
type APIFixture = {
    apiContext : () => Promise<APIRequestContext>; // Here the property apiContext is a function with no parameters 
    // but with a  return type  Promise<APIRequestContext>, the type APIFixture is an object
}

export const test = base.extend<APIFixture>({ // Here "The fixtures I am adding or creating inside extend() should match APIFixture."
    // Here extend is a method used to create custom fixtures
    // Here test is the extended Playwright test object/function that contains your newly created custom fixtures.
    apiContext : async({}, use) => {
        let context : APIRequestContext | undefined;
        const getContext = async () : Promise<APIRequestContext> => { // Returntype is mentioned explicitly to make it obvious
            // to readers and typescript can catch mistakes earlier
            if(!context){
                context = await request.newContext({});
            }
            return context;
        }
        await use(getContext);
        await context?.dispose();
 
    }
 
});

console.log(typeof(test))
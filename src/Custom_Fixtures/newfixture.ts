// import{test as base, request, APIRequestContext} from '@playwright/test'
// import { type } from 'node:os'

import { APIRequestContext, test as base, request,  } from "@playwright/test"
// type new_fixture = {context: APIRequestContext}

//  let con1 : APIRequestContext | undefined
// export const test = base.extend<new_fixture>({
//     context : async({}, use) => {
//         if(!con1){
//             con1 = await request.newContext({})
//         }
//         await use(con1);
//     }
// })
// import { expect, test as base, APIRequestContext, request } from '@playwright/test'

// import { type } from 'node:os'

// type APIRequest = 
// {
//     apiContext : APIRequestContext
// }

// let context : APIRequestContext | undefined
// export const Test = base.extend<APIRequest>({
//     apiContext: async({}, use) =>{
//         if(!context)
//         {
//             context = await request.newContext({});
//         }
//         await use(context);
//         // await context?.dispose();
//     }
    
// })

type new_fixture = { 
    apiContext : APIRequestContext;
 }

 export const test = base.extend<new_fixture>({
    apiContext : async({}, use) => {
        let context : APIRequestContext | undefined;
        if(!context){
            context = await request.newContext({});
        }
        await use(context);
    }
 });
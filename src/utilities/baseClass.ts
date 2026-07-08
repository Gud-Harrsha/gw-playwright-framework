import { APIRequestContext } from '@playwright/test'
import {Endpoint} from 'src/Constants/constants'
import { Page } from '@playwright/test'

export class BaseClass{

    private static apiContext: APIRequestContext  
    private static csrftoken2: string 
    private static data: any
// TypeScript does not allow access modifiers (private, public, protected, readonly) on regular method parameters.
    private static page : Page
    
        static setAPIContext(apiContext: APIRequestContext){
           this.apiContext = apiContext 
        }

        static setCsrfToken(csrftoken2: string){
            this.csrftoken2 = csrftoken2
        }

        static setData(data1: any) {
            this.data = data1
        }
        
    // Here, inside the base Class, properties are just declared but not initialized, they are being initialized using setters.
        static setPage(page1:Page){
            this.page = page1
        }
    // Getters
    protected get apiContext() {return BaseClass.apiContext} 
    // get apiContext() : This defines a getter named apiContext.
    // A getter lets you access a method like a property, while calling the getter there is no need to mention the paranthesis.
    // A getter lets you expose a method as a property even if some calculation happens behind the scenes unknown to user.
    protected get csrftoken2() {return BaseClass.csrftoken2}
    protected get endpoint() {return Endpoint}
    protected get page() {return BaseClass.page}
    protected get data() {return BaseClass.data}

    // A getter can access anything that is in scope inside the module, including imported constants.
    // This baseClass.ts file can be called a module because it is exporting something(the class BaseClass)
    
    // In TypeScript (and JavaScript), a .tsfile becomes a module if it contains at least one import or export.
    // Here the constant endpoint is present in the module baseClass.ts(in the module scope), so the getter endpoint() can access it. 
    // Getter cannot access a variable present inside another function or another class, even if they are in the same module.
 }

 // private means: This property can only be accessed from inside BaseClass.
    // Only methods present inside BaseClass can use these 2(apiContext and csrftoken2) properties

// static means:The property belongs to the class itself, not to objects created from the class.
// Here both apiContext and csrftoken2 are class attributes not instance attributes
// These can directly be accessed by class itself, there is no need to create an instance of class.

//Here when an argument is passed to the method setAPIContext, that value will be passed to 
            // the class attribute apiContext which got declared already using the static keyword
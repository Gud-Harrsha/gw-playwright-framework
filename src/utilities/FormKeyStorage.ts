export class FormKeyStorage
{
    private static formKeyMap = new Map<string, string>();
 
    static addFieldKey(field: string, key: string)
    {
        this.formKeyMap.set(field, key);
    }
 
    static getFieldKey(fieldName: string) : string | undefined
    {
        return this.formKeyMap.get(fieldName);
    }
 
    static checkFieldIsPresent(fieldName: string) : boolean
    {
        return this.formKeyMap.has(fieldName);
    }
 
    static getAll() : Map<string, string>
    {
        return new Map(this.formKeyMap); // TypeScript creates a new Map and copies the entries into it

        // What happens internally is:

        // this.formKeyMap(which is a Map object) already contains entries not in the 1st call but from 2nd call.
        // new Map(this.formKeyMap) creates a completely new Map object.
        // It copies every key-value pair from this.formKeyMap into the new Map.
        // The caller receives the copy, not the original.

        // This prevents external code from modifying the original formKeyMap.
    }
}
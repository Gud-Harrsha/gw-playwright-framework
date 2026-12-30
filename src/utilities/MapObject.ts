export class MapObject {
    private static mapObject = new Map<string, string>()

    // To create a new field and key pair inside the map object
    static addFieldKey(field: string, key: string){
        this.mapObject.set(field, key)
    }

    static getFieldKey(field: string){
        return this.mapObject.get(field)
    }

    static getMapObject(){
        return new Map(this.mapObject) 
        // What happens internally is:

        // this.formKeyMap(which is a Map object) already contains entries not in the 1st call but from 2nd call.
        // new Map(this.formKeyMap) creates a completely new Map object.
        // It copies every key-value pair from this.formKeyMap into the new Map.
        // The caller receives the copy, not the original.

        // This prevents external code from modifying the original formKeyMap.
    }

}

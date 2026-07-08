
import { testConfig } from 'src/config/dataconfig'

import * as fs from 'fs'
import path from 'path'
 
export class JsonDataInput{
    constructor(private filePath: string){}
 
    getData<T>(): T[]{
        if(fs.existsSync(this.filePath)){
            const resolvedPath = path.resolve(this.filePath)
            console.log("Path: ", resolvedPath);
            const jsonData =  require(resolvedPath)
            const jsonDataArrays = Object.values<T>(jsonData)
            return jsonDataArrays
        }
        else
            throw new Error(`JSON file ${this.filePath} not found`)
    }
}
 
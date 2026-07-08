import { testConfig } from "src/config/dataconfig";
import * as XLSX from 'xlsx'
import { dataMapper } from "../MappingData";
import fs from 'fs'

export class ExcelDataInput {
    constructor(private filePath: string) {}

    static getDataFromExcel<T>(): T[] | undefined {
        if(fs.existsSync(testConfig.excelfilepath)){
           
            const workbook = XLSX.readFile(testConfig.excelfilepath)
            const sheet = workbook.Sheets[testConfig.defaultSheet]
            
        
            if(!sheet) 
                throw new Error(`Sheet not found: ${testConfig.defaultSheet}`)
        
            const records: any[] = XLSX.utils.sheet_to_json(sheet)
            return records
        }       
        //const record = data.find(row => row.TestcaseID === testcaseID) 
        else
            throw new Error(`Excel file ${testConfig.excelfilepath} not found`)
        
    }
}
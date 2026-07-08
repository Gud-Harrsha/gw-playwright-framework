//import { testConfig } from "src/config/dataconfig";
import { testConfig } from "../../config/dataconfig";
import * as XLSX from 'xlsx'
import { ExcelDataInput } from "./ExcelDataInput";
import { JsonDataInput } from "./JsonDataInput";


 export class TestDataManager {
    static getTestData() {
        if(testConfig.dataSource === 'Excel')
        {
            return ExcelDataInput.getDataFromExcel()
        }
        else
        {
            const jsonObject = new JsonDataInput(testConfig.jsonfilepath)
            
            return jsonObject.getData()
        }
    } 
}

import * as XLSX from 'xlsx';
import {data} from './TestHelper'


// Example: Reading Excel file
// const excelFilePath = path.join(__dirname, );

export class ExcelReader {
    static getData(sheetName : string){
        const workbook = XLSX.readFile('./TestData/Accounts_ExcelData.xlsx');
        // const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        // Convert to JSON
        const jsonData = XLSX.utils.sheet_to_json<any>(worksheet);
        return jsonData;
    }

    // Get data for specific test case
    static getTestDataByTestCase(testCaseId: string, sheetName: string) {
        const allData = ExcelReader.getData(sheetName);
        const testData = allData.find((row: any) => row.TestCaseID === testCaseId);
        
        if (!testData) {
            throw new Error(`Test data not found for TestCaseID: ${testCaseId}`);
        }
        return testData;
    }
}
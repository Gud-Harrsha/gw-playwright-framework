// A config file will be created to declare a object(which contains data present in datasource)

export type dataSource = 'Excel' | 'json' 

export const testConfig = {
    dataSource: 'Excel' as dataSource,
    excelfilepath: './TestData/Accounts_ExcelData.xlsx',
    jsonfilepath: './src/utilities/TestingJsonData.json',
    defaultSheet: 'AccountData'
} 
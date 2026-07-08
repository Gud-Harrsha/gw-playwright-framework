

export function dataMapper(ExcelData: any)
{
    return {
        //Country:ExcelData.Country,
        TestcaseID: ExcelData.TestcaseID,
        FirstName: ExcelData.FirstName,
        LastName: ExcelData.Last_Name,
        Address_Line1:ExcelData.Address_Line1,
        City: ExcelData.City,
        //County:ExcelData.County,
        State:ExcelData.state,
        PostalCode:ExcelData.PostalCode,
        AddressType: ExcelData.Address_Type,
        Organization:ExcelData.Organization,
        ProducerCode:ExcelData.ProducerCode
    }
}
 
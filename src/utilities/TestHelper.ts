import { ExcelReader } from "./ExcelData";
import { dataMapper } from "./MappingData";

const Exceldata = ExcelReader.getData('AccountData');
export const data = dataMapper(Exceldata)
// console.log(Exceldata);
// console.log("value of addressline1 is:-  ", data.AddressLine1)
// console.log("value of ci")
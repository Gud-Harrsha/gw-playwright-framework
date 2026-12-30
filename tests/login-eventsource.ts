import * as cheerio from 'cheerio'
import { Fields } from 'src/utilities/FieldsOfForm'

export function loginEventSource(field: string, $: cheerio.CheerioAPI) {

    const htmlElement = $(`div[id$=-${Fields.Login}]`)
    
}
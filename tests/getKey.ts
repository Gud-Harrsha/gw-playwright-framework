import * as cheerio from 'cheerio'
import { MapObject } from 'src/utilities/MapObject'

export function getKey(fieldName: string, $: cheerio.CheerioAPI) {

    const cachedKey = MapObject.getFieldKey(fieldName) // To directly retrieve the key if it already exists

    if(cachedKey){
        return cachedKey}

    const htmlElement = $(`input[name$="-${fieldName}"]`).first()

    const key = htmlElement.attr('name')!

    MapObject.addFieldKey(fieldName, key)

    return key
}
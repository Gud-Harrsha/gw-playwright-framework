import * as cheerio from 'cheerio'
import { getEventSource } from './eventSource'

export function getEventSourceByIndex(Fieldname: string, $: cheerio.CheerioAPI): string{
    const htmlElement = $('div.gw-actionable--inner')
    .filter((_, el) => $(el).text().trim() === Fieldname)
    .parent('div[id]').eq(4)

    if(!htmlElement.length)
        throw new Error(`htmlElement for ${Fieldname} is not found`)
    
    const key = htmlElement.attr('id')

    return `${key}_act`
    
}
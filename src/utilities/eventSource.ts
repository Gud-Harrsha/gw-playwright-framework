import * as cheerio from 'cheerio'

export function getEventSource(fieldName: string, $: cheerio.CheerioAPI)
{

    const Button = $('div.gw-actionable--inner')
    .filter((_,el) => $(el).text().trim() === fieldName)
    .parent('div[id]')
    

    if(Button.length)
    {
        const divKey = Button.attr('id')

    if(!divKey)
    {
        throw new Error(`Div field '${fieldName}' does not have an id attribute`);
    }

    return `${divKey}_act`
    }


    const divElement = $('div.gw-label')
    .filter((_,el) => $(el).text().trim() === fieldName)
    .parent('div[role]')
    .parent('div')
    
 
    if(divElement.length)
    {
        const key = divElement.attr('id');

    if(!key)
    {
        throw new Error(`Div field '${fieldName}' does not have an id attribute`);

    }

    return `${key}_act`
    }

    
 
    // const element = $('div.gw-label')
    // .filter((_, el) => $(el).text().trim() === fieldName)
    // .parent('div[role]')
    // .next('div.gw-subMenu').children()

    
    //For Select Organization's search icon
    const icon = $('div[id]').filter((_, el) => $(el).attr('aria-label') === fieldName).first()
    
    if(!icon.length){
        throw new Error(`${fieldName} was not found`)
        
    }

    const key = icon.attr('id');

        if(!key)
        {
            throw new Error(`Div field '${fieldName}' does not have an id attribute`);

        }

        return `${key}_act`
}
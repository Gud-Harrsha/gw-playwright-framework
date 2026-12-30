import * as cheerio from 'cheerio'
import { FormKeyStorage } from '../src/utilities/FormKeyStorage'

export function getFormKey(fieldName: string, $: cheerio.CheerioAPI): string {
 
 
    // Find the field using its label and extract the input name.
    const element = $('div.gw-label')
        .filter((_, el) => $(el).text().trim() === fieldName)
        .parent()
        .find('input')
        .first();
 
    // If input field is found
    if (element.length) {
        const key = element.attr('name');
 
        if (!key)
        {
            throw new Error(`Form field '${fieldName}' does not have a name attribute`);
        }
        console.log(`${fieldName}:`, key);
        return key;
    }
 
 
    // Select Fields
    const selectElement = $('div.gw-label')
    .filter((_, el) => $(el).text().trim() === fieldName)
    .parent()
    .find('select')
    .first()
 
    if(selectElement.length)
    {
        const key = selectElement.attr('name');
 
        if(!key)
        {
            throw new Error(`Form field '${fieldName}' does not have an id attribute`);
        }
 
        console.log(`${fieldName}: `, key);
        return key
    }
 
    // Used for fields/titles such as "My Activities"
    const titleElement = $('div.gw-TileHeader')
        .filter((_, el) => $(el).text().trim() === fieldName)
        .next('div')
        .find('select')
        .first();
 
    if (titleElement.length) {
        const key = titleElement.attr('name');
 
        if(!key)
        {
            throw new Error(`Form field '${fieldName}' does not have an id attribute`)
        }
 
        console.log(`${fieldName}: `, key);
        return key
    }
 
    // Radio Buttons (Do You Have Dog?, Is This Property Vacant?)
    const radioKeys = $('div.gw-value-readonly-wrapper')
    .filter((_,el) => $(el).text().trim() === fieldName)
    .closest('tr[id]')
    .find('input[name]')
    .first()
 
    if(radioKeys.length)
    {
        const key = radioKeys.attr('name');
 
        if(!key)
        {
            throw new Error(`Form field '${fieldName}' does not have an name attribute`);
        }
 
        console.log(`${fieldName}: `, key);
        return key
    }
 
 
    // Drop Down (Who Occupies This Dwelling)
    const dropdownKeys = $('div.gw-value-readonly-wrapper')
    .filter((_,el) => $(el).text().trim() === fieldName)
    .closest('tr[id]')
    .find('select')
    .first()
 
    if(dropdownKeys.length)
    {
        const key = dropdownKeys.attr('name');
 
        if(!key)
        {
            throw new Error(`Form field '${fieldName}' does not have an name attribute`)
        }
 
        console.log(`${fieldName}: `, key);
        return key
    }
 
    // Form Key extraction based on section Heading name (UnderWriting Company)
    const section = $('div.gw-label.gw-boldLabel')
    .filter((_,el) => $(el).text().trim() === fieldName)
    .parent('div[id]')
    .next('div[id]')
    .find('select')
    .first()
 
    if(section.length)
    {
        const key = section.attr('name');
 
        if(!key)
        {
            throw new Error(`Form field '${fieldName}' does not have an name attribute`)
        }
 
        console.log(`${fieldName}: `, key);
        return key
    }
 
    // Extracting the Key of Check Box (Coverage A-Dwelling)
    const checkBox = $('div.gw-InputGroup--header--label')
    .filter((_, el) => $(el).text().trim() === fieldName)
    .prev('div[id]')
    .find('input')
    .first()
 
    if(checkBox.length)
    {
        const key = checkBox.attr('name');
 
        if(!key)
        {
            throw new Error(`Form field '${fieldName}' does not have an name attribute`)
        }
 
        console.log(`${fieldName}: `, key);
        return key
    }
 
    // // To extract the key of DefaultEffectiveDate
    // const defaultDate = $('div.gw-value')
    // .filter((_, el) => $(el).text().trim() === fieldName)
    // .parent('div[id]')
    // .find('div[id]')
    // .first()

    // if(defaultDate.length){
    //     const dateKey = defaultDate.attr('id')
    //     if(!dateKey)
    //     {
    //         throw new Error(`Form field '${fieldName}' does not have an name attribute`)
    //     }
 
    //     console.log(`${fieldName}: `, dateKey);
    //     return `${dateKey}_date`
    // }
 
   
 
 
    // Check the Status In Force/Scheduled, Expired, Canceled, All
    const status = $('div.gw-label')
    .filter((_,el) => $(el).text().trim() === fieldName)
    .parent('div[id]')
    .find('div[id]')
    .first()

    if(!status.length)
    {
        throw new Error(`${fieldName} was not found`);
    }
 
    const key = status.attr('id');
 
    if(!key)
    {
        throw new Error(`Form field '${fieldName}' does not have an id attribute`)
    }
 
    console.log(`${fieldName}: `, key);
    return key
   
 
}
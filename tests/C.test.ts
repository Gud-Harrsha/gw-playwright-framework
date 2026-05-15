import * as cheerio from 'cheerio'
import {expect, test} from '@playwright/test'
 
// let $exposure = cheerio.load(response);
// let match = $exposure('#gw-title').attr('data-gw-info')?.split(')')[1]?.trim() ?? '';
// expect(match).toBe("Exposure")
 
 
 
test("validate pageTitle", async() =>{
    const response = `<div id=DesktopExposures-DesktopExposuresScreen-0" class="gw-TitleBarWidget gw-styleTag--CenterPanelWidget gw-isScreenTitle gw-heading-1" role="group"><div class="gw-TitleBar--titles--container"><div class="gw-TitleBar--title" role="heading" aria-level="1">Exposures</div></div><div class="gw-TitleBar--children"></div></div>`
    const expectTitle = "Exposures"
    console.log(pageLoad(expectTitle, response));
});
 
function pageLoad(page: string, response: string): boolean
{
    let $exposure = cheerio.load(response);
    let match = $exposure('.gw-TitleBar--title[role="heading"]').first().text().trim();
    expect(match).toBe("Exposures")
    return match === page;
}
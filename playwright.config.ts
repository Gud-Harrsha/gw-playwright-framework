import { chromium, defineConfig, devices } from '@playwright/test';
import { html } from 'node_modules/cheerio/dist/commonjs/static';
 
export default defineConfig({ //Everything provided to defineConfig function is configuration object present inside brackets of defineConfig() 
    use: {
            baseURL: 'https://dev.techieassociates.com',
            //browserName: 'firefox',
            viewport: null,
            trace: 'on', // on-first-retry means Playwright records a trace when a failed test is retried for the first time.
            launchOptions: {
                args: ['--start-maximized'] 
            },
            headless: false
        },
    //retries: 1,
    workers: 2,
    fullyParallel: true,
    timeout : 440000, // specifies the maximum time a test can run before timing out.
    expect : {
        timeout : 50 * 1000
    },
    reporter : 'html'
    // projects: [ 
            
    //     {
    //         name: 'firefox',
    //         use: {...devices['Desktop Firefox']}
    //     }, 

    //     {
    //         name: 'chromium',
    //         use: {...devices['Desktop Chrome']}
    //     }, 
        
    //     {
    //         name: 'webkit',
    //         use: {...devices['Desktop Safari']}
    //     }
    // ]
});
 
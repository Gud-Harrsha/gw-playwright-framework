import { defineConfig } from '@playwright/test';
 
export default defineConfig({
    use: {
        baseURL: 'https://dev.techieassociates.com',
 
         launchOptions: {
            args: ['--start-maximized']
         },
    viewport: null
    },
    timeout : 120000
});
 
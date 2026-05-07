import 'dotenv/config';
import { defineConfig } from '@playwright/test';
import { XCenterApp, XCenterEnv } from './src/common/config/environment';

type EnvProject = {
  name: string;
  targetEnv: XCenterEnv;
};

const ENV_PROJECTS: EnvProject[] = [
  { name: 'Dev', targetEnv: 'dev' },
  { name: 'QA', targetEnv: 'qa' },
  { name: 'UAT', targetEnv: 'uat' },
  { name: 'Staging', targetEnv: 'staging' },
  { name: 'ProductionLite', targetEnv: 'productionlite' },
  { name: 'Load', targetEnv: 'load' },
];

const chromeUse = {
  browserName: 'chromium' as const,
  channel: 'chrome' as const,
};

const defaultApp: XCenterApp = (process.env.GW_APP as XCenterApp) || 'pc';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',

  use: {
    headless: false,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
  },
  projects: ENV_PROJECTS.map(({ name, targetEnv }) => ({
    name,
    use: chromeUse,
    metadata: { targetEnv, targetApp: defaultApp },
    testMatch: '**/*.test.ts',
  })),
});

import { test, expect } from '@playwright/test';
import { createXCenterLogin } from '../src/common/auth/XCenterLoginFactory';
import { EnvironmentConfig, XCenterApp } from '../src/common/config/environment';

test('login and extract csrfToken using request context', async ({}, testInfo) => {
  const metadata = testInfo.project.metadata as { targetEnv?: string; targetApp?: string } | undefined;
  const selectedEnv = metadata?.targetEnv ?? process.env.GW_ENV ?? 'dev';
  const selectedApp = (metadata?.targetApp ?? process.env.GW_APP ?? 'pc') as XCenterApp;

  const environmentConfig = new EnvironmentConfig(selectedEnv);
  const xCenterLogin = createXCenterLogin(selectedApp, {
    xCenterUrl: environmentConfig.getXCenterUrl(selectedApp),
    username: environmentConfig.getUsername(selectedApp),
    password: environmentConfig.getPassword(selectedApp),
  });

  const { context, loginCsrfToken } = await xCenterLogin.loginToXCenter();
  expect(loginCsrfToken, 'csrfToken should be present after login').toBeTruthy();
  console.log(`Extracted csrfToken: ${loginCsrfToken}`);

  await context.dispose();
});

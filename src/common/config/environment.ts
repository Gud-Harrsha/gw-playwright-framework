export type XCenterEnv =
  | 'dev'
  | 'qa'
  | 'uat'
  | 'staging'
  | 'productionlite'
  | 'load';

export type XCenterApp = 'pc' | 'cc' | 'bc' | 'cm';

const X_CENTER_BASE_URLS: Record<XCenterEnv, string> = {
  dev: 'https://dev.techieassociates.com',
  qa: 'https://qa.techieassociates.com',
  uat: 'https://uat.techieassociates.com',
  staging: 'https://staging.techieassociates.com',
  productionlite: 'https://productionlite.techieassociates.com',
  load: 'https://load.techieassociates.com',
};

const X_CENTER_APP_PATHS: Record<XCenterApp, string> = {
  pc: '/pc/PolicyCenter.do',
  cc: '/cc/ClaimCenter.do',
  bc: '/bc/BillingCenter.do',
  cm: '/ab/ContactManager.do',
};

export class EnvironmentConfig {
  private readonly currentEnv: XCenterEnv;

  constructor(currentEnv: string = process.env.GW_ENV ?? 'dev') {
    if (!(currentEnv in X_CENTER_BASE_URLS)) {
      throw new Error(`No XCenter URL configured for environment: ${currentEnv}`);
    }
    this.currentEnv = currentEnv as XCenterEnv;
  }

  getXCenterUrl(app: XCenterApp): string {
    const baseUrl = X_CENTER_BASE_URLS[this.currentEnv];
    const appPath = X_CENTER_APP_PATHS[app];
    if (!appPath) {
      throw new Error(`Unsupported application: ${app}`);
    }
    return `${baseUrl}${appPath}`;
  }

  getUsername(app: XCenterApp): string {
    const appScopedUsername = process.env[`GW_${app.toUpperCase()}_USERNAME`];
    if (appScopedUsername) {
      return appScopedUsername;
    }

    const username = process.env.GW_USERNAME;
    if (!username) {
      throw new Error(`GW_${app.toUpperCase()}_USERNAME or GW_USERNAME is not set`);
    }
    return username;
  }

  getPassword(app: XCenterApp): string {
    const appScopedPassword = process.env[`GW_${app.toUpperCase()}_PASSWORD`];
    if (appScopedPassword) {
      return appScopedPassword;
    }

    const password = process.env.GW_PASSWORD;
    if (!password) {
      throw new Error(`GW_${app.toUpperCase()}_PASSWORD or GW_PASSWORD is not set`);
    }
    return password;
  }
}

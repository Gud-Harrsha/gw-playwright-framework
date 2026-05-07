import { APIRequestContext, APIResponse, request } from '@playwright/test';

export type XCenterLoginOptions = {
  xCenterUrl: string;
  username: string;
  password: string;
};

export abstract class XCenterLogin {
  private xCenterURL: string;
  private csrfToken: string;
  protected readonly username: string;
  protected readonly password: string;

  constructor(options: XCenterLoginOptions) {
    this.xCenterURL = options.xCenterUrl;
    this.username = options.username;
    this.password = options.password;
    this.csrfToken = '';
  }

  async loginToXCenter(): Promise<{ context: APIRequestContext; loginCsrfToken: string }> {
    const context = await request.newContext({ baseURL: this.xCenterURL });
    const launchResponse = await context.get(this.xCenterURL);

    this.updateURLIfRedirected(launchResponse.url());
    this.csrfToken = await this.extractCsrfToken(launchResponse);

    const loginResponse = await context.post(this.xCenterURL, { form: this.buildLoginForm(this.csrfToken) });

    if (!loginResponse.ok()) {
      throw new Error(`Failed to login to ${this.applicationName()}. Status: ${loginResponse.status()}`);
    }

    this.csrfToken = await this.extractCsrfToken(loginResponse);
    if (!this.csrfToken) {
      throw new Error('csrfToken not found after login');
    }

    return { context, loginCsrfToken: this.csrfToken };
  }

  protected abstract buildLoginForm(csrfToken: string): Record<string, string>;

  protected abstract applicationName(): string;

  private updateURLIfRedirected(currentURL: string): void {
    if (this.xCenterURL !== currentURL) {
      this.xCenterURL = currentURL;
    }
  }

  private async extractCsrfToken(response: APIResponse): Promise<string> {
    const responseText = await response.text();
    const match = responseText.match(/id=['"]csrfToken['"][^>]*value=['"]([^'"]+)['"]/i);
    return match?.[1] ?? '';
  }
}

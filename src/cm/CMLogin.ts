import { XCenterLogin, XCenterLoginOptions } from '../common/auth/XCenterLogin';

export class CMLogin extends XCenterLogin {
  constructor(options: XCenterLoginOptions) {
    super(options);
  }

  protected buildLoginForm(csrfToken: string): Record<string, string> {
    return {
      'Login-LoginScreen-nonSecuredEnvPanelSet-LoginDV-username': this.username,
      'Login-LoginScreen-nonSecuredEnvPanelSet-LoginDV-password': this.password,
      csrfToken,
      eventSource: 'Login-LoginScreen-nonSecuredEnvPanelSet-LoginDV-submit_act',
    };
  }

  protected applicationName(): string {
    return 'ContactManager';
  }
}

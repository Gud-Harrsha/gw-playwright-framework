import { BCLogin } from '../../bc/BCLogin';
import { CCLogin } from '../../cc/CCLogin';
import { CMLogin } from '../../cm/CMLogin';
import { PCLogin } from '../../pc/PCLogin';
import { XCenterApp } from '../config/environment';
import { XCenterLogin, XCenterLoginOptions } from './XCenterLogin';

export function createXCenterLogin(app: XCenterApp, options: XCenterLoginOptions): XCenterLogin {
  switch (app) {
    case 'pc':
      return new PCLogin(options);
    case 'cc':
      return new CCLogin(options);
    case 'bc':
      return new BCLogin(options);
    case 'cm':
      return new CMLogin(options);
    default:
      throw new Error(`Unsupported app: ${app}`);
  }
}

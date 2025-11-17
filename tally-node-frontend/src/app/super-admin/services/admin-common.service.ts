import { inject, Injectable } from '@angular/core';
import { AuthService } from '../../shared/services/auth.service';
import { JwtHelperService } from '@auth0/angular-jwt';
import { userTypes } from '../../shared/models/common.model';

@Injectable({
  providedIn: 'root'
})
export class AdminCommonService {
  _authService = inject(AuthService);
  _jwtHelper = inject(JwtHelperService);

  isSuperAdmin(): boolean {
    const token = this._authService.getToken();
    if (token) {
      const decodedToken = this._jwtHelper.decodeToken(token as string);

      if (decodedToken.token?.userType === userTypes.SUPER_ADMIN || decodedToken.token?.userType === userTypes.AGENT) {
        return true;
      } else {
        return false;
      }
    } else {
      return false;
    }
  }
}

import { Component, inject } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../../shared/services/auth.service';
import { Router, RouterModule } from '@angular/router';
import { JwtHelperService } from '@auth0/angular-jwt';
import { userTypes } from '../../../../shared/models/common.model';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { environment } from '../../../../../environments/environment';
import CryptoJS from 'crypto-js';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { DialogModule } from 'primeng/dialog';
import { ForgotPasswordComponent } from '../forgot-password/forgot-password.component';
import { SocketService } from '../../../../shared/services/socket.service';
import { LocalStorageKey } from '../../../../shared/constant/localStorageKey.constant';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { FirebaseUtilityService } from '../../../../shared/utilities/firebase.utility.service';
import { CommonConstant } from '../../../../shared/constant/common.constant';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, InputComponent, RouterModule, DialogModule, ForgotPasswordComponent, ButtonComponent],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  providers: [JwtHelperService, AuthService]
})
export class LoginComponent {
  _router = inject(Router);
  _fb = inject(FormBuilder);
  _authService = inject(AuthService);
  _jwtHelper = inject(JwtHelperService);
  _socketService = inject(SocketService);
  _messageHandlerService = inject(MessageHandlerService);
  _localStorageService = inject(LocalStorageService);
  _firebaseUtilityService = inject(FirebaseUtilityService);

  loginForm!: FormGroup;

  key = environment.reCAPTCHA.siteKey;
  logo = CommonConstant.LOGO_URL.FULL_LOGO;

  accessToken = { token: '' };

  displayForgotPasswordDialog: boolean = false;
  buttonType = EButtonType;
  dialogHeader!: string;

  constructor() {
    this._localStorageService.setAppName(CommonConstant.APP_NAME.ACCOMATION);
  }

  ngOnInit() {
    this.loginForm = this._fb.group({
      email: ['', [Validators.required, Validators.pattern(/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/)]],
      password: ['', [Validators.required]],
      rememberMe: [false]
    });

    const savedUsername = this._localStorageService.getItem(LocalStorageKey.EMAIL);
    const savedPassword = this._localStorageService.getItem(LocalStorageKey.PASSWORD);

    if (savedUsername && savedPassword) {
      const decryptedUsername = this.decryptData(savedUsername);
      const decryptedPassword = this.decryptData(savedPassword);
      this.loginForm.patchValue({
        email: decryptedUsername,
        password: decryptedPassword,
        rememberMe: true
      });
    }
  }

  onSubmit() {
    if (this.loginForm.valid) {
      const formData = this.loginForm.value;
      const loginModel = {
        email: formData.email,
        password: formData.password,
        loginFrom: 'web'
      };

      if (this.loginForm.value.rememberMe) {
        const encryptedEmail = this.encryptData(formData.email);
        const encryptedPassword = this.encryptData(formData.password);
        this._localStorageService.setItem(LocalStorageKey.EMAIL, encryptedEmail);
        this._localStorageService.setItem(LocalStorageKey.PASSWORD, encryptedPassword);
      } else {
        // Clear any stored credentials
        this._localStorageService.removeItem(LocalStorageKey.EMAIL);
        this._localStorageService.removeItem(LocalStorageKey.PASSWORD);
      }
      this._authService.loginUser(loginModel).subscribe({
        next: (response: any) => {
          this.accessToken = response.data;
          this._authService.setToken(this.accessToken.token);
          const decodedToken = this._jwtHelper.decodeToken(this.accessToken.token);
          if (decodedToken.token?.userType === userTypes.SUPER_ADMIN || decodedToken.token?.userType === userTypes.AGENT) {
            this._router.navigate(['super-admin']);
          } else {
            let url = 'dashboard';
            this._localStorageService.setItem(LocalStorageKey.IS_EXPIRE_PLAN, response.data.isExpiredPlan ? response.data.isExpiredPlan : null);
            if (response.data.isExpiredPlan) {
              url = '/plan/upgrade-plan';
            }
            this._router.navigate([url]).then(() => {});
            this._socketService.initSocket();
            this._firebaseUtilityService.logLoginEvent();
          }
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      markFormGroupTouched(this.loginForm);
    }
  }

  showForgotPasswordDialog(event: any) {
    if (event.status == 'true') {
      this.displayForgotPasswordDialog = true;
      this.dialogHeader = event.message;
    } else if (event.status == 'close') {
      this.displayForgotPasswordDialog = false;
      this.dialogHeader = '';
    }
  }

  onDialogHide() {
    this.displayForgotPasswordDialog = false;
    this.dialogHeader = '';
  }

  encryptData(data: string): string {
    try {
      return CryptoJS.AES.encrypt(data, this.key).toString();
    } catch (e) {
      console.error(e);
      return '';
    }
  }

  decryptData(data: string): string {
    try {
      const bytes = CryptoJS.AES.decrypt(data, this.key);
      return bytes.toString(CryptoJS.enc.Utf8);
    } catch (e) {
      console.error(e);
      return '';
    }
  }

  getLoginFormControls(controlName: string): FormControl {
    return this.loginForm.get(controlName)! as FormControl;
  }
}

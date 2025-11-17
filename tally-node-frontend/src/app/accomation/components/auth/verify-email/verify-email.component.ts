import { Component, inject } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../../shared/services/auth.service';
import { DynamicDialogRef } from 'primeng/dynamicdialog';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { CardModule } from 'primeng/card';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { FirebaseUtilityService } from '../../../../shared/utilities/firebase.utility.service';
import { TableInputComponent } from '../../../../shared/components/table-input/table-input.component';
import { CheckboxModule } from 'primeng/checkbox';

@Component({
  selector: 'app-verify-email',
  imports: [CardModule, ReactiveFormsModule, CommonModule, InputComponent, InputTextModule, IconFieldModule, InputIconModule, ButtonComponent, CheckboxModule],
  templateUrl: './verify-email.component.html',
  styleUrl: './verify-email.component.scss'
})
export class VerifyEmailComponent {
  emailForm!: FormGroup;
  otpForm!: FormGroup;

  isEmailLocked: boolean = true;
  formdata: any;
  modalName: string = 'email';
  emailResponseData: any;
  isLoading = false;
  buttonType = EButtonType;

  _fb = inject(FormBuilder);
  _ref = inject(DynamicDialogRef);
  _authService = inject(AuthService);
  _messageHandlerService = inject(MessageHandlerService);
  _firebaseUtilityService = inject(FirebaseUtilityService);

  ngOnInit() {
    this.formdata = this._authService.getStoredData();
    const email = this.formdata?.leadsResponseData?.email || '';

    this.emailForm = this._fb.group({
      email: [{ value: email, disabled: true }, [Validators.required, Validators.email]],
      termsAndConditions: [false, [Validators.requiredTrue]] // Add this line
    });

    this.otpForm = this._fb.group({
      otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
    });
  }

  onEmailSubmit() {
    this.toggleEmailControl(true);

    if (this.emailForm.valid) {
      this.isLoading = true;
      const body = {
        email: this.emailForm.value.email,
        leadId: this.formdata.leadsResponseData.id
      };
      this.sendOtp(body);
    } else {
      markFormGroupTouched(this.emailForm);
    }

    this.toggleEmailControl(false);
  }

  onOTPSubmit() {
    if (this.otpForm.valid) {
      this.isLoading = true;
      const body = {
        otp: this.otpForm.value.otp,
        email: this.formdata.leadsResponseData.email,
        leadId: this.formdata.leadsResponseData.id,
        number: this.formdata.leadsResponseData.number,
        name: this.formdata.leadsResponseData.name,
        planId: this.formdata.planId,
        userTypeId: this.formdata.leadsResponseData.userTypeId.id,
        code: this.formdata.code
      };

      this._authService.registerUser(body).subscribe({
        next: (response: any) => {
          this.handleSuccess(response);
          this._authService.clearStorageData();
          this._authService.setToken(response.data.token);
          this._firebaseUtilityService.logSignupEvent();
          this._ref.close(true);
        },
        error: (error) => this.handleError(error)
      });
    } else {
      markFormGroupTouched(this.otpForm);
    }
  }

  onResendClick() {
    this.isLoading = true;
    const body = {
      email: this.formdata.leadsResponseData.email,
      leadId: this.formdata.leadsResponseData.id
    };

    this.sendOtp(body);
  }

  toggleEmailLock() {
    this.isEmailLocked = !this.isEmailLocked;
    this.toggleEmailControl(!this.isEmailLocked);
  }

  sendOtp(body: any) {
    this._authService.sendOtp(body).subscribe({
      next: (response: any) => this.handleOtpSuccess(response, body.email),
      error: (error) => this.handleError(error)
    });
  }

  onCancelClick() {
    this._ref.close();
  }

  private toggleEmailControl(enable: boolean) {
    if (enable) {
      this.emailForm.get('email')?.enable();
    } else {
      this.emailForm.get('email')?.disable();
    }
  }

  private handleOtpSuccess(response: any, email: string) {
    this.isLoading = false;
    this.formdata.leadsResponseData.email = email;
    this.modalName = 'otp';
    this.emailResponseData = response.otp;
    this._messageHandlerService.handleSuccess(response.message);
  }

  private handleSuccess(response: any) {
    this.isLoading = false;
    this.emailResponseData = response.otp;
    this._messageHandlerService.handleSuccess(response.message);
  }

  private handleError(error: any) {
    this.isLoading = false;
    this._messageHandlerService.handleError(error);
  }

  getOTPFormControls(controlName: string): FormControl {
    return this.otpForm.get(controlName)! as FormControl;
  }
}

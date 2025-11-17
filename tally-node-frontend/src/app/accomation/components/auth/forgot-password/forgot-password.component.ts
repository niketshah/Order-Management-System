import { Component, EventEmitter, inject, OnDestroy, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CardModule } from 'primeng/card';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { AuthService } from '../../../../shared/services/auth.service';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';

@Component({
  selector: 'app-forgot-password',
  imports: [CardModule, ReactiveFormsModule, InputComponent, ButtonComponent],
  templateUrl: './forgot-password.component.html',
  styleUrl: './forgot-password.component.scss'
})
export class ForgotPasswordComponent implements OnInit, OnDestroy {
  @Output() submit = new EventEmitter<{ status: string; message: string }>();

  _fb = inject(FormBuilder);
  _authService = inject(AuthService);
  _messageHandlerService = inject(MessageHandlerService);

  emailForm!: FormGroup;
  otpForm!: FormGroup;
  passwordForm!: FormGroup;

  modalName: string = '';
  isLoading = false;
  activeIndex: number = 0;
  buttonType = EButtonType;
  resendClick: boolean = false;

  ngOnInit() {
    this.initForm();
  }

  private initForm() {
    this.emailForm = this._fb.group({
      email: [{ value: '', disabled: false }, [Validators.required, Validators.email]]
    });

    this.otpForm = this._fb.group({
      otp: ['', [Validators.required, Validators.pattern(/^\d{6}$/)]]
    });

    this.passwordForm = this._fb.group(
      {
        newPassword: ['', [Validators.required]],
        oldPassword: ['', [Validators.required]]
      },
      { validators: this.passwordMatchValidator }
    );
  }

  passwordMatchValidator(control: AbstractControl) {
    const newPassword = control.get('newPassword')?.value;
    const oldPassword = control.get('oldPassword')?.value;

    if (newPassword !== oldPassword) {
      control.get('oldPassword')?.setErrors({ passwordMismatch: true });
    } else {
      control.get('oldPassword')?.setErrors(null);
    }
  }

  onClose() {
    this.activeIndex = 0;
    this.submit.emit({ status: 'close', message: '' });
    this.ngOnDestroy();
  }

  onEmailSubmit() {
    if (this.emailForm.valid) {
      this.isLoading = true;
      const body = {
        email: this.emailForm.value.email
      };
      this.sendOtp(body);
    } else {
      markFormGroupTouched(this.emailForm);
    }
  }

  onOTPSubmit() {
    if (this.otpForm.valid) {
      this.isLoading = true;
      const body = {
        email: this.emailForm.value.email,
        otp: this.otpForm.value.otp
      };

      this._authService.forgotPasswordVerifyOtp(body).subscribe({
        next: (response: any) => {
          this.handleSuccess(response);
          this.submit.emit({ status: 'true', message: 'Forgot Password' });
        },
        error: (error) => this._messageHandlerService.handleError(error)
      });
    } else {
      markFormGroupTouched(this.otpForm);
    }
  }

  onResendClick() {
    this.otpForm.get('otp')?.setValue('');
    this.resendClick = true;
    this.isLoading = true;
    const body = {
      email: this.emailForm.value.email
    };
    this.sendOtp(body);
  }

  onPasswordSubmit() {
    if (this.passwordForm.valid) {
      this.isLoading = true;
      const body = {
        email: this.emailForm.value.email,
        newPassword: this.passwordForm.value.newPassword,
        otp: this.otpForm.value.otp
      };

      this._authService.forgotPasswordChange(body).subscribe({
        next: (response: any) => {
          this.handleSuccess(response, true);
          this.submit.emit({ status: 'true', message: 'Forgot Password' });
        },
        error: (error) => this._messageHandlerService.handleError(error)
      });
    } else {
      markFormGroupTouched(this.passwordForm);
    }
  }

  sendOtp(body: { email: string }) {
    this._authService.forgotPasswordSendOtp(body).subscribe({
      next: (response: any) => this.handleSuccess(response),
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  private handleSuccess(response: any, otpSubmitted?: boolean) {
    if (!this.resendClick) {
      this.activeIndex++;
      this.submit.emit({ status: 'true', message: 'OTP' });
    } else {
      this.resendClick = false;
    }
    this.isLoading = false;
    this._messageHandlerService.handleSuccess(response.message);
  }

  private resetForms() {
    this.emailForm.reset();
    this.otpForm.reset();
    this.passwordForm.reset();
    this.modalName = '';
    this.isLoading = false;
    this.activeIndex = 0;
    this.resendClick = false;
  }

  ngOnDestroy(): void {
    this.resetForms();
  }
  getEmailFormControls(controlName: string): FormControl {
    return this.emailForm.get(controlName)! as FormControl;
  }
  getOTPFormControls(controlName: string): FormControl {
    return this.otpForm.get(controlName)! as FormControl;
  }
  getPasswordFormControls(controlName: string): FormControl {
    return this.passwordForm.get(controlName)! as FormControl;
  }
}

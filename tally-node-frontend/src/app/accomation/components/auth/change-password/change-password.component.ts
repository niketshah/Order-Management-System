import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { MessageService } from 'primeng/api';
import { AuthService } from '../../../../shared/services/auth.service';
import { Router } from '@angular/router';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';

@Component({
  selector: 'app-change-password',
  imports: [CommonModule, ReactiveFormsModule, InputTextModule, PasswordModule, InputComponent, ButtonComponent],
  templateUrl: './change-password.component.html',
  styleUrl: './change-password.component.scss'
})
export class ChangePasswordComponent implements OnInit {
  @Output() onClose: EventEmitter<void> = new EventEmitter();

  _router = inject(Router);
  _fb = inject(FormBuilder);
  _authService = inject(AuthService);
  _messageService = inject(MessageService);
  _messageHandlerService = inject(MessageHandlerService);

  changePasswordForm!: FormGroup;

  buttonType = EButtonType;

  ngOnInit(): void {
    this.initForm();
  }

  getChangePasswordFormControls(controlName: string): FormControl {
    return this.changePasswordForm.get(controlName)! as FormControl;
  }

  initForm() {
    this.changePasswordForm = this._fb.group(
      {
        oldPassword: ['', Validators.required],
        newPassword: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', Validators.required]
      },
      { validators: this.passwordMatchValidator }
    );
  }

  onSubmit() {
    if (this.changePasswordForm.valid) {
      const formData = this.changePasswordForm.value;
      const changePasswordModel = {
        oldPassword: formData.oldPassword,
        newPassword: formData.newPassword
      };

      this._authService.changePassword(changePasswordModel).subscribe({
        next: (response: any) => {
          this._messageHandlerService.handleSuccess(response.message);
          sessionStorage.clear();
          this._authService.clearStorageData();
          setTimeout(() => {
            this._router.navigate(['/']).then(() => {
              this.changePasswordForm.reset();
              this.onClose.emit();
            });
          }, 300);
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      markFormGroupTouched(this.changePasswordForm);
    }
  }

  passwordMatchValidator(control: AbstractControl) {
    const newPassword = control.get('newPassword')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;

    if (newPassword !== confirmPassword) {
      control.get('confirmPassword')?.setErrors({ passwordMismatch: true });
    } else {
      control.get('confirmPassword')?.setErrors(null);
    }
  }

  onCloseDialog() {
    this.onClose.emit();
  }
}

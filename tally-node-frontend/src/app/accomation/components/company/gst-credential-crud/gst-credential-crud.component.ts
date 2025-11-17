import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { CompanyService } from '../../../services/company.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { EButtonType } from '../../../../shared/models/button.model';
import { IGstCredentialModel, IGstCredentialModelForm } from '../../../../shared/models/company.model';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { DialogModule } from 'primeng/dialog';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { InputComponent } from '../../../../shared/components/input/input.component';

@Component({
  selector: 'app-gst-credential-crud',
  imports: [DialogModule, ReactiveFormsModule, ButtonComponent, InputComponent],
  templateUrl: './gst-credential-crud.component.html',
  styleUrl: './gst-credential-crud.component.scss'
})
export class GstCredentialCrudComponent implements OnInit {
  @Input({ required: true }) companyId!: number;
  @Output() onPopupClose: EventEmitter<void> = new EventEmitter();

  _fb = inject(FormBuilder);
  _companyService = inject(CompanyService);
  _messageHandlerService = inject(MessageHandlerService);

  gstCredentialDialog: boolean = true;
  gstCredentialForm!: FormGroup<IGstCredentialModelForm>;
  buttonType = EButtonType;

  ngOnInit(): void {
    this.gstCredentialForm = this._fb.group<IGstCredentialModelForm>({
      eWayUserName: this._fb.control(null),
      eWayPassword: this._fb.control(null),
      eInvUserName: this._fb.control(null),
      eInvPassword: this._fb.control(null),
      eWayAppId: this._fb.control(null),
      eWayAppIdSecret: this._fb.control(null),
      eInvAppId: this._fb.control(null),
      eInvAppIdSecret: this._fb.control(null),
      companyId: this._fb.control(this.companyId)
    });
    this.getGstCredential();
  }

  getFormControls(controlName: keyof IGstCredentialModel): FormControl {
    return this.gstCredentialForm.get(controlName)! as FormControl;
  }

  getGstCredential() {
    this._companyService.getGstCredential(this.companyId).subscribe({
      next: (response) => {
        this.gstCredentialForm.patchValue(response.data);
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  onSubmit() {
    if (this.gstCredentialForm.valid) {
      this._companyService.addGstCredential(this.gstCredentialForm.getRawValue()).subscribe({
        next: (response) => {
          this._messageHandlerService.handleSuccess(response.message);
          this.onPopupHide();
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      markFormGroupTouched(this.gstCredentialForm);
    }
  }

  onPopupHide() {
    this.gstCredentialDialog = false;
    this.onPopupClose.emit();
  }
}

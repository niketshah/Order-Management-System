import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { DialogModule } from 'primeng/dialog';
import { FloatLabelModule } from 'primeng/floatlabel';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ICompanyConfigForm } from '../../../../shared/models/company.model';
import { CompanyService } from '../../../services/company.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { PanelModule } from 'primeng/panel';
import { RadioButtonModule } from 'primeng/radiobutton';
import { SelectButtonModule } from 'primeng/selectbutton';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { InputComponent } from '../../../../shared/components/input/input.component';

@Component({
  selector: 'app-company-config',
  imports: [DialogModule, FloatLabelModule, ReactiveFormsModule, PanelModule, RadioButtonModule, SelectButtonModule, ButtonComponent, InputComponent],
  templateUrl: './company-config.component.html',
  styleUrl: './company-config.component.scss'
})
export class CompanyConfigComponent implements OnInit {
  @Input({ required: true }) companyId!: number;
  @Output() onPopupClose: EventEmitter<void> = new EventEmitter();

  _fb = inject(FormBuilder);
  _companyService = inject(CompanyService);
  _messageHandlerService = inject(MessageHandlerService);

  companyConfigDialog: boolean = true;
  companyConfigForm!: FormGroup<ICompanyConfigForm>;
  buttonType = EButtonType;

  eInvoiceFormatData: { name: string; key: string }[] = [
    { name: 'Format 1', key: 'Format_4_eInvoice' },
    { name: 'Format 2', key: 'Format_5_eInvoice' }
  ];

  letterHeadOptions: { label: string; value: boolean }[] = [
    { label: 'Off', value: false },
    { label: 'On', value: true }
  ];

  ngOnInit(): void {
    this.companyConfigForm = this._fb.group<ICompanyConfigForm>({
      eInvoiceFileFormat: this._fb.control(null, Validators.required),
      letterHead: this._fb.control(false),
      acHolderName: this._fb.control(null),
      bankName: this._fb.control(null),
      accountNo: this._fb.control(null),
      branchName: this._fb.control(null),
      branchIfsc: this._fb.control(null),
      companyId: this._fb.control(this.companyId)
    });
    this.getCompanyConfig();
  }

  getCompanyConfig() {
    this._companyService.getCompanyConfig(this.companyId).subscribe({
      next: (response) => {
        this.companyConfigForm.patchValue({ ...response.data, letterHead: response.data.letterHead || false });
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  viewFormat(key: string) {
    let pdfUrl: string = key == 'Format_4_eInvoice' ? 'assets/accomation/pdf/Sample_Format_4_eInvoice.pdf' : 'assets/accomation/pdf/Sample_Format_5_eInvoice.pdf';
    window.open(pdfUrl, '_blank');
  }

  onSubmit() {
    if (this.companyConfigForm.valid) {
      this._companyService.addCompanyConfig(this.companyConfigForm.getRawValue()).subscribe({
        next: (response) => {
          this._messageHandlerService.handleSuccess(response.message);
          this.onPopupHide();
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      markFormGroupTouched(this.companyConfigForm);
    }
  }

  getFormControls(controlName: keyof ICompanyConfigForm): FormControl {
    return this.companyConfigForm.get(controlName)! as FormControl;
  }

  onPopupHide() {
    this.companyConfigDialog = false;
    this.onPopupClose.emit();
  }
}

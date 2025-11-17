import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { FormGroup, FormBuilder, Validators, ReactiveFormsModule, ValueChangeEvent } from '@angular/forms';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { MultiSelectModule } from 'primeng/multiselect';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { Router } from '@angular/router';
import { AccountantService } from '../../../services/accountant.service';
import { AddAccountantModel } from '../../../../shared/models/accountant.model';
import { CompanyService } from '../../../services/company.service';
import { EditInfo, ReceivedData, UpdateBusinessUserModel } from '../../../../shared/models/bussiness.model';
import { DialogModule } from 'primeng/dialog';
import { LocalStorageKey } from '../../../../shared/constant/localStorageKey.constant';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { emailNotAllowed } from '../../../validator/emai-not-allowed.validator';

@Component({
  selector: 'app-add-accountant',
  templateUrl: './add-accountant.component.html',
  styleUrl: './add-accountant.component.scss',
  imports: [MultiSelectModule, DialogModule, ReactiveFormsModule, FloatLabelModule, PasswordModule, InputTextModule, ButtonComponent]
})
export class AddAccountantComponent {
  @Input() activeIndex!: number;
  @Output() submit: EventEmitter<number> = new EventEmitter<number>();
  @Output() skipMessage = new EventEmitter<string>();

  receivedData: ReceivedData<EditInfo> = {
    isEdit: false,
    editInfo: null
  };

  @Input()
  set editData(editData: any) {
    this.receivedData = editData;
  }

  addAccountantForm!: FormGroup;
  buttonType = EButtonType;
  companyData: any[] = [];

  companies: any[] = [];
  isSetUpGuide: boolean = false;

  _router = inject(Router);
  _fb = inject(FormBuilder);
  _companyService = inject(CompanyService);
  _accountantService = inject(AccountantService);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);

  ngOnInit(): void {
    this.initForms();
    this.getCompanyData();
    this.checkDashboardRoute();
  }

  checkDashboardRoute() {
    this.isSetUpGuide = this._router.url === '/dashboard' ? true : false;
  }

  onSubmit() {
    if (this.addAccountantForm.valid) {
      const formData = this.addAccountantForm.getRawValue();
      const companyIdArray = formData.allocateCompany.map((e: any) => e.id);

      if (this.receivedData.isEdit) {
        let removed = this.companies.filter((company) => !companyIdArray.includes(company.id)).map((company) => company.id);

        let companyIds = this.companies.map((company) => company.id);

        let missingIds = companyIdArray.filter((id: any) => !companyIds.includes(id));

        const updateBody: UpdateBusinessUserModel = {
          name: formData.name,
          number: formData.number,
          email: formData.email,
          addCompany: missingIds,
          removeCompany: removed
        };

        this._accountantService.updateAccount(this.receivedData?.editInfo?.id, updateBody).subscribe({
          next: (response: any) => {
            this._messageHandlerService.handleSuccess(response.message);
            this.submit.emit(-1);
          },
          error: (error) => {
            this._messageHandlerService.handleError(error);
          }
        });
      } else {
        const body: AddAccountantModel = {
          name: formData.name,
          number: formData.number,
          email: formData.email,
          companyId: companyIdArray,
          organizationId: Number(this._localStorageService.getOrganizationId())
        };

        this._accountantService.addAccountant(body).subscribe({
          next: (response: any) => {
            this._messageHandlerService.handleSuccess(response.message);
            if (this._router.url === '/dashboard') {
              this.submit.emit(this.activeIndex);
            } else {
              this.submit.emit(-1);
            }
            this.addAccountantForm.reset();
          },
          error: (error) => {
            this._messageHandlerService.handleError(error);
          }
        });
      }
    } else {
      markFormGroupTouched(this.addAccountantForm);
    }
  }

  getCompanyData() {
    this._companyService.getCompanyData('').subscribe({
      next: (response: any) => {
        this.companyData = response.data;

        if (this.receivedData.isEdit) {
          this.setFormData();
        }
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  setFormData() {
    if (this.receivedData.isEdit) {
      this.companies = this.companyData.filter((e) => this.receivedData?.editInfo?.userCompany?.some((e1: any) => e.id == e1.companyId.id));

      this.addAccountantForm.patchValue({
        name: this.receivedData?.editInfo?.displayName,
        number: this.receivedData?.editInfo?.number,
        email: this.receivedData?.editInfo?.email,
        allocateCompany: this.companies
      });
    }
  }

  private initForms() {
    this.addAccountantForm = this._fb.group({
      name: [null, [Validators.required, Validators.pattern(/^(?!\s*$).+/), emailNotAllowed]],
      number: [null, [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      email: [{ value: null, disabled: this.receivedData?.isEdit }, [Validators.required, Validators.email]],
      allocateCompany: [null, Validators.required]
    });
  }
  onSkipClick() {
    this.submit.emit(this.activeIndex + 1);
    this.skipMessage.emit('You have skipped this step. Please proceed to the next one.');
  }
}

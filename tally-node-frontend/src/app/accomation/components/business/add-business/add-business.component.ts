import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { MultiSelectModule } from 'primeng/multiselect';
import { PasswordModule } from 'primeng/password';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { Router } from '@angular/router';
import { BusinessService } from '../../../services/business.service';
import { MessageService } from 'primeng/api';
import { AddBusinessUserModel, IReceivedBusinessUseData, UpdateBusinessUserModel } from '../../../../shared/models/bussiness.model';
import { CompanyService } from '../../../services/company.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { emailNotAllowed } from '../../../validator/emai-not-allowed.validator';

@Component({
  selector: 'app-add-business',
  templateUrl: './add-business.component.html',
  styleUrl: './add-business.component.scss',
  imports: [MultiSelectModule, ReactiveFormsModule, FloatLabelModule, InputTextModule, PasswordModule, ButtonComponent]
})
export class AddBusinessComponent {
  @Input() activeIndex!: number;
  @Output() submit: EventEmitter<number> = new EventEmitter<number>();
  @Output() skipMessage = new EventEmitter<string>();

  receivedData: IReceivedBusinessUseData = {
    isEdit: false,
    editInfo: {
      id: 0,
      displayName: '',
      number: '',
      email: '',
      userCompany: [],
      removeCompany: []
    }
  };

  @Input()
  set editData(editData: any) {
    this.receivedData = editData;
  }
  addBusinessForm!: FormGroup;
  companyData: any[] = [];
  buttonType = EButtonType;
  companies: any[] = [];

  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly businessService = inject(BusinessService);
  private readonly messageService = inject(MessageService);
  private readonly companyService = inject(CompanyService);
  isSetUpGuide = this.router.url === '/dashboard' ? true : false;
  ngOnInit(): void {
    this.initForms();
    this.getCompanyData();
    this.resetForm();
    this.checkDashboardRoute();
  }

  checkDashboardRoute() {
    this.isSetUpGuide = this.router.url === '/dashboard' ? true : false;
  }

  onSubmit() {
    if (this.addBusinessForm.valid) {
      const formData = this.addBusinessForm.getRawValue();
      const companyIdArray = formData.allocateCompany.map((e: any) => e.id);

      const body: AddBusinessUserModel = {
        name: formData.name,
        number: formData.number,
        email: formData.email,
        companyId: companyIdArray
      };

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

        this.businessService.updateBusiness(this.receivedData?.editInfo?.id, updateBody).subscribe({
          next: (response: any) => {
            this.handleSuccess(response.message);
            this.submit.emit(-1);
            this.receivedData.isEdit = false;
          },
          error: (error) => {
            this.handleError(error);
          }
        });
      } else {
        this.businessService.postBusiness(body).subscribe({
          next: (response: any) => {
            this.handleSuccess(response.message);
            if (this.router.url === '/dashboard') {
              this.submit.emit(this.activeIndex);
            } else {
              this.submit.emit(-1);
            }
          },
          error: (error) => {
            this.handleError(error);
          }
        });
      }
    } else {
      markFormGroupTouched(this.addBusinessForm);
    }
  }

  private initForms() {
    this.addBusinessForm = this.fb.group({
      name: [null, [Validators.required, Validators.pattern(/^(?!\s*$).+/), emailNotAllowed]],
      number: [null, [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      email: [{ value: null, disabled: this.receivedData?.isEdit }, [Validators.required, Validators.email]],
      allocateCompany: [null, Validators.required]
    });
  }

  private resetForm() {
    this.addBusinessForm.reset();
    this.addBusinessForm.markAsUntouched();
    this.addBusinessForm.markAsPristine();
  }
  getCompanyData() {
    this.companyService.getCompanyData('').subscribe({
      next: (response: any) => {
        this.companyData = response.data;

        if (this.receivedData.isEdit) {
          this.setFormData();
        }
      },
      error: (error) => this.handleError(error)
    });
  }

  setFormData() {
    if (this.receivedData.isEdit) {
      this.companies = this.companyData.filter((e) => this.receivedData?.editInfo?.userCompany.some((e1: any) => e.id == e1.companyId.id));

      this.addBusinessForm.patchValue({
        name: this.receivedData?.editInfo?.displayName,
        number: this.receivedData?.editInfo?.number,
        email: this.receivedData?.editInfo?.email,
        allocateCompany: this.companies
      });
    }
  }

  onSkipClick() {
    this.submit.emit(this.activeIndex + 1);
    this.skipMessage.emit('You have skipped this step. Please proceed to the next one.');
  }

  handleError(error: any) {
    const errorMessage = error.error?.message || 'Something Went Wrong. Please contact your administrator';
    this.messageService.add({
      severity: 'error',
      summary: 'Rejected',
      detail: errorMessage,
      life: 3000
    });
  }

  handleSuccess(response: any) {
    this.messageService.add({
      severity: 'info',
      summary: 'Successful',
      detail: response,
      life: 3000
    });
  }
}

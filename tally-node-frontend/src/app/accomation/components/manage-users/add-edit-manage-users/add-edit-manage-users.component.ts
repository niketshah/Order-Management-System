import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { DialogModule } from 'primeng/dialog';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { MultiSelectModule } from 'primeng/multiselect';
import { PasswordModule } from 'primeng/password';
import { ReceivedData, EditInfo, IManageUsersEditInfo, UpdateBusinessUserModel } from '../../../../shared/models/bussiness.model';
import { EButtonType } from '../../../../shared/models/button.model';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { AccountantService } from '../../../services/accountant.service';
import { CompanyService } from '../../../services/company.service';
import { IManageUserForm } from '../../../../shared/models/manage-users.model';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';
import { ICompany } from '../../../../shared/models/common.model';
import { TreeTableModule } from 'primeng/treetable';
import { RoleService } from '../../../services/role.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { ManageUsersService } from '../../../services/manage-users.service';

@Component({
  selector: 'app-add-edit-manage-users',
  imports: [
    MultiSelectModule,
    DialogModule,
    ReactiveFormsModule,
    FloatLabelModule,
    PasswordModule,
    InputTextModule,
    InputComponent,
    InputSelectComponent,
    TreeTableModule,
    ButtonComponent
  ],
  templateUrl: './add-edit-manage-users.component.html',
  styleUrl: './add-edit-manage-users.component.scss'
})
export class AddEditManageUsersComponent {
  @Input() activeIndex!: number;
  @Output() submit: EventEmitter<number> = new EventEmitter<number>();

  receivedData: ReceivedData<IManageUsersEditInfo> = {
    isEdit: false,
    editInfo: null
  };

  @Input()
  set editData(editData: any) {
    this.receivedData = editData;
  }

  buttonType = EButtonType;

  companyData: ICompany[] = [];
  roleData: { name: string; id: number }[] = [];

  _router = inject(Router);
  _fb = inject(FormBuilder);
  _roleService = inject(RoleService);
  _companyService = inject(CompanyService);
  _accountantService = inject(AccountantService);
  _manageUsersService = inject(ManageUsersService);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);

  addManageUserForm: FormGroup<IManageUserForm> = this._fb.group<IManageUserForm>({
    name: this._fb.control(null, Validators.required),
    number: this._fb.control(null, Validators.required),
    email: this._fb.control(null, Validators.required),
    companyId: this._fb.control(null, Validators.required),
    roleId: this._fb.control(null, Validators.required)
  });

  ngOnInit(): void {
    this.getRole();
    this.getCompanyData();
  }

  getFormControls(controlName: keyof IManageUserForm): FormControl {
    return this.addManageUserForm.get(controlName) as FormControl;
  }

  getRole() {
    const params = `?showDefaultUserRoles=${true}`;
    this._roleService.getRole(params).subscribe({
      next: (response: any) => {
        if (response.data && Array.isArray(response.data)) {
          this.roleData = response.data.map((e: any) => ({
            id: e.id,
            name: e.name
          }));
        }
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  onSubmit() {
    if (this.addManageUserForm.valid) {
      if (this.receivedData.isEdit) {
        const companies = this.receivedData?.editInfo?.userCompany.map((x) => x.companyId?.id) as number[];

        const companyIdArray = this.addManageUserForm.controls.companyId.value as number[];

        let removed = companies.filter((company) => !companyIdArray.includes(company)).map((company) => company);

        let companyIds = companies.map((company) => company);

        let missingIds = companyIdArray.filter((id: any) => !companyIds.includes(id));

        const formValue = this.addManageUserForm.getRawValue();
        const updateBody: UpdateBusinessUserModel = {
          name: formValue.name ?? '',
          number: formValue.number ?? '',
          email: formValue.email ?? '',
          addCompany: missingIds,
          removeCompany: removed
        };

        this._accountantService.updateAccount(this.receivedData.editInfo?.id, updateBody).subscribe({
          next: ({ message }) => {
            this._messageHandlerService.handleSuccess(message);
            this.submit.emit();
          },
          error: (err) => {
            this._messageHandlerService.handleError(err);
          }
        });
      } else {
        this._manageUsersService.addUsers(this.addManageUserForm.getRawValue()).subscribe({
          next: ({ message }) => {
            this._messageHandlerService.handleSuccess(message);
            this.submit.emit();
          },
          error: (err) => {
            this._messageHandlerService.handleError(err);
          }
        });
      }
    } else {
      markFormGroupTouched(this.addManageUserForm);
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
      const companyId = this.receivedData?.editInfo?.userCompany.map((x) => x.companyId?.id);

      this.addManageUserForm.patchValue({
        name: this.receivedData?.editInfo?.displayName,
        number: this.receivedData?.editInfo?.number,
        email: this.receivedData?.editInfo?.email,
        companyId: companyId,
        roleId: this.receivedData?.editInfo?.userRoles[0]?.roleId?.id
      });
    }
  }
}

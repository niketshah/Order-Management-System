import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { ModalData } from '../../../../shared/models/common.model';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { IAdminUserCreateForm, IUserTypes } from '../../../../shared/models/adminUser.model';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';
import { IAdminRoles } from '../../../../shared/models/adminRoles.model';
import { AdminRolesService } from '../../../services/admin-roles.service';
import { AdminUsersService } from '../../../services/admin-users.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';

@Component({
  selector: 'app-add-edit-admin-user',
  imports: [ReactiveFormsModule, InputComponent, ButtonComponent, InputSelectComponent],
  templateUrl: './add-edit-admin-user.component.html',
  styleUrl: './add-edit-admin-user.component.scss'
})
export class AddEditAdminUserComponent {
  @Input({ required: true }) modalData!: ModalData<any>;
  @Output() onClose: EventEmitter<void> = new EventEmitter();
  buttonType = EButtonType;
  _fb = inject(FormBuilder);
  _adminRolesService = inject(AdminRolesService);
  _adminUserService = inject(AdminUsersService);
  _messageHandler = inject(MessageHandlerService);
  allRoleType: IAdminRoles[] = [];
  allUserType: IUserTypes[] = [];

  adminUserForm = this._fb.group<IAdminUserCreateForm>({
    id: this._fb.control(null),
    name: this._fb.control(null, Validators.required),
    email: this._fb.control(null, [Validators.required, Validators.email]),
    number: this._fb.control(null, Validators.required),
    role: this._fb.control(null, Validators.required),
    userType: this._fb.control(null, Validators.required)
  });

  ngOnInit() {
    const roles$ = this._adminRolesService.getRolesToCreateAdminUser();
    const userTypes$ = this._adminUserService.getAdminUserTypes();

    roles$.subscribe({
      next: (res) => (this.allRoleType = res.data),
      error: (err) => this._messageHandler.handleError(err)
    });

    userTypes$.subscribe({
      next: (res) => (this.allUserType = res.data),
      error: (err) => this._messageHandler.handleError(err)
    });
    if ((this.modalData.mode === 'edit' || this.modalData.mode === 'view') && this.modalData?.editInfo?.id) {
      this._adminUserService.getAdminUser(this.modalData.editInfo.id).subscribe({
        next: ({ data }) => {
          console.log(this.modalData);
          this.patchForm(data, this.modalData.mode == 'view');
        },
        error: (error) => this._messageHandler.handleError(error)
      });
    }
  }

  onSubmit() {
    if (!this.adminUserForm.invalid) {
      const payload = this.adminUserForm.getRawValue();
      payload.number = payload.number?.toString() ?? '';
      if (this.modalData.editInfo?.id) {
        this._adminUserService.updateAdminUser(payload).subscribe({
          next: ({ message }) => {
            this._messageHandler.handleSuccess(message);
            this.onClose.emit();
          },
          error: (error) => {
            this._messageHandler.handleError(error);
          }
        });
      } else {
        this._adminUserService.createAdminUser(payload).subscribe({
          next: ({ message }) => {
            this._messageHandler.handleSuccess(message);
            this.onClose.emit();
          },
          error: (error) => {
            this._messageHandler.handleError(error);
          }
        });
      }
    } else {
      this.adminUserForm.markAllAsTouched();
    }
  }

  getControlName(name: keyof IAdminUserCreateForm): FormControl {
    return this.adminUserForm.get(name) as FormControl;
  }

  patchForm(value: any, readOnly: boolean) {
    if (readOnly) {
      this.adminUserForm.disable();
    }
    this.adminUserForm.patchValue({ ...value, name: value.displayName });
  }
}

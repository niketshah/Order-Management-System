import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { ModalData } from '../../../../shared/models/common.model';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { EButtonType } from '../../../../shared/models/button.model';
import { AdminRolesService } from '../../../services/admin-roles.service';
import {
  IAdminCreateRolePayload,
  IAdminModulePermission,
  IAdminModulePermissionFormGroup,
  IAdminOperationForm,
  IAdminPermissionsFormGroup,
  IAdminPermissionsList,
  IAdminRoles
} from '../../../../shared/models/adminRoles.model';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { TitleCasePipe } from '@angular/common';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { of, switchMap, tap } from 'rxjs';

@Component({
  selector: 'app-add-edit-admin-roles',
  imports: [FormsModule, ButtonComponent, ReactiveFormsModule, InputComponent, TitleCasePipe],
  templateUrl: './add-edit-admin-roles.component.html',
  styleUrl: './add-edit-admin-roles.component.scss'
})
export class AddEditAdminRolesComponent {
  @Input({ required: true }) modalData!: ModalData<IAdminRoles>;
  @Output() onClose: EventEmitter<void> = new EventEmitter();
  _fb = inject(FormBuilder);
  RoleToEdit: { name: string } = { name: '' };
  _messageHandler = inject(MessageHandlerService);
  _adminRolesService = inject(AdminRolesService);
  buttonType = EButtonType;
  permissionsMaster: IAdminPermissionsList = [];

  permissionForm: FormGroup<IAdminPermissionsFormGroup> = this._fb.group<IAdminPermissionsFormGroup>({
    roleName: this._fb.control(null, Validators.required),
    modules: this._fb.array<FormGroup<IAdminModulePermissionFormGroup>>([])
  });
  ngOnInit() {
    this.inItPermissions();
  }

  patchForm(value: IAdminRoles, readOnly: boolean) {
    if (readOnly) {
      this.permissionForm.disable();
    }

    const permissionsFormArray = this.permissionForm.controls.modules;
    const responseMap = new Map(value.permissions.map((item) => [item.module, new Set(item.operations)]));

    const patchedValues = permissionsFormArray.controls.map((moduleGroup) => {
      const moduleName = moduleGroup.controls.module.value ?? '';
      const operationsArray = moduleGroup.controls.operations.controls;

      const updatedOperations = operationsArray.map((opGroup) => {
        const opName = opGroup.controls.name.value ?? '';
        const isSelected = responseMap.get(moduleName)?.has(opName) || false;
        return { name: opName, isSelected };
      });

      return {
        module: moduleName,
        operations: updatedOperations
      };
    });

    this.permissionForm.patchValue({
      roleName: value.name,
      modules: patchedValues
    });
  }

  onSubmit() {
    if (!this.permissionForm.invalid) {
      const values = this.permissionForm.value;
      const selectedPermissions: IAdminModulePermission[] = (values.modules ?? [])
        .map((mod) => {
          const checkedPermissions = (mod.operations ?? [])
            .filter((op) => op.isSelected)
            .map((op) => op.name)
            .filter((name): name is string => !!name);

          return {
            module: mod.module ?? '',
            operations: checkedPermissions
          };
        })
        .filter((mod) => mod.operations.length > 0);

      const payload: IAdminCreateRolePayload = {
        roleName: values.roleName ?? '',
        permissions: selectedPermissions ?? []
      };
      if (this.modalData.editInfo?.id) {
        this._adminRolesService.updateRole(payload, this.modalData.editInfo.id).subscribe({
          next: ({ message }) => {
            this._messageHandler.handleSuccess(message);
            this.onClose.emit();
          },
          error: (error) => {
            this._messageHandler.handleError(error);
          }
        });
      } else {
        this._adminRolesService.createRole(payload).subscribe({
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
      this.permissionForm.markAllAsTouched();
    }
  }

  get modules() {
    return this.permissionForm.controls.modules;
  }

  get roleNameControl() {
    return this.permissionForm.controls.roleName;
  }

  getPermissionsArray(index: number) {
    return this.modules.at(index).controls.operations;
  }

  getPermissions(moduleIndex: number, permissionIndex: number) {
    return this.getPermissionsArray(moduleIndex).at(permissionIndex).controls.isSelected;
  }

  inItPermissions(): void {
    this._adminRolesService
      .getAllPermissions()
      .pipe(
        tap(({ data }) => (this.permissionsMaster = data)),
        tap(() => this.buildPermissionsForm(this.permissionsMaster)),
        switchMap(() => {
          const isEditOrView = ['edit', 'view'].includes(this.modalData.mode);
          const roleId = this.modalData?.editInfo?.id;
          return isEditOrView && roleId ? this._adminRolesService.getRole(roleId) : of(null);
        })
      )
      .subscribe({
        next: (roleResponse) => {
          if (roleResponse) {
            const isViewMode = this.modalData.mode === 'view';
            this.patchForm(roleResponse.data, isViewMode);
          }
        },
        error: (error) => this._messageHandler.handleError(error)
      });
  }

  private buildPermissionsForm(data: any[]): void {
    const modulesArray = this.permissionForm.controls.modules;
    data.forEach((module) => {
      const operationsArray = module.operations.map((operation: string) =>
        this._fb.group<IAdminOperationForm>({
          name: this._fb.control(operation),
          isSelected: this._fb.control(false)
        })
      );

      const permissionsForm = this._fb.group({
        module: [module.module],
        operations: this._fb.array<FormGroup<IAdminOperationForm>>(operationsArray)
      });

      modulesArray.push(permissionsForm);
    });
  }
}

import { Component, EventEmitter, inject, Input, Output, ViewChild } from '@angular/core';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { CommonModule } from '@angular/common';
import { CheckboxModule } from 'primeng/checkbox';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule, NgForm } from '@angular/forms';
import { FloatLabelModule } from 'primeng/floatlabel';
import { ModalData } from '../../../../shared/models/common.model';
import { IRoleModel } from '../../../../shared/models/role.model';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { EditFormValueService } from '../../../../accomation/services/edit-form-value.service';
import { EButtonType } from '../../../../shared/models/button.model';
import { AdminRoleService } from '../../../services/admin-role.service';

@Component({
  selector: 'app-add-edit-role',
  imports: [CommonModule, CheckboxModule, InputTextModule, FormsModule, FloatLabelModule, ButtonComponent],
  templateUrl: './add-edit-role.component.html',
  styleUrl: './add-edit-role.component.scss'
})
export class AddEditRoleComponent {
  @ViewChild('roleForm') roleForm!: NgForm;
  @Output() onClose: EventEmitter<void> = new EventEmitter();
  @Input({ required: true }) modalData!: ModalData<IRoleModel>;

  _router = inject(Router);
  _messageService = inject(MessageService);
  _roleService = inject(AdminRoleService);
  _editFormValue = inject(EditFormValueService);
  _messageHandlerService = inject(MessageHandlerService);

  roleMasterData: any[] = [];
  permissionData: any = [];
  RoleToEdit: IRoleModel | { name: string } = { name: '' };

  formValue: any;

  buttonType = EButtonType;

  showMyContainer: boolean = false;

  ngOnInit(): void {
    this.formValue = this._editFormValue.getData();
    this.getModule();
    if (this.modalData?.editInfo?.id) {
      this.getRole();
    }
  }

  getRole() {
    this._roleService.getRoleByID(this.modalData.editInfo?.id).subscribe({
      next: (res: any) => {
        this.RoleToEdit = res.data.roleInfo;
        this.permissionData = res.data.permissionData;
        this.setRoleMaster();
      },
      error: (err) => {
        this._messageHandlerService.handleError(err);
      }
    });
  }

  private getModule() {
    this._roleService.getModule().subscribe({
      next: (res: any) => {
        this.roleMasterData = res.data;
        this.setRoleMaster();
      },
      error: (err) => {
        this._messageHandlerService.handleError(err);
      }
    });
  }

  getObjectKeys(obj: any): string[] {
    return Object.keys(obj);
  }

  private convertOperationToArray(data: any) {
    return data.map((e: any) => (e.operation.name ? e.operation.name : ''));
  }

  onSubmit() {
    if (!this.roleForm.valid) {
      return;
    }

    const e1: any[] = [];
    this.roleMasterData.forEach((e) => {
      e1.push({
        moduleId: e.id,
        operation: e.Enable ? [e.operation[0].operation.id] : []
      });

      e.childModule.map((item: any) => {
        let data = item.operation.filter((item1: any) => item1.operation && item.newOp[item1.operation.name]).map((item3: any) => item3.operation.id);
        e1.push({
          moduleId: item.id,
          operation: data
        });
      });
    });
    const body = {
      name: this.roleForm.value.roleName,
      rolePermission: e1
    };

    if (this.modalData.mode === 'edit') {
      this.updateRole(body);
    } else {
      this.addRole(body);
    }
  }

  private addRole(body: any) {
    this._roleService.saveRole(body).subscribe({
      next: (response: any) => {
        setTimeout(() => {
          this.onClose.emit();
        }, 1000);
        this._messageHandlerService.handleSuccess(response.message);
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  private updateRole(body: any) {
    this._roleService.updateRole(this.modalData.editInfo?.id, body).subscribe({
      next: (response: any) => {
        setTimeout(() => {
          this.onClose.emit();
        }, 1000);
        this._messageHandlerService.handleSuccess(response.message);
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  operations(parent: any, operation: any, value: any, parentIndex: any, childIndex: any) {
    if (value) {
      this.roleMasterData[parentIndex].Enable = true;
      this.roleMasterData[parentIndex].childModule[childIndex].childModuleCheckbox = true;
      this.roleMasterData[parentIndex].childModule[childIndex].newOp = operation;
    } else {
      for (let key in operation) {
        if (operation.hasOwnProperty(key) && operation[key] === true) return;
      }

      this.roleMasterData[parentIndex].childModule[childIndex].childModuleCheckbox = false;
      this.roleMasterData[parentIndex].childModule[childIndex].newOp = operation;

      for (let e of parent.childModule) {
        if (e.childModuleCheckbox) return;
      }

      this.roleMasterData[parentIndex].Enable = false;
    }
  }

  private setRoleMaster() {
    if (!this.roleMasterData) {
      this.roleMasterData = [];
    }
    if (this.roleMasterData.length === 0) return;
    this.roleMasterData.forEach((item) => {
      let newitem = this.convertOperationToArray(item.operation);
      newitem.forEach((op: any) => {
        item[op] = false;
      });

      item.childModule.forEach((module: any) => {
        module.childModuleCheckbox = false;
        module.newOp = {};
        let newModule = this.convertOperationToArray(module.operation);
        newModule.forEach((op: any) => {
          module.newOp[op] = false;
        });
      });
    });

    if (this.modalData?.mode !== 'add') {
      this.setRoleMasterEdit();
    } else {
      this.showMyContainer = true;
    }
  }

  private setRoleMasterEdit() {
    this.roleMasterData.forEach((role) => {
      let matchingRole = this.permissionData.find((permission: any) => role.id === permission.moduleId);

      if (matchingRole) {
        matchingRole.operation.forEach((matchingRoleItem: any) => {
          if (matchingRoleItem.operationId === 1) {
            role.Enable = true;
          }
        });
        role.childModule.forEach((childModuleItem: any) => {
          childModuleItem.childModuleCheckbox = false;
          let matchingChildModuleItem = matchingRole.childPermission.find((permission: any) => childModuleItem.id === permission.moduleId);
          if (matchingChildModuleItem) {
            childModuleItem.operation.forEach((operationItem: any) => {
              if (operationItem?.operation?.id) {
                let matchingOperationItem = matchingChildModuleItem.operation.find((permission: any) => operationItem.operation.id === permission.operationId);

                if (matchingOperationItem) {
                  operationItem.operation.value = true;
                  childModuleItem.childModuleCheckbox = true;
                } else {
                  operationItem.operation.value = false;
                }
              }
            });
          } else {
            childModuleItem.operation.forEach((operationItem: any) => {
              if (operationItem.operation) {
                operationItem.operation.value = false;
              }
            });
          }
          const newOp = childModuleItem.operation.reduce((acc: any, item: any) => {
            if (item.operation) {
              acc[item.operation.name] = item.operation.value;
            }
            return acc;
          }, {});
          childModuleItem.newOp = newOp;
        });
      } else {
        role.Enable = false;
        role.childModule.forEach((childModuleItem: any) => {
          childModuleItem.childModuleCheckbox = false;
          childModuleItem.operation.forEach((operationItem: any) => {
            if (operationItem.operation) {
              operationItem.operation.value = false;
            }
          });

          const newOp = childModuleItem.operation.reduce((acc: any, item: any) => {
            if (item.operation) {
              acc[item.operation.name] = item.operation.value;
            }
            return acc;
          }, {});
          childModuleItem.newOp = newOp;
        });
      }
    });
    this.showMyContainer = true;
  }
}

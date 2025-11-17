import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { DialogModule } from 'primeng/dialog';
import { TableModule, TablePageEvent } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { AddEditRoleComponent } from '../add-edit-role/add-edit-role.component';
import { InputTextModule } from 'primeng/inputtext';
import { IRoleModel } from '../../../../../shared/models/role.model';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { Router } from '@angular/router';
import { EditFormValueService } from '../../../../services/edit-form-value.service';
import { IMode, ModalData } from '../../../../../shared/models/common.model';
import { AppConfig } from '../../../../../shared/models/appConfig.model';
import { FormBuilder } from '@angular/forms';
import { RoleService } from '../../../../services/role.service';
import { MessageService } from 'primeng/api';
import { PermissionService } from '../../../../services/permission.service';
import { Store } from '@ngrx/store';
import { selectPermissions } from '../../../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../../../shared/models/permission.model';
import { TooltipModule } from 'primeng/tooltip';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';

@Component({
  selector: 'app-list-role',
  imports: [ToolbarModule, TableModule, CommonModule, DialogModule, AddEditRoleComponent, InputTextModule, IconFieldModule, InputIconModule, TooltipModule, ButtonComponent],
  templateUrl: './list-role.component.html',
  styleUrl: './list-role.component.scss'
})
export class ListRoleComponent {
  mode: IMode = 'add';
  modalData: ModalData<IRoleModel> = {
    showModal: false,
    mode: 'add',
    editInfo: undefined,
    modalHeader: 'Add Role'
  };
  selectedRows = {};
  _fb = inject(FormBuilder);
  _router = inject(Router);
  _editFormValue = inject(EditFormValueService);
  _roleService = inject(RoleService);
  _messageService = inject(MessageService);
  _permissionService = inject(PermissionService);
  _store = inject(Store);
  roleData: IRoleModel[] = [];
  filteredData: IRoleModel[] = [];
  appConfig = new AppConfig(this._fb);
  owner: any = { name: 'any' };
  deleteOwnerDialog: boolean = false;
  buttonType = EButtonType;

  ngOnInit() {
    this.getRoleData();
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionAddOrUpload = this._permissionService.hasPermission(permissions.permissions, 'Manage Roles', 'Add');
    this.appConfig.permissionEdit = this._permissionService.hasPermission(permissions.permissions, 'Manage Roles', 'Edit');
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permissions.permissions, 'Manage Roles', 'Enable');
    this.appConfig.permissionDelete = this._permissionService.hasPermission(permissions.permissions, 'Manage Roles', 'Delete');
  }
  getRoleData() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;

    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    this._roleService.getRole(params).subscribe({
      next: (response: any) => {
        this.roleData = response.data;
        this.filteredData = [...this.roleData];
        this.appConfig.filterPage.totalRecords = response.totalCount;
      },
      error: (error) => this.handleError(error, 'Something went wrong. Please contact your administrator')
    });
  }
  addRole(): void {
    this.modalData = {
      showModal: true,
      mode: 'add',
      editInfo: undefined,
      modalHeader: 'Add Role'
    };
  }

  filterGlobal(event: Event): void {
    const input = event.target as HTMLInputElement;
    const value = input.value.toLowerCase();

    this.filteredData = this.roleData.filter((item: IRoleModel) => {
      return item.name.toLowerCase().includes(value) || item.createdByUser?.displayName.toLowerCase().includes(value);
    });
  }

  onPageChange(event: TablePageEvent) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getRoleData();
  }

  onSort(event: { field: string; order: number }) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';
    this.getRoleData();
  }
  onEdit(rowData: IRoleModel): void {
    this.modalData = {
      showModal: true,
      mode: 'edit',
      editInfo: rowData,
      modalHeader: 'Edit Role'
    };
  }
  onView(rowData: IRoleModel): void {
    this.modalData = {
      showModal: true,
      mode: 'view',
      editInfo: rowData,
      modalHeader: 'View Role'
    };
  }
  confirmDelete() {}

  private handleError(error: any, defaultMessage: string) {
    const errorMessage = error.error.message ? error.error.message : defaultMessage;
    this._messageService.add({
      severity: 'error',
      summary: 'Rejected',
      detail: errorMessage,
      life: 3000
    });
  }
  onclose() {
    this.modalData = {
      showModal: false,
      mode: 'add',
      editInfo: undefined,
      modalHeader: undefined
    };
    this.getRoleData();
  }
}

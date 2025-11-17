import { Component, inject } from '@angular/core';
import { ToolbarModule } from 'primeng/toolbar';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { EButtonType } from '../../../shared/models/button.model';
import { SearchComponent } from '../../../shared/components/search/search.component';
import { TableModule, TablePageEvent } from 'primeng/table';
import { DatePipe } from '@angular/common';
import { FormBuilder } from '@angular/forms';
import { AppConfig } from '../../../shared/models/appConfig.model';
import { IRoleModel } from '../../../shared/models/role.model';
import { MessageHandlerService } from '../../../shared/services/message-handler.service';
import { AdminRoleService } from '../../services/admin-role.service';
import { ETableFieldType, IMode, ITableColumn, ModalData } from '../../../shared/models/common.model';
import { DialogModule } from 'primeng/dialog';
import { AddEditRoleComponent } from '../../../accomation/components/role/role-crud/add-edit-role/add-edit-role.component';
import { selectPermissions } from '../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../shared/models/permission.model';
import { AdminPermissionService } from '../../services/admin-permission.service';
import { Store } from '@ngrx/store';
import { TableComponent } from '../../../accomation/components/common/table/table.component';

@Component({
  selector: 'app-roles',
  imports: [ToolbarModule, SearchComponent, TableComponent, DialogModule, AddEditRoleComponent],
  templateUrl: './roles.component.html',
  styleUrl: './roles.component.scss',
  providers: [DatePipe]
})
export class RolesComponent {
  _fb = inject(FormBuilder);
  appConfig = new AppConfig(this._fb);
  _roleService = inject(AdminRoleService);
  _store = inject(Store);
  _adminPermissionService = inject(AdminPermissionService);
  _messageHandler = inject(MessageHandlerService);
  buttonType = EButtonType;
  roleData: IRoleModel[] = [];
  filteredData: IRoleModel[] = [];
  selectedRows: IRoleModel[] = [];
  mode: IMode = 'add';
  modalData: ModalData<IRoleModel> = {
    showModal: false,
    mode: 'add',
    editInfo: undefined,
    modalHeader: 'Add Role'
  };
  totalRecords: number = 0;
  rows = this.appConfig.filterPage.limit;
  rowsPerPageOptions = [10, 50, 100, 200];
  lazy = true;

  columns: ITableColumn[] = [
    { field: 'name', header: 'Name', type: ETableFieldType.TEXT, sortable: true },
    { field: 'createdAt', header: 'Created At', type: ETableFieldType.DATE, sortable: true },
    { field: 'createdByUser.displayName', header: 'Created By', type: ETableFieldType.TEXT },
    {
      field: 'action',
      header: 'Action',
      type: ETableFieldType.ACTION,
      actionButtons: [
        {
          buttonType: EButtonType.VIEW,
          tooltipText: 'View Role',
          onClick: (data) => this.onView(data)
        },
        {
          buttonType: EButtonType.EDIT,
          tooltipText: 'Edit Role',
          onClick: (data) => this.onEdit(data)
        }
      ]
    }
  ];
  ngOnInit() {
    this.getRoleData();
    this.fetchPermission();
  }

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionEnable = this._adminPermissionService.hasPermission(permissions.permissions, 'role', 'enable');
    this.appConfig.permissionAddOrUpload = this._adminPermissionService.hasPermission(permissions.permissions, 'role', 'add');
    this.appConfig.permissionEdit = this._adminPermissionService.hasPermission(permissions.permissions, 'role', 'edit');
    this.appConfig.permissionDelete = this._adminPermissionService.hasPermission(permissions.permissions, 'role', 'delete');
  }

  filterGlobal(event: string): void {
    this.filteredData = this.roleData.filter((item: IRoleModel) => {
      return item.name.toLowerCase().includes(event) || item.createdByUser?.displayName.toLowerCase().includes(event);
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

  getRoleData() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;

    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    this._roleService.getRole(params).subscribe({
      next: (response) => {
        this.roleData = response.data;
        this.filteredData = [...this.roleData];
        this.totalRecords = response.totalCount;
      },
      error: (error) => this._messageHandler.handleError(error)
    });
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

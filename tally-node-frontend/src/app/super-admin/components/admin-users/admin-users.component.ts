import { Component, inject } from '@angular/core';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { ToolbarModule } from 'primeng/toolbar';
import { SearchComponent } from '../../../shared/components/search/search.component';
import { TablePageEvent } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { EButtonType } from '../../../shared/models/button.model';
import { FormBuilder } from '@angular/forms';
import { AppConfig } from '../../../shared/models/appConfig.model';
import { MessageHandlerService } from '../../../shared/services/message-handler.service';
import { ETableFieldType, ITableColumn, ModalData } from '../../../shared/models/common.model';
import { AdminUsersService } from '../../services/admin-users.service';
import { AddEditAdminUserComponent } from './add-edit-admin-user/add-edit-admin-user.component';
import { selectPermissions } from '../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../shared/models/permission.model';
import { AdminPermissionService } from '../../services/admin-permission.service';
import { Store } from '@ngrx/store';
import { TableComponent } from '../../../accomation/components/common/table/table.component';

@Component({
  selector: 'app-admin-users',
  imports: [ToolbarModule, ButtonComponent, SearchComponent, DialogModule, TableComponent, AddEditAdminUserComponent],
  templateUrl: './admin-users.component.html',
  styleUrl: './admin-users.component.scss'
})
export class AdminUsersComponent {
  _fb = inject(FormBuilder);
  appConfig = new AppConfig(this._fb);
  _adminUserServices = inject(AdminUsersService);
  _store = inject(Store);
  _adminPermissionService = inject(AdminPermissionService);
  _messageHandler = inject(MessageHandlerService);
  buttonType = EButtonType;
  deleteDialog: boolean = false;
  recordToDelete: any | null = null;
  modulesData: any[] = [];
  filteredData: any[] = [];
  selectedRows: any[] = [];
  modalData: ModalData<any> = {
    showModal: false,
    mode: 'add',
    editInfo: undefined,
    modalHeader: 'Add User'
  };
  totalRecords: number = 0;
  rows = this.appConfig.filterPage.limit;
  rowsPerPageOptions = [10, 50, 100, 200];
  lazy = true;

  columns: ITableColumn[] = [
    { field: 'displayName', header: 'Name', type: ETableFieldType.TEXT, sortable: true },
    { field: 'createdAt', header: 'Created At', type: ETableFieldType.DATE, sortable: true },
    { field: 'createdByUser.displayName', header: 'Created by', type: ETableFieldType.TEXT },
    {
      field: 'status',
      header: 'Action',
      type: ETableFieldType.ACTION,
      actionButtons: [
        {
          buttonType: EButtonType.VIEW,
          tooltipText: 'View User',
          onClick: (data) => this.onView(data)
        },
        {
          buttonType: EButtonType.EDIT,
          tooltipText: 'Edit User',
          onClick: (data) => this.onEdit(data)
        },
        {
          buttonType: EButtonType.DELETE,
          tooltipText: 'Delete User',
          onClick: (data) => this.onDelete(data)
        }
      ]
    }
  ];

  ngOnInit() {
    this.getModulesData();
    this.fetchPermission();
  }
  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionEnable = this._adminPermissionService.hasPermission(permissions.permissions, 'admin_users', 'enable');
    this.appConfig.permissionAddOrUpload = this._adminPermissionService.hasPermission(permissions.permissions, 'admin_users', 'add');
    this.appConfig.permissionEdit = this._adminPermissionService.hasPermission(permissions.permissions, 'admin_users', 'edit');
    this.appConfig.permissionDelete = this._adminPermissionService.hasPermission(permissions.permissions, 'admin_users', 'delete');
  }

  getModulesData() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;

    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    this._adminUserServices.getAdminUsers(params).subscribe({
      next: ({ data, totalCount }) => {
        this.modulesData = data;
        this.filteredData = [...this.modulesData];
        this.totalRecords = totalCount;
      },
      error: (error) => this._messageHandler.handleError(error)
    });
  }

  filterGlobal(event: string): void {
    this.filteredData = this.modulesData.filter((item) => {
      return item.name.toLowerCase().includes(event) || item.createdByUser?.displayName.toLowerCase().includes(event);
    });
  }

  onPageChange(event: TablePageEvent) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getModulesData();
  }

  onSort(event: { field: string; order: number }) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';
    this.getModulesData();
  }
  onAdd(): void {
    this.modalData = {
      showModal: true,
      mode: 'add',
      editInfo: undefined,
      modalHeader: 'Add Admin User'
    };
  }
  onEdit(rowData: any): void {
    this.modalData = {
      showModal: true,
      mode: 'edit',
      editInfo: rowData,
      modalHeader: 'Edit Admin User'
    };
  }
  onView(rowData: any): void {
    this.modalData = {
      showModal: true,
      mode: 'view',
      editInfo: rowData,
      modalHeader: 'View Admin User'
    };
  }
  onDelete(rowData: any): void {
    this.deleteDialog = true;
    this.recordToDelete = rowData;
  }

  onclose() {
    this.modalData = {
      showModal: false,
      mode: 'add',
      editInfo: undefined,
      modalHeader: undefined
    };
    this.getModulesData();
  }

  onConfirmDelete() {
    if (!this.recordToDelete) return;
    this._adminUserServices.deleteAdminUser(this.recordToDelete.id).subscribe({
      next: ({ message }) => {
        this._messageHandler.handleSuccess(message);
        this.recordToDelete = null;
        this.deleteDialog = false;
        this.getModulesData();
      },
      error: (error) => {
        this._messageHandler.handleError(error);
      }
    });
  }
}

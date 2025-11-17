import { Component, inject } from '@angular/core';
import { ToolbarModule } from 'primeng/toolbar';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { SearchComponent } from '../../../shared/components/search/search.component';
import { TableModule, TablePageEvent } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { FormBuilder } from '@angular/forms';
import { AppConfig } from '../../../shared/models/appConfig.model';
import { MessageHandlerService } from '../../../shared/services/message-handler.service';
import { EButtonType } from '../../../shared/models/button.model';
import { ModalData } from '../../../shared/models/common.model';
import { DatePipe, JsonPipe, TitleCasePipe } from '@angular/common';
import { AddEditAdminRolesComponent } from './add-edit-admin-roles/add-edit-admin-roles.component';
import { AdminRolesService } from '../../services/admin-roles.service';
import { IAdminRoles } from '../../../shared/models/adminRoles.model';
import { IPermissionStore } from '../../../shared/models/permission.model';
import { selectPermissions } from '../../../state/permission/permission.selector';
import { Store } from '@ngrx/store';
import { AdminPermissionService } from '../../services/admin-permission.service';

@Component({
  selector: 'app-admin-roles',
  imports: [ToolbarModule, ButtonComponent, SearchComponent, TableModule, DialogModule, DatePipe, AddEditAdminRolesComponent, TitleCasePipe],
  templateUrl: './admin-roles.component.html',
  styleUrl: './admin-roles.component.scss'
})
export class AdminRolesComponent {
  _fb = inject(FormBuilder);
  appConfig = new AppConfig(this._fb);
  _store = inject(Store);
  _messageHandler = inject(MessageHandlerService);
  _adminRolesService = inject(AdminRolesService);
  _adminPermissionService = inject(AdminPermissionService);
  buttonType = EButtonType;
  deleteDialog: boolean = false;
  recordToDelete: IAdminRoles | null = null;
  rolesData: IAdminRoles[] = [];
  filteredData: IAdminRoles[] = [];
  selectedRows: IAdminRoles[] = [];
  modalData: ModalData<IAdminRoles> = {
    showModal: false,
    mode: 'add',
    editInfo: undefined,
    modalHeader: 'Add Admin Role'
  };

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
    this.appConfig.permissionEnable = this._adminPermissionService.hasPermission(permissions.permissions, 'admin_roles', 'enable');
    this.appConfig.permissionAddOrUpload = this._adminPermissionService.hasPermission(permissions.permissions, 'admin_roles', 'add');
    this.appConfig.permissionEdit = this._adminPermissionService.hasPermission(permissions.permissions, 'admin_roles', 'edit');
    this.appConfig.permissionDelete = this._adminPermissionService.hasPermission(permissions.permissions, 'admin_roles', 'delete');
  }

  getModulesData() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;

    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    this._adminRolesService.getAllRoles(params).subscribe({
      next: ({ data, totalCount }) => {
        this.rolesData = data;
        this.filteredData = [...this.rolesData];
        this.appConfig.filterPage.totalRecords = totalCount;
      },
      error: (error) => this._messageHandler.handleError(error)
    });
  }

  filterGlobal(event: string): void {
    this.filteredData = this.rolesData.filter((item) => {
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
      modalHeader: 'Add Admin Role'
    };
  }
  onEdit(rowData: IAdminRoles): void {
    this.modalData = {
      showModal: true,
      mode: 'edit',
      editInfo: rowData,
      modalHeader: 'Edit Admin Role'
    };
  }
  onView(rowData: IAdminRoles): void {
    this.modalData = {
      showModal: true,
      mode: 'view',
      editInfo: rowData,
      modalHeader: 'View Admin Role'
    };
  }
  onDelete(rowData: IAdminRoles): void {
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
    this._adminRolesService.deleteRole(this.recordToDelete.id).subscribe({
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

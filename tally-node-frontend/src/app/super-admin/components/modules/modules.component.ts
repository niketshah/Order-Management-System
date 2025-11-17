import { Component, inject } from '@angular/core';
import { ToolbarModule } from 'primeng/toolbar';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { SearchComponent } from '../../../shared/components/search/search.component';
import { TablePageEvent } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { EButtonType } from '../../../shared/models/button.model';
import { AppConfig } from '../../../shared/models/appConfig.model';
import { MessageHandlerService } from '../../../shared/services/message-handler.service';
import { FormBuilder } from '@angular/forms';
import { ETableFieldType, ITableColumn, ModalData } from '../../../shared/models/common.model';
import { AdminModulesService } from '../../services/admin-modules.service';
import { AddEditModulesComponent } from './add-edit-modules/add-edit-modules.component';
import { IModules } from '../../../shared/models/modules.model';
import { selectPermissions } from '../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../shared/models/permission.model';
import { Store } from '@ngrx/store';
import { AdminPermissionService } from '../../services/admin-permission.service';
import { TableComponent } from '../../../accomation/components/common/table/table.component';

@Component({
  selector: 'app-modules',
  imports: [ToolbarModule, ButtonComponent, SearchComponent, TableComponent, DialogModule, AddEditModulesComponent],
  templateUrl: './modules.component.html',
  styleUrl: './modules.component.scss'
})
export class ModulesComponent {
  _fb = inject(FormBuilder);
  _store = inject(Store);
  _adminPermissionService = inject(AdminPermissionService);
  appConfig = new AppConfig(this._fb);
  _messageHandler = inject(MessageHandlerService);
  _moduleService = inject(AdminModulesService);
  buttonType = EButtonType;
  deleteDialog: boolean = false;
  recordToDelete: IModules | null = null;
  modulesData: IModules[] = [];
  filteredData: IModules[] = [];
  selectedRows: IModules[] = [];
  modalData: ModalData<IModules> = {
    showModal: false,
    mode: 'add',
    editInfo: undefined,
    modalHeader: 'Add Module'
  };
  totalRecords: number = 0;
  rows = this.appConfig.filterPage.limit;
  rowsPerPageOptions = [10, 50, 100, 200];
  lazy = true;

  columns: ITableColumn[] = [
    { field: 'name', header: 'Name', type: ETableFieldType.TEXT, sortable: true },
    { field: 'parentModule.name', header: 'Parent Module', type: ETableFieldType.TEXT },
    { field: 'operationNames', header: 'Operations', type: ETableFieldType.TEXT },
    { field: 'createdAt', header: 'Created At', type: ETableFieldType.DATE, sortable: true },
    { field: 'createdByUser.displayName', header: 'Created By', type: ETableFieldType.TEXT },
    {
      field: 'action',
      header: 'Action',
      type: ETableFieldType.ACTION,
      actionButtons: [
        {
          buttonType: EButtonType.VIEW,
          tooltipText: 'View Modules',
          onClick: (data) => this.onView(data)
        },
        {
          buttonType: EButtonType.EDIT,
          tooltipText: 'Edit Modules',
          onClick: (data) => this.onEdit(data)
        },
        {
          buttonType: EButtonType.DELETE,
          tooltipText: 'Delete Modules',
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
    this.appConfig.permissionEnable = this._adminPermissionService.hasPermission(permissions.permissions, 'modules', 'enable');
    this.appConfig.permissionAddOrUpload = this._adminPermissionService.hasPermission(permissions.permissions, 'modules', 'add');
    this.appConfig.permissionEdit = this._adminPermissionService.hasPermission(permissions.permissions, 'modules', 'edit');
    this.appConfig.permissionDelete = this._adminPermissionService.hasPermission(permissions.permissions, 'modules', 'delete');
  }

  getModulesData() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;

    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    this._moduleService.getAllModules(params).subscribe({
      next: ({ data, totalCount }) => {
        data.forEach((mo) => (mo.operationNames = mo.operation.map((op) => op.name).join(', ')));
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
      modalHeader: 'Add Module'
    };
  }
  onEdit(rowData: IModules): void {
    this.modalData = {
      showModal: true,
      mode: 'edit',
      editInfo: rowData,
      modalHeader: 'Edit Module'
    };
  }
  onView(rowData: IModules): void {
    this.modalData = {
      showModal: true,
      mode: 'view',
      editInfo: rowData,
      modalHeader: 'View Module'
    };
  }
  onDelete(rowData: IModules): void {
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
    this._moduleService.deleteModule(this.recordToDelete.id).subscribe({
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

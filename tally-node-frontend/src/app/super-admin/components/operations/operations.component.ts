import { Component, inject } from '@angular/core';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { EButtonType } from '../../../shared/models/button.model';
import { ToolbarModule } from 'primeng/toolbar';
import { TablePageEvent } from 'primeng/table';
import { SearchComponent } from '../../../shared/components/search/search.component';
import { DialogModule } from 'primeng/dialog';
import { ETableFieldType, ITableColumn, ModalData } from '../../../shared/models/common.model';
import { FormBuilder } from '@angular/forms';
import { AppConfig } from '../../../shared/models/appConfig.model';
import { MessageHandlerService } from '../../../shared/services/message-handler.service';
import { AddEditOperationComponent } from './add-edit-operation/add-edit-operation.component';
import { AdminOperationService } from '../../services/admin-operation.service';
import { IOperations } from '../../../shared/models/operation.model';
import { Store } from '@ngrx/store';
import { selectPermissions } from '../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../shared/models/permission.model';
import { AdminPermissionService } from '../../services/admin-permission.service';
import { TableComponent } from '../../../accomation/components/common/table/table.component';

@Component({
  selector: 'app-operations',
  imports: [ButtonComponent, TableComponent, ToolbarModule, SearchComponent, DialogModule, AddEditOperationComponent],
  templateUrl: './operations.component.html',
  styleUrl: './operations.component.scss'
})
export class OperationsComponent {
  _fb = inject(FormBuilder);
  appConfig = new AppConfig(this._fb);
  _adminOperationService = inject(AdminOperationService);
  _messageHandler = inject(MessageHandlerService);
  _store = inject(Store);
  _permissionService = inject(AdminPermissionService);
  buttonType = EButtonType;
  deleteDialog: boolean = false;
  recordToDelete: IOperations | null = null;
  operationData: IOperations[] = [];
  filteredData: IOperations[] = [];
  selectedRows: IOperations[] = [];
  modalData: ModalData<IOperations> = {
    showModal: false,
    mode: 'add',
    editInfo: undefined,
    modalHeader: 'Add Operation'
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
          tooltipText: 'View Operations',
          onClick: (data) => this.onView(data)
        },
        {
          buttonType: EButtonType.EDIT,
          tooltipText: 'Edit Opeartions',
          onClick: (data) => this.onEdit(data)
        },
        {
          buttonType: EButtonType.DELETE,
          tooltipText: 'Delete Opeartions',
          onClick: (data) => this.onDelete(data)
        }
      ]
    }
  ];

  ngOnInit() {
    this.getOperationsData();
    this.fetchPermission();
  }

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permissions.permissions, 'operations', 'enable');
    this.appConfig.permissionAddOrUpload = this._permissionService.hasPermission(permissions.permissions, 'operations', 'add');
    this.appConfig.permissionEdit = this._permissionService.hasPermission(permissions.permissions, 'operations', 'edit');
    this.appConfig.permissionDelete = this._permissionService.hasPermission(permissions.permissions, 'operations', 'delete');
  }

  filterGlobal(event: string): void {
    this.filteredData = this.operationData.filter((item) => {
      return item.name.toLowerCase().includes(event) || item.createdByUser?.displayName.toLowerCase().includes(event);
    });
  }

  onPageChange(event: TablePageEvent) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getOperationsData();
  }

  onSort(event: { field: string; order: number }) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';
    this.getOperationsData();
  }

  getOperationsData() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;

    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    this._adminOperationService.getAllOperations(params).subscribe({
      next: (response) => {
        this.operationData = response.data;
        this.filteredData = [...this.operationData];
        this.totalRecords = response.totalCount;
      },
      error: (error) => this._messageHandler.handleError(error)
    });
  }
  onAdd(): void {
    this.modalData = {
      showModal: true,
      mode: 'add',
      editInfo: undefined,
      modalHeader: 'Add Operation'
    };
  }
  onEdit(rowData: IOperations): void {
    this.modalData = {
      showModal: true,
      mode: 'edit',
      editInfo: rowData,
      modalHeader: 'Edit Operation'
    };
  }
  onView(rowData: IOperations): void {
    this.modalData = {
      showModal: true,
      mode: 'view',
      editInfo: rowData,
      modalHeader: 'View Operation'
    };
  }
  onDelete(rowData: IOperations): void {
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
    this.getOperationsData();
  }

  onConfirmDelete() {
    if (!this.recordToDelete) return;
    this._adminOperationService.deleteOperation(this.recordToDelete.id).subscribe({
      next: ({ message }) => {
        this._messageHandler.handleSuccess(message);
        this.recordToDelete = null;
        this.deleteDialog = false;
        this.getOperationsData();
      },
      error: (error) => {
        this._messageHandler.handleError(error);
      }
    });
  }
}

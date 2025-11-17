import { Component, inject } from '@angular/core';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { TableComponent } from '../common/table/table.component';
import { ToolbarModule } from 'primeng/toolbar';
import { SearchComponent } from '../../../shared/components/search/search.component';
import { DialogModule } from 'primeng/dialog';
import { AddEditOrderStockMasterComponent } from './add-edit-order-stock-master/add-edit-order-stock-master.component';
import { FormBuilder } from '@angular/forms';
import { AppConfig } from '../../../shared/models/appConfig.model';
import { OrderStockMasterService } from '../../services/order-stock-master.service';
import { MessageHandlerService } from '../../../shared/services/message-handler.service';
import { Store } from '@ngrx/store';
import { PermissionService } from '../../services/permission.service';
import { EButtonType } from '../../../shared/models/button.model';
import { ETableFieldType, ITableColumn, ModalData } from '../../../shared/models/common.model';
import { IOrderStockMasters } from '../../../shared/models/order-stock-master.model';
import { selectPermissions } from '../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../shared/models/permission.model';
import { TablePageEvent } from 'primeng/table';

@Component({
  selector: 'app-order-stock-master',
  imports: [ButtonComponent, TableComponent, ToolbarModule, SearchComponent, DialogModule, AddEditOrderStockMasterComponent],
  templateUrl: './order-stock-master.component.html',
  styleUrl: './order-stock-master.component.scss'
})
export class OrderStockMasterComponent {
  _fb = inject(FormBuilder);
  appConfig = new AppConfig(this._fb);

  _orderStockMasterService = inject(OrderStockMasterService);
  _messageHandler = inject(MessageHandlerService);
  _store = inject(Store);
  _permissionService = inject(PermissionService);
  buttonType = EButtonType;
  modalData: ModalData<IOrderStockMasters> = {
    showModal: false,
    mode: 'add',
    editInfo: undefined,
    modalHeader: 'Add Order Stock Master'
  };
  totalRecords: number = 0;
  rows = this.appConfig.filterPage.limit;
  rowsPerPageOptions = [10, 50, 100, 200];
  orderStockMasterData: IOrderStockMasters[] = [];

  columns: ITableColumn[] = [
    { field: 'name', header: 'Name', type: ETableFieldType.TEXT, sortable: true },
    { field: 'unit', header: 'Unit', type: ETableFieldType.TEXT },
    { field: 'rate', header: 'Rate', type: ETableFieldType.TEXT },
    { field: 'qty', header: 'Quantity', type: ETableFieldType.TEXT },
    { field: 'createdAt', header: 'Created At', type: ETableFieldType.DATE, sortable: true },
    { field: 'createdByUser.displayName', header: 'Created By', type: ETableFieldType.TEXT },
    {
      field: 'action',
      header: 'Action',
      type: ETableFieldType.ACTION,
      actionButtons: [
        {
          buttonType: EButtonType.VIEW,
          tooltipText: 'View Order Stock Master',
          onClick: (data) => this.onView(data)
        },
        {
          buttonType: EButtonType.EDIT,
          tooltipText: 'Edit Order Stock Master',
          onClick: (data) => this.onEdit(data)
        }
      ]
    }
  ];

  ngOnInit() {
    this.getOrderStockMaster();
    this.fetchPermission();
  }

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionEnable = true;
    this.appConfig.permissionAddOrUpload = true;
    this.appConfig.permissionEdit = true;
    this.appConfig.permissionDelete = true;
    // this.appConfig.permissionEnable = this._permissionService.hasPermission(permissions.permissions, 'operations', 'enable');
    // this.appConfig.permissionAddOrUpload = this._permissionService.hasPermission(permissions.permissions, 'operations', 'add');
    // this.appConfig.permissionEdit = this._permissionService.hasPermission(permissions.permissions, 'operations', 'edit');
    // this.appConfig.permissionDelete = this._permissionService.hasPermission(permissions.permissions, 'operations', 'delete');
  }

  filterGlobal(event: string): void {
    this.appConfig.filterPage.filterSearch = `&searchName=${event?.trim()?.toLowerCase() || ''}`;
    this.getOrderStockMaster();
  }

  onPageChange(event: TablePageEvent) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getOrderStockMaster();
  }

  onSort(event: { field: string; order: number }) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';
    this.getOrderStockMaster();
  }

  getOrderStockMaster() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;

    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder) {
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;
    }

    if (this.appConfig.filterPage.filterSearch) params += `&${this.appConfig.filterPage.filterSearch}`;

    this._orderStockMasterService.getAllOrderStockMaster(params).subscribe({
      next: (response) => {
        this.orderStockMasterData = response.data;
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
      modalHeader: 'Add Order Stock Master'
    };
  }

  onEdit(rowData: IOrderStockMasters): void {
    this.modalData = {
      showModal: true,
      mode: 'edit',
      editInfo: rowData,
      modalHeader: 'Edit Order Stock Master'
    };
  }

  onView(rowData: IOrderStockMasters): void {
    this.modalData = {
      showModal: true,
      mode: 'view',
      editInfo: rowData,
      modalHeader: 'View Order Stock Master'
    };
  }

  onclose() {
    this.modalData = {
      showModal: false,
      mode: 'add',
      editInfo: undefined,
      modalHeader: undefined
    };
    this.getOrderStockMaster();
  }
}

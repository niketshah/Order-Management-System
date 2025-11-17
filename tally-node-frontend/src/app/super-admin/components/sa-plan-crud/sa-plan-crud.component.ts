import { Component, inject, OnInit } from '@angular/core';
import { ToolbarModule } from 'primeng/toolbar';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { EButtonType } from '../../../shared/models/button.model';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { AppConfig } from '../../../shared/models/appConfig.model';
import { FormBuilder } from '@angular/forms';
import { ETableFieldType, IEditData, IPageChange, IPageSort, ITableColumn } from '../../../shared/models/common.model';
import { SaPlanService } from '../../services/sa-plan.service';
import { MessageHandlerService } from '../../../shared/services/message-handler.service';
import { IPlanList } from '../../model/sa.plan.model';
import { InputTextModule } from 'primeng/inputtext';
import { Router } from '@angular/router';
import { SaAddEditPlanComponent } from './sa-add-edit-plan/sa-add-edit-plan.component';
import { DialogModule } from 'primeng/dialog';
import { ExportDataService } from '../../../shared/services/export-data.service';
import { selectPermissions } from '../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../shared/models/permission.model';
import { Store } from '@ngrx/store';
import { AdminPermissionService } from '../../services/admin-permission.service';
import { TableComponent } from '../../../accomation/components/common/table/table.component';

@Component({
  selector: 'app-sa-plan-crud',
  imports: [TableComponent, ToolbarModule, ButtonComponent, IconFieldModule, InputIconModule, InputTextModule, SaAddEditPlanComponent, DialogModule],
  templateUrl: './sa-plan-crud.component.html',
  styleUrl: './sa-plan-crud.component.scss'
})
export class SaPlanCrudComponent implements OnInit {
  _router = inject(Router);
  _store = inject(Store);
  _fb = inject(FormBuilder);
  _adminPermissionService = inject(AdminPermissionService);
  _saPlanService = inject(SaPlanService);
  _exportDataService = inject(ExportDataService);
  _messageHandlerService = inject(MessageHandlerService);
  appConfig = new AppConfig(this._fb);

  buttonType = EButtonType;

  planData: IPlanList[] = [];
  selectedRows: IPlanList[] = [];
  filteredData: IPlanList[] = [];
  tableData: IPlanList[] = [];

  totalRecords: number = 0;
  rows = this.appConfig.filterPage.limit;
  rowsPerPageOptions = [10, 50, 100, 200];
  lazy = true;

  columns: ITableColumn[] = [
    { field: 'order', header: 'Order', type: ETableFieldType.TEXT },
    { field: 'name', header: 'Plan Name', type: ETableFieldType.TEXT },
    { field: 'description', header: 'Description', type: ETableFieldType.TEXT },
    { field: 'noOfUser', header: 'No. of Users', type: ETableFieldType.TEXT },
    { field: 'noOfCredit', header: 'No. of Credits', type: ETableFieldType.TEXT },
    { field: 'noOfDays', header: 'No. of Days', type: ETableFieldType.TEXT },
    { field: 'noOfBusiness', header: 'No. of Businesses', type: ETableFieldType.TEXT },
    { field: 'amount', header: 'Amount', type: ETableFieldType.TEXT },
    { field: 'status', header: 'Status', type: ETableFieldType.TEXT },
    { field: 'planType', header: 'Plan Type', type: ETableFieldType.TEXT },
    { field: 'createdAt', header: 'Created At', type: ETableFieldType.DATE },
    {
      field: 'action',
      header: 'Action',
      type: ETableFieldType.ACTION,
      actionButtons: [
        {
          buttonType: EButtonType.EDIT,
          tooltipText: 'Download File',
          onClick: (data) => this.editPlan(data)
        }
      ]
    }
  ];

  editData: IEditData<IPlanList> = {
    isEdit: false,
    editInfo: null
  };

  addPlanDialog: boolean = false;

  ngOnInit(): void {
    this.fetchPlans();
    this.fetchPermission();
  }
  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionEnable = this._adminPermissionService.hasPermission(permissions.permissions, 'plan', 'enable');
    this.appConfig.permissionAddOrUpload = this._adminPermissionService.hasPermission(permissions.permissions, 'plan', 'add');
    this.appConfig.permissionEdit = this._adminPermissionService.hasPermission(permissions.permissions, 'plan', 'edit');
    this.appConfig.permissionDelete = this._adminPermissionService.hasPermission(permissions.permissions, 'plan', 'delete');
  }

  fetchPlans() {
    let params: string = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;
    this._saPlanService.getPlans(params).subscribe({
      next: (response) => {
        this.planData = response.data;
        this.filteredData = [...this.planData];
        this.tableData = [...this.planData];
        this.totalRecords = response.totalCount;
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  filterGlobal(event: Event) {
    const input = event.target as HTMLInputElement;
    const value = input.value.toLowerCase();

    this.tableData = this.planData.filter((item) => {
      // Search through all relevant fields in the item
      return (
        (item.name && item.name.toLowerCase().includes(value)) ||
        (item.description && item.description.toLowerCase().includes(value)) ||
        (item.planType && item.planType.toLowerCase().includes(value))
      );
    });
  }

  addPlan() {
    this.editData = {
      isEdit: false,
      editInfo: null
    };
    this.addPlanDialog = true;
  }

  editPlan(plan: IPlanList) {
    this.editData = {
      isEdit: true,
      editInfo: plan
    };
    this.addPlanDialog = true;
  }

  exportData(type: 'csv' | 'xlsx') {
    const keys: string[] = ['order', 'name', 'description', 'noOfUser', 'noOfCredit', 'noOfDays', 'noOfBusiness', 'startDate', 'endDate', 'amount', 'createdAt'];
    const keyName: string[] = [
      'Order No',
      'Plan Name',
      'Description',
      'No. of Users',
      'No. of Credits',
      'No. of Days',
      'No. of Businesses',
      'Start Date',
      'End Date',
      'Amount',
      'Created At'
    ];
    const fileName = 'Plans';

    this._exportDataService.exportToCsvOrXlsx(this.filteredData, keys, keyName, fileName, type);
  }

  onSort(event: IPageSort) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';
    this.fetchPlans();
  }

  onPageChange(event: IPageChange) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.fetchPlans();
  }

  onCloseDialog() {
    this.addPlanDialog = false;
    this.fetchPlans();
  }
}

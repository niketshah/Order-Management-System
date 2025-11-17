import { CommonModule } from '@angular/common';
import { Component, ViewChild, inject } from '@angular/core';
import { InputTextModule } from 'primeng/inputtext';
import { Table, TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { AddBusinessComponent } from '../add-business/add-business.component';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { BusinessService } from '../../../services/business.service';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { BusinessUserModel } from '../../../../shared/models/bussiness.model';
import { saveAs } from 'file-saver';
import { ExportService } from '../../../../shared/services/export.service';
import { DialogModule } from 'primeng/dialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { FloatLabelModule } from 'primeng/floatlabel';
import { ConfigureDialogComponent } from '../../../../shared/components/configure-dialog/configure-dialog.component';
import { EConfigTableName, IConfigureListModel } from '../../../../shared/models/configure.model';
import { ConfigureService } from '../../../services/configure.service';
import { TooltipModule } from 'primeng/tooltip';
import { Store } from '@ngrx/store';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../../shared/models/permission.model';
import { PermissionService } from '../../../services/permission.service';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { LocalStorageKey } from '../../../../shared/constant/localStorageKey.constant';
import { IPageChange, IPageSort } from '../../../../shared/models/common.model';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';

@Component({
  selector: 'app-business-crud',
  templateUrl: './business-crud.component.html',
  styleUrl: './business-crud.component.scss',
  imports: [
    DialogModule,
    TableModule,
    ToolbarModule,
    CommonModule,
    InputTextModule,
    AddBusinessComponent,
    ReactiveFormsModule,
    IconFieldModule,
    InputIconModule,
    FloatLabelModule,
    ConfigureDialogComponent,
    TooltipModule,
    ButtonComponent
  ]
})
export class BusinessCrudComponent {
  @ViewChild('dt') dt!: Table;

  _store = inject(Store);
  _fb = inject(FormBuilder);
  _exportService = inject(ExportService);
  _messageService = inject(MessageService);
  _businessService = inject(BusinessService);
  _configureService = inject(ConfigureService);
  _permissionService = inject(PermissionService);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);

  appConfig = new AppConfig(this._fb);

  editData = {
    isEdit: false,
    editInfo: null
  };

  selectedRows: BusinessUserModel[] = [];
  filteredData: BusinessUserModel[] = [];
  businessUserData: BusinessUserModel[] = [];

  deleteOwnerId!: BusinessUserModel;
  activeInactiveBusiness!: BusinessUserModel;
  tableName: EConfigTableName = EConfigTableName.MANAGE_BUSINESS_USER;
  buttonType = EButtonType;
  addDialog: boolean = false;
  filterDialog: boolean = false;
  configureDialog: boolean = false;
  deleteBusinessDialog: boolean = false;
  activeInactiveDialog: boolean = false;

  configureList = [
    { name: 'Business Owner Name', value: 'displayName' },
    { name: 'Business Allocation', value: 'businessName' }
  ];

  ngOnInit() {
    this.fetchPermission();
    this.fetchConfigureSetting();
  }

  fetchConfigureSetting() {
    const tableName = this.tableName;
    const userId = this._localStorageService.getUserId();
    let params = `?tableName=${tableName}&userId=${userId}`;
    this._configureService.getTableConfig(params).subscribe({
      next: (res) => {
        if (res.data) {
          this.applySelections(res.data);
        } else {
          this.getBusinessData();
        }
      }
    });
  }

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permission: IPermissionStore) {
    this.appConfig.permissionAddOrUpload = this._permissionService.hasPermission(permission.permissions, 'Manage Business', 'Add');
    this.appConfig.permissionEdit = this._permissionService.hasPermission(permission.permissions, 'Manage Business', 'Edit');
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permission.permissions, 'Manage Business', 'Enable');
    this.appConfig.permissionDelete = this._permissionService.hasPermission(permission.permissions, 'Manage Business', 'Delete');
  }

  getBusinessData() {
    let params = `&page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;
    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    if (this.appConfig.filterPage.fields && +this.appConfig.filterPage.fields.length > 0) {
      this.appConfig.filterPage.fields.map((e) => {
        params += `&fields[]=${e.value}`;
      });
    }

    if (this.appConfig.filterPage.filterSearch) params += `&${this.appConfig.filterPage.filterSearch}`;

    if (this.appConfig.filterPage.exportData) params += `&exportData=true&exportFileType=${this.appConfig.filterPage.exportFileType}`;

    this._businessService.getBusiness(params).subscribe({
      next: (response: any) => {
        if (params.includes('exportData=true')) {
          this.download(response);
        } else {
          this.businessUserData = response.data;
          this.filteredData = [...this.businessUserData];
          this.appConfig.filterPage.totalRecords = response.totalCount;
        }
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  addAccountant() {
    this.editData.isEdit = false;
    this.editData.editInfo = null;
    this.addDialog = true;
  }

  editBusiness(owner: any) {
    this.editData.isEdit = true;
    this.editData.editInfo = owner;
    this.addDialog = true;
  }

  // filter global
  filterGlobal(event: Event) {
    const input = event.target as HTMLInputElement;
    const value = input.value.toLowerCase();

    this.filteredData = this.businessUserData.filter((item) => {
      // Check if displayName or businessName in userCompany matches the search value
      return item.displayName.toLowerCase().includes(value) || item.userCompany.some((company) => company.companyId.businessName.toLowerCase().includes(value));
    });
  }

  deleteBusiness(business: BusinessUserModel) {
    this.deleteBusinessDialog = true;
    this.deleteOwnerId = business;
  }

  onSort(event: IPageSort) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';
    this.getBusinessData();
  }

  onPageChange(event: IPageChange) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getBusinessData();
  }

  onCloseDialog(index: number) {
    if (index === -1) {
      this.editData.isEdit = false;
      this.editData.editInfo = null;
      this.addDialog = false;
      this.getBusinessData();
    }
  }

  filter() {
    this.filterDialog = true;
    this.appConfig.filterForm = this._fb.group({
      searchName: [this.appConfig.filterForm.value.searchName || ''],
      searchBuisness: [this.appConfig.filterForm.value.searchBuisness || '']
    });
  }

  onFilterFormSubmit() {
    let result = Object.keys(this.appConfig.filterForm.value)
      .filter((key) => {
        const value = this.appConfig.filterForm.value[key];
        return value !== null && value !== '';
      })
      .map((key) => `${key}=${encodeURIComponent(this.appConfig.filterForm.value[key])}`)
      .join('&');

    this.appConfig.filterPage.filterSearch = result;
    this.appConfig.filterPage.page = 1;
    this.appConfig.filterPage.limit = 10;
    this.dt?.reset();
    this.getBusinessData();
  }

  configure() {
    this.configureDialog = true;
    this.appConfig.configureForm = this._fb.group({});
  }

  applySelections(selectedData: IConfigureListModel[]) {
    this.appConfig.filterPage.fields = selectedData;
    this.getBusinessData();
  }

  activeInactiveBusinessStatus(acc: BusinessUserModel) {
    this.activeInactiveDialog = true;
    this.activeInactiveBusiness = acc;
  }

  confirmAction() {
    let status = this.activeInactiveBusiness.status === 'active' ? 'deactive' : 'active';
    this._businessService
      .activeInactiveBusiness(this.activeInactiveBusiness.id, {
        status: status
      })
      .subscribe({
        next: () => {
          this.getBusinessData();
          this._messageHandlerService.handleSuccess(`Business Owner ${status}`);
        },
        error: (error) => this._messageHandlerService.handleError(error)
      });
  }

  fieldContainsValue(value: string): boolean {
    return this.appConfig.filterPage.fields.some((field) => field.value === value);
  }

  //  download csv | xlsx

  exportData(fileType: 'csv' | 'xlsx') {
    const selectedRows = this.selectedRows.filter((user) => this.businessUserData.includes(user));

    if (selectedRows.length === 0) {
      this.appConfig.filterPage.exportData = true;
      this.appConfig.filterPage.exportFileType = fileType;
      this.getBusinessData();
      return;
    }

    const finalData = selectedRows.map((item) => {
      const tempItem: { [key: string]: any } = {};

      if (item.displayName) tempItem['User Name'] = item.displayName;
      if (item.email) tempItem['Email'] = item.email;
      if (item.status) tempItem['Status'] = item.status;
      if (item.userCompany) {
        tempItem['Business Allocated'] = item.userCompany.map((company: any) => company.companyId.businessName).join(', ');
      }

      return tempItem;
    });

    if (fileType === 'csv') {
      this._exportService.exportToCSV(finalData, 'business_users_data');
    } else if (fileType === 'xlsx') {
      this._exportService.exportToXlsx(finalData, 'business_users_data');
    }
  }

  download(response: Blob) {
    this.appConfig.filterPage.exportData = false;
    const blob = new Blob([response], {
      type: 'application/octet-stream'
    });
    if (this.appConfig.filterPage.exportFileType === 'csv') {
      saveAs(blob, 'business_users_data.csv');
    } else {
      saveAs(blob, 'business_users_data.xlsx');
    }
  }

  confirmDelete() {
    this.deleteBusinessDialog = false;
    this._businessService.deleteBusiness(this.deleteOwnerId.id).subscribe({
      next: (response: any) => {
        this.getBusinessData();
        this._messageHandlerService.handleSuccess(response.message);
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }
}

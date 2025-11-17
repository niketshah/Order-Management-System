import { CommonModule } from '@angular/common';
import { Component, ViewChild, inject } from '@angular/core';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { AddAccountantComponent } from '../add-accountant/add-accountant.component';
import { ToolbarModule } from 'primeng/toolbar';
import { Table, TableModule } from 'primeng/table';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { AccountantService } from '../../../services/accountant.service';
import { ListAccountDataModel } from '../../../../shared/models/accountant.model';
import { DetailsTableConfig } from '../../../../shared/models/detailsTableConfig.model';
import { saveAs } from 'file-saver';
import { ExportService } from '../../../../shared/services/export.service';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { FloatLabelModule } from 'primeng/floatlabel';
import { TooltipModule } from 'primeng/tooltip';
import { ConfigureService } from '../../../services/configure.service';
import { EConfigTableName, IConfigureListModel } from '../../../../shared/models/configure.model';
import { ConfigureDialogComponent } from '../../../../shared/components/configure-dialog/configure-dialog.component';
import { Router } from '@angular/router';
import { PermissionService } from '../../../services/permission.service';
import { Store } from '@ngrx/store';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../../shared/models/permission.model';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { LocalStorageKey } from '../../../../shared/constant/localStorageKey.constant';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { IPageChange, IPageSort } from '../../../../shared/models/common.model';
import { EButtonType } from '../../../../shared/models/button.model';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { CommonTableComponent } from '../../../../shared/components/common-table/common-table.component';

@Component({
  selector: 'app-accountant-crud',
  imports: [
    DialogModule,
    TableModule,
    ToolbarModule,
    CommonModule,
    InputTextModule,
    AddAccountantComponent,
    ReactiveFormsModule,
    IconFieldModule,
    InputIconModule,
    FloatLabelModule,
    TooltipModule,
    ConfigureDialogComponent,
    TooltipModule,
    ButtonComponent,
    CommonTableComponent
  ],
  templateUrl: './accountant-crud.component.html',
  styleUrl: './accountant-crud.component.scss'
})
export class AccountantCrudComponent {
  @ViewChild('dt') dt!: Table;

  _fb = inject(FormBuilder);
  _router = inject(Router);
  _accountantService = inject(AccountantService);
  _exportService = inject(ExportService);
  _configureService = inject(ConfigureService);
  _store = inject(Store);
  _permissionService = inject(PermissionService);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);

  appConfig = new AppConfig(this._fb);
  detailsTableConfig: DetailsTableConfig = new DetailsTableConfig();
  buttonType = EButtonType;
  addDialog: boolean = false;
  filterDialog: boolean = false;
  configureDialog: boolean = false;
  isFilterApplied: boolean = false;
  activeInactiveDialog: boolean = false;
  deleteAccountantDialog: boolean = false;

  deleteAccountantId!: ListAccountDataModel;
  activeInactiveAccountant!: ListAccountDataModel;

  selectedRows: ListAccountDataModel[] = [];
  filteredData: ListAccountDataModel[] = [];
  listAccountData: ListAccountDataModel[] = [];

  editData = {
    isEdit: false,
    editInfo: null
  };

  tableName: EConfigTableName = EConfigTableName.ALLOCATE_ACCOUNTANT;

  configureList = [
    { name: 'Accountant Name', value: 'displayName' },
    { name: 'Business Allocation', value: 'businessName' }
  ];

  ngOnInit() {
    this.fetchConfigureSetting();
    this.fetchPermission();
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
          this.getAccountantData();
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
    this.appConfig.permissionAddOrUpload = this._permissionService.hasPermission(permission.permissions, 'Allocate Accountant', 'Add');
    this.appConfig.permissionEdit = this._permissionService.hasPermission(permission.permissions, 'Allocate Accountant', 'Edit');
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permission.permissions, 'Allocate Accountant', 'Enable');
    this.appConfig.permissionDelete = this._permissionService.hasPermission(permission.permissions, 'Allocate Accountant', 'Delete');
    this.appConfig.permissionAssignCredits = this._permissionService.hasPermission(permission.permissions, 'Allocate Accountant', 'Download');
  }

  getAccountantData() {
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

    this._accountantService.getAccountant(params).subscribe({
      next: (response: any) => {
        if (params.includes('exportData=true')) {
          this.downloadFile(response);
        } else {
          this.appConfig.filterPage.exportData = false;
          this.listAccountData = response.data;
          this.filteredData = [...this.listAccountData];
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

  getUserCompanyHistory(event: any) {
    if (event.id) {
      this.detailsTableConfig = {
        display: true,
        param: `userId=${event.id}`,
        apiUrl: `${this._accountantService.getUserCompanyHistory}`,
        detailsTableHeader: 'Company Details',
        columns: [
          {
            field: 'businessName',
            header: 'Company Name',
            type: 'string',
            sortable: true
          },
          { field: 'gstNumber', header: 'GstNumber', type: 'string', sortable: true },
          { field: 'locality', header: 'Locality', type: 'string', sortable: true },
          { field: 'address', header: 'Address', type: 'string', sortable: true }
        ],
        audit: false,
        entityName: ''
      };
    }
  }

  //    filter global

  filterGlobal(event: Event) {
    const input = event.target as HTMLInputElement;
    const value = input.value.toLowerCase();

    this.filteredData = this.listAccountData.filter((item) => {
      // Check if displayName or businessName in userCompany matches the search value
      return item.displayName.toLowerCase().includes(value) || item.userCompany.some((company) => company.companyId.businessName.toLowerCase().includes(value));
    });
  }
  // filter and configure

  filter() {
    this.filterDialog = true;
    this.appConfig.filterForm = this._fb.group({
      searchName: [this.appConfig.filterForm.value.searchName || ''],
      searchBuisness: [this.appConfig.filterForm.value.searchBuisness || '']
    });
    this.appConfig.configureForm = this._fb.group({});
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

    this.isFilterApplied = result.length > 0;

    this.filterDialog = false;
    this.appConfig.filterPage.page = 1;
    this.appConfig.filterPage.limit = 10;
    this.dt?.reset();
    this.getAccountantData();
  }

  configure() {
    this.configureDialog = true;
  }

  fieldContainsValue(value: string): boolean {
    return this.appConfig.filterPage.fields.some((field) => field.value === value);
  }

  applySelections(selectedData: IConfigureListModel[]) {
    this.appConfig.filterPage.fields = selectedData;
    this.getAccountantData();
  }

  editAccountant(owner: any) {
    this.editData.isEdit = true;
    this.editData.editInfo = owner;
    this.addDialog = true;
  }

  onSubmit(index: number) {
    if (index === -1) {
      this.addDialog = false;
      this.editData.isEdit = false;
      this.getAccountantData();
    }
  }

  // delete accountant user
  deleteAccountant(account: ListAccountDataModel) {
    this.deleteAccountantDialog = true;
    this.deleteAccountantId = account;
  }

  confirmDelete() {
    this.deleteAccountantDialog = false;
    this._accountantService.deleteAccountant(this.deleteAccountantId.id).subscribe({
      next: (response: any) => {
        this.getAccountantData();
        this._messageHandlerService.handleSuccess(response.message);
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  onSort(event: IPageSort) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';
    this.getAccountantData();
  }

  onPageChange(event: IPageChange) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getAccountantData();
  }

  onDialogClosed(flag: boolean) {
    this.detailsTableConfig.display = flag;
  }

  // export data
  exportData(fileType: 'csv' | 'xlsx') {
    const selectedRows = this.selectedRows.filter((user) => this.listAccountData.includes(user));

    if (selectedRows.length === 0) {
      this.appConfig.filterPage.exportData = true;
      this.appConfig.filterPage.exportFileType = fileType;
      this.getAccountantData();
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

  downloadFile(response: Blob) {
    this.appConfig.filterPage.exportData = false;
    const blob = new Blob([response], {
      type: 'application/octet-stream'
    });
    if (this.appConfig.filterPage.exportFileType === 'csv') {
      saveAs(blob, 'Accountant Users.csv');
    } else {
      saveAs(blob, 'Accountant Users.xlsx');
    }
  }

  //  active inactive status

  activeInactiveAccountantStatus(accountant: ListAccountDataModel) {
    this.activeInactiveDialog = true;
    this.activeInactiveAccountant = accountant;
  }

  // active inactive
  confirmAction() {
    this.activeInactiveDialog = false;
    let status = this.activeInactiveAccountant.status === 'active' ? 'deactive' : 'active';
    this._accountantService
      .activeInactiveAccountant(this.activeInactiveAccountant.id, {
        status: status
      })
      .subscribe({
        next: () => {
          this.getAccountantData();
          this._messageHandlerService.handleSuccess(`Accountant ${status}`);
        },
        error: (error) => this._messageHandlerService.handleError(error)
      });
  }

  onCloseCompanyDialog() {
    this.detailsTableConfig.display = false;
  }
}

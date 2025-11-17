import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Table, TableModule } from 'primeng/table';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { EButtonType } from '../../../../shared/models/button.model';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { IInstallationReport } from '../../../model/reports.model';
import { AdminReportsService } from '../../../services/admin-reports.service';
import { ETableFieldType, IPageChange, IPageSort, ITableColumn } from '../../../../shared/models/common.model';
import { ToolbarModule } from 'primeng/toolbar';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import saveAs from 'file-saver';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { DialogModule } from 'primeng/dialog';
import { TooltipModule } from 'primeng/tooltip';
import { LookupMasterDataService } from '../../../../shared/services/lookup-master-data.service';
import moment from 'moment';
import { ConfigureDialogComponent } from '../../../../shared/components/configure-dialog/configure-dialog.component';
import { ConfigureService } from '../../../../accomation/services/configure.service';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { EConfigTableName, IConfigureListModel } from '../../../../shared/models/configure.model';
import { ToggleSwitch } from 'primeng/toggleswitch';
import { TableComponent } from '../../../../accomation/components/common/table/table.component';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { SearchComponent } from '../../../../shared/components/search/search.component';

@Component({
  selector: 'app-installation-report',
  imports: [
    TableModule,
    ToolbarModule,
    ButtonComponent,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    ToggleSwitch,
    FormsModule,
    DialogModule,
    ReactiveFormsModule,
    TableComponent,
    TooltipModule,
    ConfigureDialogComponent,
    InputComponent,
    SearchComponent
  ],
  templateUrl: './installation-report.component.html',
  styleUrl: './installation-report.component.scss'
})
export class InstallationReportComponent {
  _fb = inject(FormBuilder);
  _configureService = inject(ConfigureService);
  _localStorageService = inject(LocalStorageService);
  _adminReportsService = inject(AdminReportsService);
  _messageHandlerService = inject(MessageHandlerService);
  _lookupMasterDataService = inject(LookupMasterDataService);

  @ViewChild('dt') dt!: Table;
  @ViewChild('globalFilter') globalFilter!: ElementRef;

  appConfig = new AppConfig(this._fb);

  planData: { id: number; name: string }[] = [];
  installationReportData: IInstallationReport[] = [];
  filteredData: IInstallationReport[] = [];

  buttonType = EButtonType;
  enableFilter: boolean = false;
  isFrozen: boolean = true;
  configureDialog: boolean = false;
  isPremium: boolean = false;
  filterDialog: boolean = false;
  isFilterApplied: boolean = false;

  tableName: EConfigTableName = EConfigTableName.INSTALLATION_REPORT;
  configureList = [
    { name: 'No. Businesses', value: 'companies' },
    { name: 'No. Business Users', value: 'businessUsers' },
    { name: 'No. Accountants', value: 'accountants' }
  ];
  totalRecords: number = 0;
  rows = this.appConfig.filterPage.limit;
  rowsPerPageOptions = [10, 50, 100, 200];
  lazy: boolean = true;
  configureColumns: ITableColumn[] = [];

  columns: ITableColumn[] = [
    { field: 'installationId', header: 'Installation ID', type: ETableFieldType.TEXT },
    { field: 'organizationName', header: 'Organization Name', type: ETableFieldType.TEXT },
    { field: 'crmLeadName', header: 'Lead Name', type: ETableFieldType.TEXT },
    { field: 'crmLeadEmail', header: 'Lead Email', type: ETableFieldType.TEXT, hasTooltip: true },
    { field: 'crmLeadPhone', header: 'Lead Phone', type: ETableFieldType.TEXT },
    { field: 'actualName', header: 'Actual Name', type: ETableFieldType.TEXT, hasTooltip: true },
    { field: 'actualEmail', header: 'Actual Email', type: ETableFieldType.TEXT },
    { field: 'actualPhone', header: 'Actual Phone', type: ETableFieldType.TEXT },
    { field: 'installationDt', header: 'Installation Date', type: ETableFieldType.DATE },
    { field: 'planEndDate', header: 'Plan Expiry Date', type: ETableFieldType.DATE },
    { field: 'planName', header: 'Pack', type: ETableFieldType.TEXT },
    { field: 'companies', header: 'No. Businesses', type: ETableFieldType.TEXT },
    { field: 'businessUsers', header: 'No. Business Users', type: ETableFieldType.TEXT },
    { field: 'accountants', header: 'No. Accountants', type: ETableFieldType.TEXT }
  ];

  ngOnInit(): void {
    this.fetchReports();
    this.fetchPlans();
    this.getTableConfig();
    this.configureColumns = [...this.columns];
  }

  getTableConfig() {
    const tableName = this.tableName;
    const userId = this._localStorageService.getUserId();
    let params = `?tableName=${tableName}&userId=${userId}`;
    this._configureService.getTableConfig(params).subscribe({
      next: (res) => {
        if (res.data) {
          this.applySelections(res.data);
        }
      }
    });
  }

  fetchPlans() {
    this._lookupMasterDataService.getAllPlans().subscribe({
      next: (response) => {
        this.planData = response.data;
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  fetchReports() {
    const filters = this.appConfig.filterForm?.value || {};
    const filterKeys = Object.keys(filters).filter((k) => filters[k] !== '' && filters[k] != null);

    let searchValue: string | null = this.appConfig.filterPage.filterSearch || null;

    if (filterKeys.length) {
      searchValue = null;
    }
    const fromDate = filters.fromDate ? moment(filters.fromDate).format('DD-MM-YYYY') : null;
    const toDate = filters.toDate ? moment(filters.toDate).format('DD-MM-YYYY') : null;

    const body = {
      page: this.appConfig.filterPage.page,
      limit: this.appConfig.filterPage.limit,
      search: searchValue ?? '',
      exportData: this.appConfig.filterPage.exportData,
      exportFileType: this.appConfig.filterPage.exportFileType,
      filterPlan: filters.filterPlan ?? null,
      actualName: filters.actualName ?? null,
      organizationName: filters.organizationName ?? null,
      isPremium: this.isPremium,
      actualEmail: filters.actualEmail ?? null,
      actualPhone: filters.actualPhone ?? null,
      fromDate: fromDate,
      toDate: toDate
    };

    this._adminReportsService.getInstallation(body).subscribe({
      next: (response) => {
        if (this.appConfig.filterPage.exportData) {
          this.download(response as unknown as Blob);
        } else {
          this.appConfig.filterPage.exportData = false;
          this.installationReportData = response.data as IInstallationReport[];
          this.filteredData = [...this.installationReportData];
          this.totalRecords = response.totalCount;
        }
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  applyFilter() {
    this.appConfig.filterPage.page = 1;
    this.appConfig.filterPage.limit = 10;
    this.dt?.reset();
    this.fetchReports();
  }

  exportData(fileType: 'csv' | 'xlsx') {
    this.appConfig.filterPage.exportData = true;
    this.appConfig.filterPage.exportFileType = fileType;
    this.fetchReports();
  }

  download(response: Blob) {
    this.appConfig.filterPage.exportData = false;
    const blob = new Blob([response], {
      type: 'application/octet-stream'
    });
    if (this.appConfig.filterPage.exportFileType === 'csv') {
      saveAs(blob, 'installation-report.csv');
    } else {
      saveAs(blob, 'installation-report.xlsx');
    }
  }

  filter() {
    this.filterDialog = true;
    this.appConfig.filterForm = this._fb.group({
      fromDate: [this.appConfig.filterForm.value.fromDate || ''],
      toDate: [this.appConfig.filterForm.value.toDate || ''],
      organizationName: [this.appConfig.filterForm.value.organizationName || null],
      crmLeadEmail: [this.appConfig.filterForm.value.crmLeadEmail || null],
      crmLeadName: [this.appConfig.filterForm.value.crmLeadName || null],
      actualName: [this.appConfig.filterForm.value.actualName || null],
      actualEmail: [this.appConfig.filterForm.value.actualEmail || null]
    });
  }

  filterGlobal(value: string): void {
    this.appConfig.filterPage.filterSearch = value;
    this.fetchReports();
  }

  getFilterFormControls(controlName: string): FormControl {
    return this.appConfig.filterForm.get(controlName) as FormControl;
  }

  getFormControls(controlName: string): FormControl {
    return this.appConfig.filterForm.get(controlName) as FormControl;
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
    this.fetchReports();
  }

  onPageChange(event: IPageChange): void {
    this.appConfig.filterPage.page = event.first / event.rows + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.fetchReports();
  }

  onSort(event: IPageSort): void {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order === 1 ? 'ASC' : 'DESC';
    this.fetchReports();
  }

  applySelections(selectedData: IConfigureListModel[]) {
    this.appConfig.filterPage.fields = selectedData;
    const selectedValues = new Set(selectedData.map(({ value }) => value));
    this.columns = this.configureColumns.filter((col) => !this.configureList.find((x) => x.value === col.field) || selectedValues.has(col.field));
    this.fetchReports();
  }

  fieldContainsValue(value: string): boolean {
    return this.appConfig.filterPage.fields.some((field) => field.value === value);
  }

  configure() {
    this.configureDialog = true;
  }

  reloadFrozen() {
    this.isFrozen = false;
    setTimeout(() => {
      this.isFrozen = true;
    }, 300);
  }
}

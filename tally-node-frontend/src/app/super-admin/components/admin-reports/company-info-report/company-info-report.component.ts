import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Table, TableModule } from 'primeng/table';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { EButtonType } from '../../../../shared/models/button.model';
import { ETableFieldType, IPageChange, IPageSort, ITableColumn } from '../../../../shared/models/common.model';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { ICompanyInfoReport } from '../../../model/reports.model';
import { AdminReportsService } from '../../../services/admin-reports.service';
import { ToolbarModule } from 'primeng/toolbar';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { saveAs } from 'file-saver';
import { LookupMasterDataService } from '../../../../shared/services/lookup-master-data.service';
import { IndustryModel } from '../../../../shared/models/company.model';
import { AuthService } from '../../../../shared/services/auth.service';
import { UtilityService } from '../../../../accomation/services/utility.service';
import { Popover, PopoverModule } from 'primeng/popover';
import { ConfigureDialogComponent } from '../../../../shared/components/configure-dialog/configure-dialog.component';
import { EConfigTableName, IConfigureListModel } from '../../../../shared/models/configure.model';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { ConfigureService } from '../../../../accomation/services/configure.service';
import { TableComponent } from '../../../../accomation/components/common/table/table.component';
import { DialogModule } from 'primeng/dialog';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { SearchComponent } from '../../../../shared/components/search/search.component';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';
@Component({
  selector: 'app-company-info-report',
  imports: [
    ToolbarModule,
    TableModule,
    IconFieldModule,
    InputIconModule,
    PopoverModule,
    InputTextModule,
    ButtonComponent,
    TableComponent,
    ConfigureDialogComponent,
    DialogModule,
    InputComponent,
    ReactiveFormsModule,
    SearchComponent,
    InputSelectComponent
  ],
  templateUrl: './company-info-report.component.html',
  styleUrl: './company-info-report.component.scss'
})
export class CompanyInfoReportComponent {
  _fb = inject(FormBuilder);
  _authService = inject(AuthService);
  _utilityService = inject(UtilityService);
  _configureService = inject(ConfigureService);
  _localStorageService = inject(LocalStorageService);
  _adminReportsService = inject(AdminReportsService);
  _messageHandlerService = inject(MessageHandlerService);
  _lookupMasterDataService = inject(LookupMasterDataService);

  appConfig = new AppConfig(this._fb);
  @ViewChild('op') op!: Popover;
  @ViewChild('dt') dt!: Table;
  @ViewChild('globalFilter') globalFilter!: ElementRef;
  popUpInfo: { org: ICompanyInfoReport | null } = {
    org: null
  };
  planData: { id: number; name: string }[] = [];
  industryData: IndustryModel[] = [];
  companyInfoReportData: ICompanyInfoReport[] = [];
  buttonType = EButtonType;
  configureDialog: boolean = false;
  enableFilter: boolean = false;
  isFrozen: boolean = true;
  filterDialog: boolean = false;

  tableName: EConfigTableName = EConfigTableName.COMPANY_REPORT;
  configureList = [
    { name: 'Expenses', value: 'expense' },
    { name: 'Purchase/Expense Excel', value: 'expenseExcel' },
    { name: 'Sales', value: 'sale' },
    { name: 'Sales Excel', value: 'saleExcel' },
    { name: 'Bank', value: 'bank' },
    { name: 'Bank Excel', value: 'bankExcel' }
  ];

  totalRecords: number = 0;
  rows = this.appConfig.filterPage.limit;
  rowsPerPageOptions = [10, 50, 100, 200];
  lazy: boolean = true;
  configureColumns: ITableColumn[] = [];

  columns: ITableColumn[] = [
    { field: 'companyId', header: 'Company ID', type: ETableFieldType.TEXT },
    { field: 'installationId', header: 'Installation ID', type: ETableFieldType.TEXT },
    { field: 'organizationName', header: 'Organization Name', type: ETableFieldType.TEXT },
    { field: 'tallyCompanyName', header: 'Tally Company Name', type: ETableFieldType.TEXT },
    { field: 'businessName', header: 'Business Name', type: ETableFieldType.TEXT },
    { field: 'gstNumber', header: 'GST Number', type: ETableFieldType.TEXT },
    { field: 'createdDt', header: 'Registration Date', type: ETableFieldType.DATE },
    { field: 'planName', header: 'Pack', type: ETableFieldType.TEXT },
    { field: 'industry', header: 'Industry', type: ETableFieldType.TEXT },
    { field: 'isActive', header: 'Is Active', type: ETableFieldType.TEXT },
    {
      field: 'expense',
      header: 'Purchase/Expense',
      type: ETableFieldType.TEXT,
      children: [
        { field: 'expense.inbox', header: 'Inbox', type: ETableFieldType.TEXT },
        { field: 'expense.review', header: 'Review', type: ETableFieldType.TEXT },
        { field: 'expense.archive', header: 'Archive', type: ETableFieldType.TEXT },
        { field: 'expense.deleted', header: 'Deleted', type: ETableFieldType.TEXT },
        { field: 'expense.total', header: 'Total', type: ETableFieldType.TEXT }
      ]
    },
    {
      field: 'expenseExcel',
      header: 'Purchase/Expense Excel',
      type: ETableFieldType.TEXT,
      children: [
        { field: 'expenseExcel.inbox', header: 'Inbox', type: ETableFieldType.TEXT },
        { field: 'expenseExcel.review', header: 'Review', type: ETableFieldType.TEXT },
        { field: 'expenseExcel.archive', header: 'Archive', type: ETableFieldType.TEXT },
        { field: 'expenseExcel.deleted', header: 'Deleted', type: ETableFieldType.TEXT },
        { field: 'expenseExcel.total', header: 'Total', type: ETableFieldType.TEXT }
      ]
    },
    {
      field: 'sale',
      header: 'Sales',
      type: ETableFieldType.TEXT,
      children: [
        { field: 'sale.inbox', header: 'Inbox', type: ETableFieldType.TEXT },
        { field: 'sale.review', header: 'Review', type: ETableFieldType.TEXT },
        { field: 'sale.archive', header: 'Archive', type: ETableFieldType.TEXT },
        { field: 'sale.deleted', header: 'Deleted', type: ETableFieldType.TEXT },
        { field: 'sale.total', header: 'Total', type: ETableFieldType.TEXT }
      ]
    },
    {
      field: 'saleExcel',
      header: 'Sales Excel',
      type: ETableFieldType.TEXT,
      children: [
        { field: 'saleExcel.inbox', header: 'Inbox', type: ETableFieldType.TEXT },
        { field: 'saleExcel.review', header: 'Review', type: ETableFieldType.TEXT },
        { field: 'saleExcel.archive', header: 'Archive', type: ETableFieldType.TEXT },
        { field: 'saleExcel.deleted', header: 'Deleted', type: ETableFieldType.TEXT },
        { field: 'saleExcel.total', header: 'Total', type: ETableFieldType.TEXT }
      ]
    },
    {
      field: 'bank',
      header: 'Bank (PDF)',
      type: ETableFieldType.TEXT,
      children: [
        { field: 'bank.inbox', header: 'Inbox', type: ETableFieldType.TEXT },
        { field: 'bank.review', header: 'Review', type: ETableFieldType.TEXT },
        { field: 'bank.archive', header: 'Archive', type: ETableFieldType.TEXT },
        { field: 'bank.deleted', header: 'Deleted', type: ETableFieldType.TEXT },
        { field: 'bank.total', header: 'Total', type: ETableFieldType.TEXT }
      ]
    },
    {
      field: 'bankExcel',
      header: 'Bank (Excel)',
      type: ETableFieldType.TEXT,
      children: [
        { field: 'bankExcel.inbox', header: 'Inbox', type: ETableFieldType.TEXT },
        { field: 'bankExcel.review', header: 'Review', type: ETableFieldType.TEXT },
        { field: 'bankExcel.archive', header: 'Archive', type: ETableFieldType.TEXT },
        { field: 'bankExcel.deleted', header: 'Deleted', type: ETableFieldType.TEXT },
        { field: 'bankExcel.total', header: 'Excel Total', type: ETableFieldType.TEXT }
      ]
    }
  ];

  ngOnInit(): void {
    this.fetchReports();
    this.fetchPlans();
    this.fetchIndustry();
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

  fetchIndustry() {
    this._authService.getIndustry().subscribe({
      next: (response: any) => {
        this.industryData = this._utilityService.sortDropdown(response.data, 'name');
        console.log(this.industryData);
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  fetchReports() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;
    if (this.appConfig.filterPage.exportData) {
      params += `&exportData=true&exportFileType=${this.appConfig.filterPage.exportFileType}`;
    }
    const filters = this.appConfig.filterForm?.value || {};
    const filterKeys = Object.keys(filters).filter((k) => filters[k] !== '' && filters[k] != null);
    filterKeys.forEach((key) => {
      params += `&${key}=${encodeURIComponent(filters[key])}`;
    });
    if (!filterKeys.length && this.appConfig.filterPage.filterSearch) {
      params += `&search=${encodeURIComponent(this.appConfig.filterPage.filterSearch)}`;
    }

    this._adminReportsService.getCompanyInfo(params).subscribe({
      next: (response) => {
        if (this.appConfig.filterPage.exportData) {
          this.download(response as unknown as Blob);
        } else {
          this.appConfig.filterPage.exportData = false;
          this.companyInfoReportData = response.data as unknown as ICompanyInfoReport[];
          this.totalRecords = response.totalCount;
          this.reloadFrozen();
        }
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  filterGlobal(value: string): void {
    this.appConfig.filterPage.filterSearch = value;
    this.fetchReports();
  }

  filter() {
    this.filterDialog = true;
    this.appConfig.filterForm = this._fb.group({
      fromDate: [this.appConfig.filterForm.value.fromDate || ''],
      toDate: [this.appConfig.filterForm.value.toDate || ''],
      organizationName: [this.appConfig.filterForm.value.organizationName || null],
      tallyCompany: [this.appConfig.filterForm.value.tallyCompany || null],
      businessName: [this.appConfig.filterForm.value.businessName || null],
      industry: [this.appConfig.filterForm.value.industry || null]
    });
  }

  getFormControls(controlName: string): FormControl {
    return this.appConfig.filterForm.get(controlName) as FormControl;
  }

  onFilterFormSubmit() {
    const fromData = {
      ...this.appConfig.filterForm.value
    };

    let result = Object.keys(fromData)
      .filter((key) => {
        const value = fromData[key];
        return value !== null && value !== '';
      })
      .map((key) => `${key}=${encodeURIComponent(fromData[key])}`)
      .join('&');

    this.appConfig.filterPage.filterSearch = result;
    this.filterDialog = false;
    this.appConfig.filterPage.page = 1;
    this.appConfig.filterPage.limit = 10;
    this.dt?.reset();
    this.fetchReports();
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
      saveAs(blob, 'company-info-report.csv');
    } else {
      saveAs(blob, 'company-info-report.xlsx');
    }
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

  showPopover(event: MouseEvent | KeyboardEvent, org: ICompanyInfoReport) {
    this.popUpInfo.org = org.crmLeadName || org.crmLeadEmail ? org : null;
    setTimeout(() => {
      this.op.show(event);
    }, 50);

    if (this.op.container) {
      this.op.align();
    }
  }

  applySelections(selectedData: IConfigureListModel[]) {
    this.appConfig.filterPage.fields = selectedData;
    const selectedValues = new Set(selectedData.map(({ value }) => value));
    this.columns = this.configureColumns.filter((col) => !col.children || selectedValues.has(col.field));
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

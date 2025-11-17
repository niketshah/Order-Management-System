import { Component, inject } from '@angular/core';
import { ToolbarModule } from 'primeng/toolbar';
import { SearchComponent } from '../../../../shared/components/search/search.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { TableComponent } from '../../../../accomation/components/common/table/table.component';
import { DialogModule } from 'primeng/dialog';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { FormBuilder, FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { EButtonType } from '../../../../shared/models/button.model';
import { AdminReportsService } from '../../../services/admin-reports.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { IUsageInfoReport } from '../../../model/reports.model';
import { ETableFieldType, IPageChange, IPageSort, ITableColumn } from '../../../../shared/models/common.model';
import { saveAs } from 'file-saver';
import { ToggleSwitchModule } from 'primeng/toggleswitch';

@Component({
  selector: 'app-usage-report',
  imports: [ToolbarModule, SearchComponent, ButtonComponent, TableComponent, DialogModule, InputComponent, ReactiveFormsModule, FormsModule, ToggleSwitchModule],
  templateUrl: './usage-report.component.html',
  styleUrl: './usage-report.component.scss'
})
export class UsageReportComponent {
  _fb = inject(FormBuilder);
  _adminReportsService = inject(AdminReportsService);
  _messageHandlerService = inject(MessageHandlerService);
  isPaidPlanOnly: boolean = false;
  isInActiveUsers: boolean = false;
  appConfig = new AppConfig(this._fb);

  buttonType = EButtonType;
  filterDialog: boolean = false;
  userInfoReportData: IUsageInfoReport[] = [];

  lazy: boolean = true;
  totalRecords: number = 0;
  rows = this.appConfig.filterPage.limit;
  rowsPerPageOptions = [10, 20, 50, 100];

  columns: ITableColumn[] = [
    { field: 'installationId', header: 'Installation ID', type: ETableFieldType.TEXT },
    { field: 'userId', header: 'User ID', type: ETableFieldType.TEXT },
    { field: 'displayName', header: 'Display Name', type: ETableFieldType.TEXT },
    { field: 'totalSaleUploadExcel', header: 'Total Sale Excel Upload', type: ETableFieldType.TEXT },
    { field: 'totalSalesFromExcel', header: 'Total Sale From Excel', type: ETableFieldType.TEXT },
    { field: 'totalSaleUploadPdf', header: 'Total Sale PDF Upload', type: ETableFieldType.TEXT },
    { field: 'totalSalesFromOCR', header: 'Total Sale From OCR', type: ETableFieldType.TEXT },
    { field: 'totalExpenseUploadExcel', header: 'Total Expense Excel Upload', type: ETableFieldType.TEXT },
    { field: 'totalExpensesFromExcel', header: 'Total Expense From Excel', type: ETableFieldType.TEXT },
    { field: 'totalExpenseUploadPdf', header: 'Total Expense PDF Upload', type: ETableFieldType.TEXT },
    { field: 'totalExpensesFromOCR', header: 'Total Expense From OCR', type: ETableFieldType.TEXT },
    { field: 'bankXlsUploads', header: 'Total Bank Excel Upload', type: ETableFieldType.TEXT },
    { field: 'totalTransactionsFromExcel', header: 'Total Bank Transaction From Excel', type: ETableFieldType.TEXT },
    { field: 'bankPdfUploads', header: 'Total Bank PDF Upload', type: ETableFieldType.TEXT },
    { field: 'totalTransactionsFromOCR', header: 'Total Bank Transaction From OCR', type: ETableFieldType.TEXT },
    { field: 'lastActivityAt', header: 'Last Activity At', type: ETableFieldType.DATETIME },
    { field: 'activityCountInRange', header: 'Total Activity', type: ETableFieldType.TEXT },
    { field: 'lastLoginAt', header: 'Last Login At', type: ETableFieldType.DATETIME }
  ];

  ngOnInit(): void {
    this.fetchReports();
  }

  fetchReports() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;
    if (this.appConfig.filterPage.exportData) {
      params += `&exportData=true&exportFileType=${this.appConfig.filterPage.exportFileType}`;
    }

    const filters = this.appConfig.filterForm?.value || {};
    const filtersKeys = Object.keys(filters).filter((k) => filters[k] !== '' && filters[k] != null);
    filtersKeys.forEach((key) => {
      params += `&${key}=${encodeURIComponent(filters[key])}`;
    });
    if (this.isPaidPlanOnly) {
      params += `&isPaidPlanOnly=true`;
    }
    if (this.isInActiveUsers) {
      params += `&isInActiveUsers=true`;
    }

    if (!filtersKeys.length && this.appConfig.filterPage.filterSearch) {
      params += `&search=${encodeURIComponent(this.appConfig.filterPage.filterSearch)}`;
    }

    this._adminReportsService.getUsageInfo(params).subscribe({
      next: (response) => {
        if (this.appConfig.filterPage.exportData) {
          this.download(response as unknown as Blob);
        } else {
          this.appConfig.filterPage.exportData = false;
          this.userInfoReportData = response.data as unknown as IUsageInfoReport[];
          this.totalRecords = response.totalCount;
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
      saveAs(blob, 'user-info-report.csv');
    } else {
      saveAs(blob, 'user-info-report.xlsx');
    }
  }

  onPageChange(event: IPageChange): void {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.fetchReports();
  }

  onSort(event: IPageSort): void {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order === 1 ? 'ASC' : 'DESC';
    this.fetchReports();
  }

  filter() {
    this.filterDialog = true;
    this.appConfig.filterForm = this._fb.group({
      displayName: [this.appConfig.filterForm.value.displayName || ''],
      email: [this.appConfig.filterForm.value.email || ''],
      number: [this.appConfig.filterForm.value.number || ''],
      fromDate: [this.appConfig.filterForm.value.fromDate ? new Date(this.appConfig.filterForm.value.fromDate) : null],
      toDate: [this.appConfig.filterForm.value.toDate ? new Date(this.appConfig.filterForm.value.toDate) : null]
    });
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
    this.fetchReports();
  }

  getFormControls(controlName: string): FormControl {
    return this.appConfig.filterForm.get(controlName) as FormControl;
  }
}

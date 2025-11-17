import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Table, TableModule } from 'primeng/table';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { EButtonType } from '../../../../shared/models/button.model';
import { ETableFieldType, IPageChange, IPageSort, ITableColumn } from '../../../../shared/models/common.model';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { ISubscriptionReport } from '../../../model/reports.model';
import { AdminReportsService } from '../../../services/admin-reports.service';
import { ToolbarModule } from 'primeng/toolbar';
import { saveAs } from 'file-saver';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { LookupMasterDataService } from '../../../../shared/services/lookup-master-data.service';
import { TooltipModule } from 'primeng/tooltip';
import { TableComponent } from '../../../../accomation/components/common/table/table.component';
import { SearchComponent } from '../../../../shared/components/search/search.component';
import { DialogModule } from 'primeng/dialog';
import { InputComponent } from '../../../../shared/components/input/input.component';

@Component({
  selector: 'app-subscriptions-report',
  imports: [
    ToolbarModule,
    TableModule,
    ButtonComponent,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    TooltipModule,
    TableComponent,
    SearchComponent,
    DialogModule,
    ReactiveFormsModule,
    InputComponent
  ],
  templateUrl: './subscriptions-report.component.html',
  styleUrl: './subscriptions-report.component.scss'
})
export class SubscriptionsReportComponent {
  _fb = inject(FormBuilder);
  _adminReportsService = inject(AdminReportsService);
  _messageHandlerService = inject(MessageHandlerService);
  _lookupMasterDataService = inject(LookupMasterDataService);

  @ViewChild('dt') dt!: Table;
  @ViewChild('globalFilter') globalFilter!: ElementRef;

  appConfig = new AppConfig(this._fb);
  buttonType = EButtonType;

  planData: { id: number; name: string }[] = [];
  subscriptionReportData: ISubscriptionReport[] = [];

  enableFilter: boolean = false;
  filterDialog: boolean = false;
  totalRecords: number = 0;
  rows = this.appConfig.filterPage.limit;
  rowsPerPageOptions = [10, 20, 50, 100];
  lazy: boolean = true;

  columns: ITableColumn[] = [
    { field: 'installationId', header: 'Installation ID', type: ETableFieldType.TEXT },
    { field: 'subscriptionId', header: 'Subscription ID', type: ETableFieldType.TEXT },
    { field: 'organizationName', header: 'Organization Name', type: ETableFieldType.TEXT },
    { field: 'leadEmail', header: 'Actual Email', type: ETableFieldType.TEXT, hasTooltip: true },
    { field: 'leadPhone', header: 'Actual Phone', type: ETableFieldType.TEXT },
    { field: 'planName', header: 'Plan Name', type: ETableFieldType.TEXT },
    { field: 'planType', header: 'Plan Type', type: ETableFieldType.TEXT },
    { field: 'noOfBusiness', header: 'No. of Business', type: ETableFieldType.TEXT },
    { field: 'noOfBusinessUsed', header: 'No. of Business In Use', type: ETableFieldType.TEXT },
    { field: 'noOfUser', header: 'No. of User', type: ETableFieldType.TEXT },
    { field: 'noOfUserUsed', header: 'No. of Users In Use', type: ETableFieldType.TEXT },
    { field: 'noOfCredit', header: 'No. of Credit', type: ETableFieldType.TEXT },
    { field: 'createdAt', header: 'Installation Date', type: ETableFieldType.DATE },
    { field: 'planPendingDay', header: 'Remaining Plan Day', type: ETableFieldType.TEXT }
  ];

  ngOnInit(): void {
    this.fetchReports();
    this.fetchPlans();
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
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;
    if (this.appConfig.filterPage.exportData) {
      params += `&exportData=true&exportFileType=${this.appConfig.filterPage.exportFileType}`;
    }
    const filters = this.appConfig.filterForm?.value || {};
    const filterKeys = Object.keys(filters).filter((k) => filters[k] !== '' && filters[k] != null);
    filterKeys.forEach((key) => {
      let value = filters[key];
      if (value instanceof Date || (typeof value === 'string' && !isNaN(Date.parse(value)))) {
        value = new Date(value).toISOString();
      }
      params += `&${key}=${encodeURIComponent(value)}`;
    });
    if (!filterKeys.length && this.appConfig.filterPage.filterSearch) {
      params += `&search=${encodeURIComponent(this.appConfig.filterPage.filterSearch)}`;
    }

    this._adminReportsService.getSubscription(params).subscribe({
      next: (response) => {
        if (this.appConfig.filterPage.exportData) {
          this.download(response as unknown as Blob);
        } else {
          this.appConfig.filterPage.exportData = false;
          this.subscriptionReportData = response.data as unknown as ISubscriptionReport[];
          this.totalRecords = response.totalCount;
        }
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  filterGlobal(event: string): void {
    this.appConfig.filterPage.filterSearch = event?.trim()?.toLowerCase() || '';
    this.fetchReports();
  }

  filter() {
    this.filterDialog = true;
    this.appConfig.filterForm = this._fb.group({
      fromDate: [this.appConfig.filterForm.value.fromDate || ''],
      toDate: [this.appConfig.filterForm.value.toDate || ''],
      organizationName: this.appConfig.filterForm.value.organizationName || null,
      email: this.appConfig.filterForm.value.email || null,
      phoneNumber: this.appConfig.filterForm.value.phoneNumber || null,
      planName: this.appConfig.filterForm.value.planName || null
    });
  }

  getFilterFormControls(controlName: string): FormControl {
    return this.appConfig.filterForm.get(controlName) as FormControl;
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
      saveAs(blob, 'subscription-report.csv');
    } else {
      saveAs(blob, 'subscription-report.xlsx');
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
}

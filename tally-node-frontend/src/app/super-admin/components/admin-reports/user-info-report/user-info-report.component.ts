import { Component, ElementRef, inject, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { Table } from 'primeng/table';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { EButtonType } from '../../../../shared/models/button.model';
import { ETableFieldType, IPageChange, IPageSort, ITableColumn } from '../../../../shared/models/common.model';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { IUserInfoReport } from '../../../model/reports.model';
import { AdminReportsService } from '../../../services/admin-reports.service';
import { ToolbarModule } from 'primeng/toolbar';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { saveAs } from 'file-saver';
import { TableComponent } from '../../../../accomation/components/common/table/table.component';
import { SearchComponent } from '../../../../shared/components/search/search.component';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { DialogModule } from 'primeng/dialog';
import moment from 'moment';

@Component({
  selector: 'app-user-info-report',
  imports: [ToolbarModule, ButtonComponent, IconFieldModule, InputIconModule, TableComponent, SearchComponent, InputComponent, DialogModule, ReactiveFormsModule],
  templateUrl: './user-info-report.component.html',
  styleUrl: './user-info-report.component.scss'
})
export class UserInfoReportComponent {
  @ViewChild('dt') dt!: Table;
  @ViewChild('globalFilter') globalFilter!: ElementRef;

  _fb = inject(FormBuilder);
  _adminReportsService = inject(AdminReportsService);
  _messageHandlerService = inject(MessageHandlerService);

  appConfig = new AppConfig(this._fb);

  buttonType = EButtonType;
  filterDialog: boolean = false;
  userInfoReportData: IUserInfoReport[] = [];

  lazy: boolean = true;
  totalRecords: number = 0;
  rows = this.appConfig.filterPage.limit;
  rowsPerPageOptions = [10, 20, 50, 100];

  columns: ITableColumn[] = [
    { field: 'installationId', header: 'Installation ID', type: ETableFieldType.TEXT },
    { field: 'userId', header: 'User ID', type: ETableFieldType.TEXT },
    { field: 'displayName', header: 'Display Name', type: ETableFieldType.TEXT },
    { field: 'designation', header: 'Designation', type: ETableFieldType.TEXT },
    { field: 'number', header: 'Number', type: ETableFieldType.TEXT },
    { field: 'email', header: 'Email', type: ETableFieldType.TEXT },
    { field: 'totalWebLogin', header: 'Number of Web Logins', type: ETableFieldType.TEXT },
    { field: 'totalExeLogin', header: 'Number of Exe Logins', type: ETableFieldType.TEXT },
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

    if (!filtersKeys.length && this.appConfig.filterPage.filterSearch) {
      params += `&search=${encodeURIComponent(this.appConfig.filterPage.filterSearch)}`;
    }

    this._adminReportsService.getUserInfo(params).subscribe({
      next: (response) => {
        if (this.appConfig.filterPage.exportData) {
          this.download(response as unknown as Blob);
        } else {
          this.appConfig.filterPage.exportData = false;
          this.userInfoReportData = response.data as unknown as IUserInfoReport[];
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
    this.dt?.reset();
    this.fetchReports();
  }

  getFormControls(controlName: string): FormControl {
    return this.appConfig.filterForm.get(controlName) as FormControl;
  }
}

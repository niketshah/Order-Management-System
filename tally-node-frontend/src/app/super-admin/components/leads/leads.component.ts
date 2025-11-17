import { Component, inject, ViewChild } from '@angular/core';
import { Table } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { LeadService } from '../../services/lead.service';
import { LeadConversion } from '../../model/common.model';
import { AppConfig } from '../../../shared/models/appConfig.model';
import { FormBuilder, FormControl, ReactiveFormsModule } from '@angular/forms';
import { ETableFieldType, IPageChange, IPageSort, ITableColumn } from '../../../shared/models/common.model';
import { SearchComponent } from '../../../shared/components/search/search.component';
import { TableComponent } from '../../../accomation/components/common/table/table.component';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { EButtonType } from '../../../shared/models/button.model';
import { DialogModule } from 'primeng/dialog';
import { InputComponent } from '../../../shared/components/input/input.component';
import saveAs from 'file-saver';

@Component({
  selector: 'app-leads',
  imports: [ToolbarModule, TableComponent, SearchComponent, ButtonComponent, DialogModule, ReactiveFormsModule, InputComponent],
  templateUrl: './leads.component.html',
  styleUrl: './leads.component.scss'
})
export class LeadsComponent {
  _leadService = inject(LeadService);
  _fb = inject(FormBuilder);
  appConfig = new AppConfig(this._fb);
  buttonType = EButtonType;
  filterDialog: boolean = false;
  leads: LeadConversion[] = [];
  filteredData: LeadConversion[] = [];
  totalRecords: number = 0;
  rows = this.appConfig.filterPage.limit;
  rowsPerPageOptions = [10, 50, 100, 200];
  lazy = true;

  @ViewChild('dt') dt!: Table;

  columns: ITableColumn[] = [
    { field: 'name', header: 'Name', type: ETableFieldType.TEXT },
    { field: 'email', header: 'Email ID', type: ETableFieldType.TEXT },
    { field: 'number', header: 'Mobile Number', type: ETableFieldType.TEXT },
    { field: 'organizationName', header: 'Organization Name', type: ETableFieldType.TEXT },
    { field: 'leadDetails.noOfAcc', header: 'No Of Acc', type: ETableFieldType.TEXT },
    { field: 'leadDetails.currAccSoftware', header: 'Current Software', type: ETableFieldType.TEXT },
    { field: 'leadDetails.industryId.name', header: 'Industry Name', type: ETableFieldType.TEXT },
    { field: 'status', header: 'Status', type: ETableFieldType.TEXT }
  ];

  ngOnInit(): void {
    this.fetchLeadStatus();
  }

  fetchLeadStatus(): void {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;
    if (this.appConfig.filterPage.exportData) {
      params += `&exportData=true&exportFileType=${this.appConfig.filterPage.exportFileType}`;
    }
    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder) {
      params += `&sortBy=${encodeURIComponent(this.appConfig.filterPage.sortBy)}`;
      params += `&sortOrder=${encodeURIComponent(this.appConfig.filterPage.sortOrder)}`;
    }

    // ✅ Only pass search if it’s a real fuzzy string
    const search = this.appConfig.filterPage.filterSearch?.trim();
    if (search && !search.includes('=') && !search.includes('&')) {
      params += `&search=${encodeURIComponent(search)}`;
    }

    const filters = this.appConfig.filterForm?.value || {};
    Object.keys(filters).forEach((key) => {
      let value = filters[key];
      if (value instanceof Date) {
        value = value.toISOString();
      }
      if (value !== '' && value != null) {
        params += `&${encodeURIComponent(key)}=${encodeURIComponent(value)}`;
      }
    });

    this._leadService.getLeadStatus(params).subscribe({
      next: (response) => {
        if (this.appConfig.filterPage.exportData) {
          this.download(response as unknown as Blob);
        } else {
          this.leads = response.data as unknown as LeadConversion[];
          this.filteredData = [...this.leads];
          this.totalRecords = response.totalCount;
        }
      },
      error: (error) => {
        console.error('Error fetching leads:', error);
      }
    });
  }

  onPageChange(event: IPageChange) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.fetchLeadStatus();
  }

  onSort(event: IPageSort): void {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order === 1 ? 'ASC' : 'DESC';
    this.fetchLeadStatus();
  }
  filterGlobal(value: string): void {
    this.appConfig.filterPage.filterSearch = value;
    this.appConfig.filterPage.page = 1;
    this.fetchLeadStatus();
  }

  getFormControls(controlName: string): FormControl {
    return this.appConfig.filterForm.get(controlName) as FormControl;
  }
  filter() {
    this.filterDialog = true;
    this.appConfig.filterForm = this._fb.group({
      fromDate: [this.appConfig.filterForm.value.fromDate || ''],
      toDate: [this.appConfig.filterForm.value.toDate || ''],
      name: [this.appConfig.filterForm.value.name || null],
      email: [this.appConfig.filterForm.value.email || null],
      organizationName: [this.appConfig.filterForm.value.organizationName || null]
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
    this.fetchLeadStatus();
  }

  exportData(fileType: 'csv' | 'xlsx') {
    this.appConfig.filterPage.exportData = true;
    this.appConfig.filterPage.exportFileType = fileType;
    this.fetchLeadStatus();
  }

  download(response: Blob) {
    this.appConfig.filterPage.exportData = false;
    const blob = new Blob([response], {
      type: 'application/octet-stream'
    });
    if (this.appConfig.filterPage.exportFileType === 'csv') {
      saveAs(blob, 'lead-details.csv');
    } else {
      saveAs(blob, 'lead-details.xlsx');
    }
  }
}

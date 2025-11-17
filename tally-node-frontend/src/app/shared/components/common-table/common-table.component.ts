import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { DetailsTableConfig } from '../../models/detailsTableConfig.model';
import { Config, SharedService } from '../../services/shared.service';
import { Observable } from 'rxjs';
import { MessageHandlerService } from '../../services/message-handler.service';
import { DialogModule } from 'primeng/dialog';
import { TableModule } from 'primeng/table';
import { DatePipe } from '@angular/common';
import { IFilterPage, IPageChange, IPageSort } from '../../models/common.model';

@Component({
  selector: 'app-common-table',
  imports: [DialogModule, TableModule, DatePipe],
  templateUrl: './common-table.component.html',
  styleUrl: './common-table.component.scss'
})
export class CommonTableComponent {

  _detailsTableConfig: DetailsTableConfig = new DetailsTableConfig();

  @Input()
  set detailsTableConfig(value: Config) {
    this._detailsTableConfig = value;
  }

  @Output() dialogClosed: EventEmitter<boolean> = new EventEmitter<boolean>();

  _sharedService = inject(SharedService)
  _messageHandleService = inject(MessageHandlerService)


  filteredData: any[] = [];
  loading: boolean = true;
  filterPage: IFilterPage = {
    page: 1,
    limit: 10,
    totalRecords: 0,
    sortOrder: "ASC",
    sortBy: "",
  };

  ngOnInit() {
    if (
      this._detailsTableConfig &&
      (this._detailsTableConfig.apiUrl || this._detailsTableConfig.audit)
    ) {
      this.loadData();
    }
  }

  loadData() {
    this.loading = true;

    let params = `page=${this.filterPage.page}&limit=${this.filterPage.limit}`

    if (this.filterPage.sortBy && this.filterPage.sortOrder) {
      params += `&sortBy=${this.filterPage.sortBy}&sortOrder=${this.filterPage.sortOrder}`;
    }

    if (this._detailsTableConfig.param) {
      params += `&${this._detailsTableConfig.param}`
    }

    if (this._detailsTableConfig.audit) {
      params = `?entityName=${this._detailsTableConfig.entityName}&${params}`;
      this.fetchData(this._sharedService.auditHistoryData(params));
    } else {
      params = `?${params}`;
      this.fetchData(
        this._sharedService.getData(
          `${this._detailsTableConfig.apiUrl}${params}`
        )
      );
    }
  }

  private fetchData(apiCall: Observable<any>) {
    apiCall.subscribe({
      next: (response: any) => {
        this.filteredData = response.data;
        this.filterPage.totalRecords = response.totalCount;
        this.loading = false;
      },
      error: (error) => {
        this.loading = false;
        this._messageHandleService.handleError(error);
      },
    });
  }

  toggleIcon(item: any, iconField: string) {
    item[iconField] = true;
  }

  onPageChange(event: IPageChange) {
    const pageIndex = event.first / event.rows;
    this.filterPage.page = pageIndex + 1;
    this.filterPage.limit = event.rows;
    this.loadData();
  }

  closeDialog() {
    this._detailsTableConfig.display = false;
    this.dialogClosed.emit(true);
  }

  onSort(event: IPageSort) {
    this.filterPage.sortBy = event.field;
    this.filterPage.sortOrder = event.order == 1 ? "ASC" : "DESC";
    this.loadData();
  }
}

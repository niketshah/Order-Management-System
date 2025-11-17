import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { TableModule, TablePageEvent } from 'primeng/table';
import { EButtonType } from '../../../../shared/models/button.model';
import { FormBuilder } from '@angular/forms';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { EModuleType, IBulkFiles } from '../../../../shared/models/bulkUpload.model';
import { BulkUploadService } from '../../../services/bulk-upload.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { DatePipe } from '@angular/common';
import { SharedService } from '../../../../shared/services/shared.service';
import { DialogModule } from 'primeng/dialog';
import { ButtonComponent } from '../../../../shared/components/button/button.component';

@Component({
  selector: 'app-bulk-upload-files',
  imports: [TableModule, DatePipe, DialogModule, ButtonComponent],
  templateUrl: './bulk-upload-files.component.html',
  styleUrl: './bulk-upload-files.component.scss'
})
export class BulkUploadFilesComponent {
  @Input({ required: true }) showListFiles: boolean = false;
  @Input({ required: true }) moduleType!: EModuleType;
  @Output() onHide: EventEmitter<void> = new EventEmitter();
  _fb = inject(FormBuilder);
  _sharedService = inject(SharedService);
  _bulkUploadService = inject(BulkUploadService);
  _messageHandlerService = inject(MessageHandlerService);
  appConfig = new AppConfig(this._fb);
  buttonType = EButtonType;
  listData: IBulkFiles[] = [];
  filteredData: IBulkFiles[] = [];
  EModuleType = EModuleType;

  ngOnInit() {
    this.getBulkUploadData();
  }

  open(item: { url: string | URL | undefined }) {
    window.open(item.url, '_blank');
  }

  getBulkUploadData() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}&moduleType=${this.moduleType}`;
    if (this.appConfig.filterPage.filterSearch?.length) {
      params += `&searchTerm=${this.appConfig.filterPage.filterSearch}`;
    }
    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder) {
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;
    }

    if (this.appConfig.filterPage.filterSearch) params += `&${this.appConfig.filterPage.filterSearch}`;

    if (this.appConfig.filterPage.exportData) params += `&exportData=true&exportFileType=${this.appConfig.filterPage.exportFileType}`;

    this._bulkUploadService.getExpenseUploads(params).subscribe({
      next: (response) => {
        this.listData = response.data;
        this.filteredData = [...this.listData];
        this.appConfig.filterPage.totalRecords = response.totalCount;
      },
      error: (error) => {
        this.appConfig.filterPage.exportData = false;
        this._messageHandlerService.handleError(error);
      }
    });
  }

  onPageChange(event: TablePageEvent) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getBulkUploadData();
  }
  onSort(event: { field: string; order: number }) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';

    this.getBulkUploadData();
  }

  onDownloadFile(file: IBulkFiles) {
    this._sharedService.getFileBySignedUrl(file.url).subscribe({
      next: (blob: Blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = file.originalFileName;
        a.click();
        URL.revokeObjectURL(url);
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }
}

import { Component, OnInit, inject } from '@angular/core';
import { ToolbarModule } from 'primeng/toolbar';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { EButtonType } from '../../../shared/models/button.model';
import { DialogModule } from 'primeng/dialog';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { IUploadXmlForm, IXmlUploadHistory } from '../../model/common.model';
import { FileSelectEvent, FileUploadModule } from 'primeng/fileupload';
import { InputSelectComponent } from '../../../shared/components/input-select/input-select.component';
import { AdminXmlService } from '../../services/admin-xml.service';
import { MessageHandlerService } from '../../../shared/services/message-handler.service';
import { ETableFieldType, IPageChange, IPageSort, IResponsePayload, ITableColumn } from '../../../shared/models/common.model';
import { Router } from '@angular/router';
import { AppConfig } from '../../../shared/models/appConfig.model';
import { downloadFile, markFormGroupTouched } from '../../../shared/utilities/general';
import { selectPermissions } from '../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../shared/models/permission.model';
import { Store } from '@ngrx/store';
import { AdminPermissionService } from '../../services/admin-permission.service';
import { TableComponent } from '../../../accomation/components/common/table/table.component';

@Component({
  selector: 'app-admin-xml',
  imports: [ToolbarModule, ButtonComponent, DialogModule, ReactiveFormsModule, FileUploadModule, InputSelectComponent, TableComponent],
  templateUrl: './admin-xml.component.html',
  styleUrl: './admin-xml.component.scss'
})
export class AdminXmlComponent implements OnInit {
  _fb = inject(FormBuilder);
  _router = inject(Router);
  _store = inject(Store);
  _adminPermissionService = inject(AdminPermissionService);
  _adminXmlService = inject(AdminXmlService);
  _messageHandlerService = inject(MessageHandlerService);

  uploadXmlForm = this._fb.group<IUploadXmlForm>({
    xmlType: this._fb.control(null, Validators.required),
    file: this._fb.control(null, Validators.required)
  });
  appConfig = new AppConfig(this._fb);

  fileName!: string;
  buttonType = EButtonType;
  file: File | null = null;
  uploadXmlDialog: boolean = false;
  xmlFileType: { key: string; value: string }[] = [];
  listXmlUploadHistoryData: IXmlUploadHistory[] = [];

  totalRecords: number = 0;
  rows = this.appConfig.filterPage.limit;
  rowsPerPageOptions = [10, 50, 100, 200];
  lazy = true;

  columns: ITableColumn[] = [
    { field: 'xmlType', header: 'XML Type', type: ETableFieldType.TEXT },
    { field: 'isArchive', header: 'Is Achieve', type: ETableFieldType.TEXT },
    { field: 'createdAt', header: 'Created At', type: ETableFieldType.DATE },
    {
      field: 'action',
      header: 'Action',
      type: ETableFieldType.ACTION,
      actionButtons: [
        {
          buttonType: EButtonType.DOWNLOAD,
          tooltipText: 'Download File',
          onClick: (data) => this.onDownload(data)
        }
      ]
    }
  ];

  ngOnInit(): void {
    this.xmlUploadHistory();
    this.fetchPermission();
  }

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionEnable = this._adminPermissionService.hasPermission(permissions.permissions, 'manage_xml', 'enable');
    this.appConfig.permissionAddOrUpload = this._adminPermissionService.hasPermission(permissions.permissions, 'manage_xml', 'upload');
    this.appConfig.permissionDownload = this._adminPermissionService.hasPermission(permissions.permissions, 'manage_xml', 'download');
  }

  xmlUploadHistory() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;

    this._adminXmlService.getXmlUploadHistory(params).subscribe({
      next: (response: IResponsePayload<IXmlUploadHistory[]>) => {
        this.listXmlUploadHistoryData = response.data;
        this.totalRecords = response.totalCount;
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  fetchXmlFileType() {
    this._adminXmlService.getXmlFileType().subscribe({
      next: (response: IResponsePayload<{ key: string; value: string }[]>) => {
        this.xmlFileType = response.data;
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  uploadXml() {
    this.file = null;
    this.uploadXmlForm.reset();
    this.fetchXmlFileType();
    this.uploadXmlDialog = true;
  }

  choose(event: any, callback: any) {
    callback();
  }

  onSelectedFiles(event: FileSelectEvent) {
    const files = event.currentFiles;
    this.file = files[0];
    this.fileName = this.file.name;
    this.processFile();
  }

  uploadEvent(callback: any) {
    callback();
  }

  async processFile() {
    if (!this.file) return;
    this.uploadXmlForm.patchValue({
      file: this.file
    });
  }

  truncateFileName(name: string): string {
    if (name.length > 50) {
      const extension = name.split('.').pop() ?? '';
      const truncatedName = name.slice(0, 50 - extension.length - 1);
      return `${truncatedName}...${extension}`;
    } else {
      return name;
    }
  }

  uploadXmlFormControl(controlName: string): FormControl {
    return this.uploadXmlForm.get(controlName)! as FormControl;
  }

  onSubmit() {
    if (this.uploadXmlForm.valid) {
      const formValue = this.uploadXmlForm.getRawValue();
      const formData = new FormData();
      formData.append('file', formValue.file ?? '');
      formData.append('xmlType', formValue.xmlType ?? '');

      this._adminXmlService.uploadXml(formData).subscribe({
        next: (response: IResponsePayload<undefined>) => {
          this.uploadXmlDialog = false;
          this._messageHandlerService.handleSuccess(response.message);
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      markFormGroupTouched(this.uploadXmlForm);
    }
  }

  onPageChange(event: IPageChange) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.xmlUploadHistory();
  }

  onSort(event: IPageSort) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';
    this.xmlUploadHistory();
  }

  onDownload(xmlHistory: IXmlUploadHistory) {
    downloadFile(xmlHistory.signedUrl, `${xmlHistory.xmlType}.xml`);
  }
}

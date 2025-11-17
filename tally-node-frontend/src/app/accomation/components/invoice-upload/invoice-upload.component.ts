import { Component, inject, OnDestroy, ViewChild } from '@angular/core';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { Store } from '@ngrx/store';
import { Popover, PopoverModule } from 'primeng/popover';
import { Table, TableModule, TablePageEvent } from 'primeng/table';
import { AppConfig } from '../../../shared/models/appConfig.model';
import { EButtonType } from '../../../shared/models/button.model';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SearchComponent } from '../../../shared/components/search/search.component';
import { ToolbarModule } from 'primeng/toolbar';
import { IPermissionStore } from '../../../shared/models/permission.model';
import { selectPermissions } from '../../../state/permission/permission.selector';
import { PermissionService } from '../../services/permission.service';
import { UploadInvoiceComponent } from '../common/upload-invoice/upload-invoice.component';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { DialogModule } from 'primeng/dialog';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { OrganizationInvoiceUploadService } from '../../services/organization-invoice-upload.service';
import { MessageHandlerService } from '../../../shared/services/message-handler.service';
import { StatusComponent } from '../../../shared/components/status/status.component';
import { EInvoiceUploadModule, IOrganizationUpload, IUpdateOrganizationUpload, IUpdateOrganizationUploadForm } from '../../../shared/models/organizationUpload.model';
import { CompanyService } from '../../services/company.service';
import { CompanyListModel } from '../../../shared/models/company.model';
import { InputSelectComponent } from '../../../shared/components/input-select/input-select.component';
import { Nullable } from '../../../shared/models/common.model';
import { ConfirmationService } from 'primeng/api';
import { ShowAfterPipe } from '../../../shared/pipes/show-after.pipe';
import { AccomationOcrService } from '../../services/accomation-ocr.service';
import { SocketService } from '../../../shared/services/socket.service';
import { Subject, takeUntil } from 'rxjs';
import { SocketConstants } from '../../../shared/constant/socket.constant';
import { EAccomationOcrFileUploadModule } from '../../../shared/models/accomationOcr.model';

@Component({
  selector: 'app-invoice-upload',
  imports: [
    ButtonComponent,
    SearchComponent,
    TableModule,
    ToolbarModule,
    UploadInvoiceComponent,
    DialogModule,
    PopoverModule,
    DatePipe,
    StatusComponent,
    InputSelectComponent,
    ReactiveFormsModule,
    TitleCasePipe,
    ShowAfterPipe
  ],
  templateUrl: './invoice-upload.component.html',
  styleUrl: './invoice-upload.component.scss'
})
export class InvoiceUploadComponent implements OnDestroy {
  _store = inject(Store);
  _fb = inject(FormBuilder);
  _sanitizer = inject(DomSanitizer);
  _socketService = inject(SocketService);
  _companyService = inject(CompanyService);
  _permissionService = inject(PermissionService);
  _confirmationService = inject(ConfirmationService);
  _accomationOcrService = inject(AccomationOcrService);
  _messageHandlerService = inject(MessageHandlerService);
  _organizationInvoiceUploadService = inject(OrganizationInvoiceUploadService);
  @ViewChild('op') op!: Popover;
  @ViewChild('dt') dt!: Table;
  popUpInfo: { selectedSales: any | null; popupType: 'info' | 'error' | null } = {
    selectedSales: null,
    popupType: null
  };
  private readonly destroy$ = new Subject<void>();
  companyList: CompanyListModel[] = [];
  appConfig = new AppConfig(this._fb);
  buttonType = EButtonType;
  showUploadDialog: boolean = false;
  isEditing: boolean = false;
  previewType: 'image' | 'pdf' | '' = '';
  previewDisplay: boolean = false;
  pdfUrl: SafeResourceUrl = '';
  imageUrl: string = '';
  listData: IOrganizationUpload[] = [];
  selectedRows: IOrganizationUpload[] = [];
  first: number = 0;

  moduleOptions: { name: string; value: EInvoiceUploadModule }[] = [
    { name: 'Sale', value: EInvoiceUploadModule.SALES },
    { name: 'Expense', value: EInvoiceUploadModule.EXPENSE }
  ];

  updateForm = this._fb.group<IUpdateOrganizationUploadForm>({
    id: this._fb.control(null, Validators.required),
    companyId: this._fb.control(null, Validators.required),
    module: this._fb.control(null, Validators.required)
  });

  ngOnInit() {
    this.listData = [];
    this.appConfig.filterForm.reset();
    this.appConfig.filterPage.page = 1;
    this.appConfig.filterPage.limit = 10;
    this.dt?.reset();
    this.fetchPermission();
    this.getCompanyList();
    this.getUploadedInvoiceList();
    this.handleSocketResponse();
  }

  getCompanyList() {
    this._companyService.getCompanyData('').subscribe({
      next: (response: any) => {
        this.companyList = response.data;
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  getUploadedInvoiceList() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;
    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    if (this.appConfig.filterPage.filterSearch) params += `&${this.appConfig.filterPage.filterSearch}`;

    this._organizationInvoiceUploadService.getUploadList(params).subscribe({
      next: (response) => {
        this.appConfig.filterPage.exportData = false;
        this.listData = response.data;
        this.appConfig.filterPage.totalRecords = response.totalCount;
      },
      error: (error) => {
        this.appConfig.filterPage.exportData = false;
        this._messageHandlerService.handleError(error);
      }
    });
  }

  filterGlobal(event: string) {
    this.appConfig.filterPage.filterSearch = `&search=${event?.trim()?.toLowerCase() || ''}`;
    this.getUploadedInvoiceList();
  }

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionAddOrUpload = this._permissionService.hasPermission(permissions.permissions, 'Dashboard Invoice Upload', 'Upload');
    this.appConfig.permissionEdit = this._permissionService.hasPermission(permissions.permissions, 'Dashboard Invoice Upload', 'Edit');
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permissions.permissions, 'Dashboard Invoice Upload', 'Enable');
    this.appConfig.permissionDelete = this._permissionService.hasPermission(permissions.permissions, 'Dashboard Invoice Upload', 'Delete');
  }

  onPageChange(event: TablePageEvent) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getUploadedInvoiceList();
  }
  onSort(event: { field: string; order: number }) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';

    this.getUploadedInvoiceList();
  }

  onUploadInvoiceSubmit(isFileUploaded: boolean) {
    this.showUploadDialog = false;
    if (isFileUploaded) {
      this.getUploadedInvoiceList();
    }
  }

  uploadInvoice() {
    this.showUploadDialog = true;
  }

  onPreview(fileLink: string, fileType: string) {
    if (fileType == 'pdf') {
      this.previewType = 'pdf';
      this.pdfUrl = this._sanitizer.bypassSecurityTrustResourceUrl(fileLink);
    } else {
      this.previewType = 'image';
      this.imageUrl = fileLink;
    }

    this.previewDisplay = true;
  }

  showPopover(event: MouseEvent | KeyboardEvent, sale: any, popupType: 'info' | 'error') {
    if (this.popUpInfo?.popupType === popupType && this.popUpInfo?.selectedSales?.id === sale.id) {
      this.op.hide();
      this.popUpInfo.popupType = null;
      this.popUpInfo.selectedSales = null;
    } else {
      this.popUpInfo.popupType = popupType;
      this.popUpInfo.selectedSales = sale;
      this.op.show(event);

      if (this.op.container) {
        this.op.align();
      }
    }
  }

  // On Row Edit Click
  onRowEditInit(inbox: IOrganizationUpload) {
    this.isEditing = true;
    this.updateForm.patchValue({
      id: inbox.id,
      companyId: inbox.accomationOcrJob.company?.id ?? null,
      module: inbox.module
    });
  }

  // on Row Edit Save
  onRowEditSave(inbox: IOrganizationUpload) {
    if (!this.updateForm.invalid) {
      const payload: Nullable<IUpdateOrganizationUpload> = this.updateForm.getRawValue();

      this._organizationInvoiceUploadService.updateInvoice(payload).subscribe({
        next: ({ message }) => {
          this._messageHandlerService.handleSuccess(message);
          this.updateForm.reset();
          this.onRowEditCancel(inbox);
          this.getUploadedInvoiceList();
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      this.updateForm.markAllAsTouched();
    }
  }

  // on Row Edit Cancel
  onRowEditCancel(inbox: IOrganizationUpload) {
    this.isEditing = false;
    this.updateForm.reset();
    this.dt.cancelRowEdit(inbox);
  }

  onDeleteInvoice(id: number, fileName: string) {
    this._confirmationService.confirm({
      message: `Are you sure you want to delete <b>${fileName}</b>?<br/>Deleting this file will also remove all related <b>expenses</b> or <b>sales</b>.<br/><b>This action cannot be undone.</b>`,
      header: 'Confirmation',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this._organizationInvoiceUploadService.deleteInvoice(id).subscribe({
          next: ({ message }) => {
            this._messageHandlerService.handleSuccess(message);
            this.getUploadedInvoiceList();
          },
          error: (error) => {
            this._messageHandlerService.handleError(error);
          }
        });
      },
      reject: () => {}
    });
  }

  refreshInvoice(jobId: number) {
    this._accomationOcrService.accomationOcrJobProcessManuallyWithoutCompany({ jobId }).subscribe({
      next: (response) => {
        this._messageHandlerService.handleSuccess(response.message);
        this.getUploadedInvoiceList();
        this.selectedRows = [];
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  handleSocketResponse() {
    this._socketService.message$.pipe(takeUntil(this.destroy$)).subscribe((res) => {
      if (200 === res.status) {
        switch (res.event) {
          case SocketConstants.EVENT_TYPE.ACCOMATION_OCR_COMPLETE:
            const { moduleName, id } = res.data;
            if (EAccomationOcrFileUploadModule.ORGANIZATION === moduleName && this.listData?.length) {
              const isInList = this.listData.find((e) => e.id === id);
              if (isInList) {
                this.getUploadedInvoiceList();
              }
            }
            break;
          default:
            break;
        }
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

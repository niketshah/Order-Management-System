import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { Table, TableModule, TablePageEvent } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { DatePipe } from '@angular/common';
import { FormControl, FormsModule } from '@angular/forms';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { ToastModule } from 'primeng/toast';
import { ToolbarModule } from 'primeng/toolbar';
import { IconFieldModule } from 'primeng/iconfield';
import { InputTextModule } from 'primeng/inputtext';
import { InputIconModule } from 'primeng/inputicon';
import { ButtonModule } from 'primeng/button';
import { RippleModule } from 'primeng/ripple';
import { ECommentType, IResponsePayload } from '../../../../shared/models/common.model';
import { EButtonType } from '../../../../shared/models/button.model';
import { EConfigTableName, IConfigureListModel } from '../../../../shared/models/configure.model';
import { InvoiceService } from '../../../../shared/services/invoice.service';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { PermissionService } from '../../../services/permission.service';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { ExportDataService } from '../../../../shared/services/export-data.service';
import { ConfigureDialogComponent } from '../../../../shared/components/configure-dialog/configure-dialog.component';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { ChatDialogComponent } from '../../common/chat-dialog/chat-dialog.component';
import { ConfigureService } from '../../../services/configure.service';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { Popover } from 'primeng/popover';
import { SearchComponent } from '../../../../shared/components/search/search.component';
import { Subject } from 'rxjs';
import { Store } from '@ngrx/store';
import { FirebaseUtilityService } from '../../../../shared/utilities/firebase.utility.service';
import { IPermissionStore } from '../../../../shared/models/permission.model';
import { ChatConfig } from '../../../../shared/services/shared.service';
import { EFirebaseAnalyticEvent } from '../../../../shared/models/firebase.model';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import saveAs from 'file-saver';
import moment from 'moment';
import { IInvoices } from '../../../../shared/models/invoice.model';
import { FormatDecimalPipe } from '../../../../shared/pipes/format-decimal.pipe';
import { InvoiceSetupPopupComponent } from '../invoice-setup-popup/invoice-setup-popup.component';
import { EModuleType } from '../../../../shared/models/bulkUpload.model';
import { BulkUploadFilesComponent } from '../../common/bulk-upload-files/bulk-upload-files.component';
import { CommonService } from '../../../services/common.service';
import { ToggleSwitchModule } from 'primeng/toggleswitch';

@Component({
  selector: 'app-invoice-inbox',
  imports: [
    ToastModule,
    ButtonModule,
    ButtonComponent,
    InputComponent,
    ToolbarModule,
    IconFieldModule,
    InputTextModule,
    InputIconModule,
    TableModule,
    DialogModule,
    ReactiveFormsModule,
    FormsModule,
    RippleModule,
    DatePipe,
    ButtonComponent,
    ConfigureDialogComponent,
    ChatDialogComponent,
    SearchComponent,
    Popover,
    FormatDecimalPipe,
    InvoiceSetupPopupComponent,
    BulkUploadFilesComponent,
    ToggleSwitchModule
  ],
  templateUrl: './invoice-inbox.component.html',
  styleUrl: './invoice-inbox.component.scss'
})
export class InvoiceInboxComponent implements OnInit {
  private readonly destroy$ = new Subject<void>();

  _store = inject(Store);
  _router = inject(Router);
  _fb = inject(FormBuilder);
  _commonService = inject(CommonService);
  _invoiceService = inject(InvoiceService);
  _messageService = inject(MessageService);
  _activatedRoute = inject(ActivatedRoute);
  _configureService = inject(ConfigureService);
  _permissionService = inject(PermissionService);
  _exportDataService = inject(ExportDataService);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);
  _firebaseUtilityService = inject(FirebaseUtilityService);

  @ViewChild('op') op!: Popover;
  @ViewChild('dt') dt!: Table;

  appConfig = new AppConfig(this._fb);
  buttonType = EButtonType;

  listData: IInvoices[] = [];
  filteredData: IInvoices[] = [];
  selectedRows: IInvoices[] = [];
  filterDialog: boolean = false;
  configureDialog: boolean = false;
  isInvoiceSetupDialog: boolean = false;
  permissionToBulkUpload: boolean = false;
  first: number = 0;

  popUpInfo: { selectedInvoice: IInvoices | null; popupType: 'info' | 'error' | null } = {
    selectedInvoice: null,
    popupType: null
  };

  previewDisplay: boolean = false;
  tableName: EConfigTableName = EConfigTableName.INVOICE_INBOX;

  chatConfig: ChatConfig = {
    display: false,
    entityName: '',
    id: '',
    type: ''
  };
  configureList = [
    { name: 'Sub Total', value: 'subTotal' },
    { name: 'CGST', value: 'CGST' },
    { name: 'SGST', value: 'SGST' },
    { name: 'IGST', value: 'IGST' },
    { name: 'TCS', value: 'TCS' }
  ];

  // Bulk Excel
  showBulkUploadDialog: boolean = false;
  showListFiles: boolean = false;
  permissionToListFiles = false;

  invoiceModule = EModuleType.INVOICE;

  constructor() {
    this._firebaseUtilityService.logCustomEvents(EFirebaseAnalyticEvent.INVOICE_INBOX_LIST);
    this.fetchPermission();
  }

  ngOnInit(): void {
    this.getTableConfigAndInboxData();
  }

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionAddOrUpload = this._permissionService.hasPermission(permissions.permissions, 'Invoice Inbox', 'Add');
    this.appConfig.permissionEdit = this._permissionService.hasPermission(permissions.permissions, 'Invoice Inbox', 'Edit');
    this.permissionToBulkUpload = this._permissionService.hasPermission(permissions.permissions, 'Invoice Bulk Upload', 'Enable');
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permissions.permissions, 'Invoice Inbox', 'Enable');
    this.appConfig.permissionDelete = this._permissionService.hasPermission(permissions.permissions, 'Invoice Inbox', 'Delete');
    this.appConfig.permissionPushToReview = this._permissionService.hasPermission(permissions.permissions, 'Invoice Inbox', 'Push to Review');
    this.appConfig.permissionPushBackToInbox = this._permissionService.hasPermission(permissions.permissions, 'Invoice Inbox', 'Push Back to Inbox');
    this.appConfig.permissionApprove = this._permissionService.hasPermission(permissions.permissions, 'Invoice Inbox', 'Approve');
    this.appConfig.permissionDownload = this._permissionService.hasPermission(permissions.permissions, 'Invoice Inbox', 'Download');
    this.permissionToListFiles = this._permissionService.hasPermission(permissions.permissions, 'Invoice Bulk Upload', 'Enable');
  }

  getTableConfigAndInboxData() {
    const userId = this._localStorageService.getUserId();
    let params = `?tableName=${this.tableName}&userId=${userId}`;
    this._configureService.getTableConfig(params).subscribe({
      next: (res) => {
        if (res.data) {
          this.applySelections(res.data);
        } else {
          this.getInvoiceInboxData();
        }
      }
    });
  }

  getInvoiceInboxData() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;
    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    if (this.appConfig.filterPage.filterSearch) params += `&${this.appConfig.filterPage.filterSearch}`;

    if (this.appConfig.filterPage.exportData) params += `&exportData=true&exportFileType=${this.appConfig.filterPage.exportFileType}`;

    this._invoiceService.getInvoiceInboxData(params).subscribe({
      next: (response) => {
        if (params.includes('exportData=true')) {
          this.download(response);
        } else {
          this.appConfig.filterPage.exportData = false;
          this.listData = response.data;
          this.filteredData = [...this.listData];
          this.appConfig.filterPage.totalRecords = response.totalCount;
        }
      },
      error: (error) => {
        this.appConfig.filterPage.exportData = false;
        this._messageHandlerService.handleError(error);
      }
    });
  }

  filterGlobal(event: string) {
    this.appConfig.filterPage.filterSearch = event?.trim()?.toLowerCase() || '';
    this.getInvoiceInboxData();
  }

  exportData(type: 'csv' | 'xlsx') {
    const keys: string[] = ['invoiceNo', 'invoiceDate', 'partyName', 'source', 'baseTotal', 'subTotal', 'CGST', 'SGST', 'IGST', 'grandTotal', 'processStatus', 'displayName'];
    const keyName: string[] = [
      ' Invoice No',
      'Invoice Date',
      'Party Name',
      'Source',
      'Base Total',
      'Sub Total',
      'CGST',
      'SGST',
      'IGST',
      'Grand Total',
      'Process Status',
      'Created By'
    ];
    const fileName = 'Invoice Inbox';

    this._exportDataService.exportToCsvOrXlsx(
      this.filteredData.map((e) => ({ ...e, displayName: e.createdByUser?.displayName })),
      keys,
      keyName,
      fileName,
      type
    );
  }

  configure() {
    this.configureDialog = true;
  }

  onFilterFormSubmit() {
    const formData = {
      ...this.appConfig.filterForm.value,
      searchInvoiceFromDate: this.appConfig.filterForm.value.searchInvoiceFromDate
        ? moment(this.appConfig.filterForm.value.searchInvoiceFromDate).format('YYYY-MM-DD HH:mm:ss')
        : null,
      searchInvoiceToDate: this.appConfig.filterForm.value.searchInvoiceToDate ? moment(this.appConfig.filterForm.value.searchInvoiceToDate).format('YYYY-MM-DD HH:mm:ss') : null
    };
    let result = Object.keys(formData)
      .filter((key) => {
        const value = formData[key];
        return value !== null && value !== '';
      })
      .map((key) => `${key}=${encodeURIComponent(formData[key])}`)
      .join('&');

    this.appConfig.filterPage.filterSearch = result;

    this.filterDialog = false;
    this.appConfig.filterPage.page = 1;
    this.appConfig.filterPage.limit = 10;
    this.dt?.reset();
    this.getInvoiceInboxData();
  }
  filter() {
    this.filterDialog = true;

    this.appConfig.filterForm = this._fb.group({
      searchInvoiceNumber: [this.appConfig.filterForm.value.searchInvoiceNumber || ''],
      searchInvoiceFromDate: [this.appConfig.filterForm.value.searchInvoiceFromDate || ''],
      searchInvoiceToDate: [this.appConfig.filterForm.value.searchInvoiceToDate || ''],
      searchBillFromDate: [this.appConfig.filterForm.value.searchBillFromDate || ''],
      searchBillToDate: [this.appConfig.filterForm.value.searchBillToDate || ''],
      searchPartyName: [this.appConfig.filterForm.value.searchPartyName || ''],
      searchFromBaseTotal: [this.appConfig.filterForm.value.searchFromBaseTotal || null],
      searchToBaseTotal: [this.appConfig.filterForm.value.searchToBaseTotal || null],
      searchFromSubTotal: [this.appConfig.filterForm.value.searchFromSubTotal || null],
      searchToSubTotal: [this.appConfig.filterForm.value.searchToSubTotal || null]
    });
  }

  fieldContainsValue(value: string): boolean {
    return this.appConfig.filterPage.fields.some((field) => field.value === value);
  }
  onPageChange(event: TablePageEvent) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getInvoiceInboxData();
  }
  onSort(event: { field: string; order: number }) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';

    this.getInvoiceInboxData();
  }

  onDocumentData(invoice: IInvoices) {
    this._firebaseUtilityService.logCustomEvents(EFirebaseAnalyticEvent.INVOICE_VIEWED, { invoiceId: invoice.id });
    this._router.navigate([`/invoice/invoice-transaction/${invoice.id}`]);
  }

  addInvoiceManually() {
    this._router.navigate(['/invoice/invoice-transaction']);
  }

  getFormControls(controlName: string): FormControl {
    return this.appConfig.filterForm.get(controlName) as FormControl;
  }

  applySelections(selectedData: IConfigureListModel[]) {
    this.appConfig.filterPage.fields = selectedData;
    this.getInvoiceInboxData();
  }

  // chat dialog open
  chat(item: IInvoices) {
    this.chatConfig = {
      display: true,
      entityName: 'invoiceId',
      id: item.id,
      type: ECommentType.INVOICE
    };
  }

  // close chat dialog
  onDialogClosed(flag: boolean) {
    this.chatConfig.display = flag;
  }

  //  Multiple Delete
  multipleDelete() {
    if (this.selectedRows.length === 0) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, select at least one record' } });
      return;
    }

    let body = {
      id: this.selectedRows.map((element) => element.id),
      companyId: Number(this._localStorageService.getCompanyId())
    };

    this._invoiceService.deleteInvoice(body).subscribe({
      next: (response) => {
        this.calculateAndGetInboxData(this.selectedRows);
        this._messageHandlerService.handleSuccess(response.message);
        this.selectedRows = [];
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  download(response: IResponsePayload<IInvoices[]>) {
    this.appConfig.filterPage.exportData = false;
    const blob = new Blob([JSON.stringify(response.data)], {
      type: 'application/octet-stream'
    });
    if (this.appConfig.filterPage.exportFileType === 'csv') {
      saveAs(blob, 'business_users_data.csv');
    } else {
      saveAs(blob, 'business_users_data.xlsx');
    }
  }

  showPopover(event: MouseEvent | KeyboardEvent, sale: IInvoices, popupType: 'info' | 'error') {
    if (this.popUpInfo?.popupType === popupType && this.popUpInfo?.selectedInvoice?.id === sale.id) {
      this.op.hide();
      this.popUpInfo.popupType = null;
      this.popUpInfo.selectedInvoice = null;
    } else {
      this.popUpInfo.popupType = popupType;
      this.popUpInfo.selectedInvoice = sale;
      this.op.show(event);

      if (this.op.container) {
        this.op.align();
      }
    }
  }

  hidePopover() {
    this.op.hide();
  }

  calculateAndGetInboxData(recordsToUpdate: IInvoices[]) {
    const remainingRecords = this.appConfig.filterPage.totalRecords - recordsToUpdate.length;
    const totalPages = Math.ceil(remainingRecords / this.appConfig.filterPage.limit) || 1;
    const newPage = this.appConfig.filterPage.page > totalPages ? totalPages : this.appConfig.filterPage.page;
    const newFirst = (newPage - 1) * this.appConfig.filterPage.limit;

    this.first = newFirst;
    this.appConfig.filterPage.page = newPage;

    this.getInvoiceInboxData();
  }

  convertInvoiceIntoSale(invoice: IInvoices) {
    this._invoiceService.convertInvoiceToSale(invoice.id).subscribe({
      next: (response) => {
        this._messageHandlerService.handleSuccess(response.message);
        this.getInvoiceInboxData();
      },
      error: (err) => {
        this._messageHandlerService.handleError(err);
      }
    });
  }

  goToSaleInvoice(invoice: IInvoices) {
    if (invoice.saleId) {
      this._router.navigate([`/sales/sales-transaction/${invoice.saleId}`]);
    }
  }

  // Bulk Excel

  onUploadDialogClose() {
    this.showBulkUploadDialog = false;
    this.getInvoiceInboxData();
  }

  // Bulk Excel

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

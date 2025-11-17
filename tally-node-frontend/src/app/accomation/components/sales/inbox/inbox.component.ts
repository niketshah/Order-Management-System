import { Component, inject, ViewChild } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { Table, TableModule, TablePageEvent } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { Popover, PopoverModule } from 'primeng/popover';
import { ConfigureDialogComponent } from '../../../../shared/components/configure-dialog/configure-dialog.component';
import { FormBuilder, FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { ESalesListType, ESaleType, ISales } from '../../../../shared/models/sales.model';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { ECommentType, EEventRefName, EInvoiceStatus, IResponsePayload } from '../../../../shared/models/common.model';
import { ChatDialogComponent } from '../../common/chat-dialog/chat-dialog.component';
import { interval, Subject, takeUntil } from 'rxjs';
import { ChatConfig } from '../../../../shared/services/shared.service';
import { EConfigTableName, IConfigureListModel } from '../../../../shared/models/configure.model';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MessageService } from 'primeng/api';
import { CompanyService } from '../../../services/company.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfigureService } from '../../../services/configure.service';
import { AccomationOcrService } from '../../../services/accomation-ocr.service';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { Store } from '@ngrx/store';
import { PermissionService } from '../../../services/permission.service';
import { ExportDataService } from '../../../../shared/services/export-data.service';
import { SocketService } from '../../../../shared/services/socket.service';
import { TallyCompanyService } from '../../../../shared/services/tally-company.service';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../../shared/models/permission.model';
import saveAs from 'file-saver';
import { SocketConstants } from '../../../../shared/constant/socket.constant';
import { SalesService } from '../../../services/sales.service';
import { UploadInvoiceComponent } from '../../common/upload-invoice/upload-invoice.component';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { StatusComponent } from '../../../../shared/components/status/status.component';
import { environment } from '../../../../../environments/environment';
import { ZipService } from '../../../../shared/services/zip.service';
import moment from 'moment';
import { TallyProcessorComponent } from '../../common/tally-processor/tally-processor.component';
import { ITalleProcessorDataModel } from '../../../../shared/models/tally-processor.model';
import { generateUUID } from '../../../../shared/utilities/general';
import { FirebaseUtilityService } from '../../../../shared/utilities/firebase.utility.service';
import { EFirebaseAnalyticEvent } from '../../../../shared/models/firebase.model';
import { TallyProgressBarComponent } from '../../common/tally-progress-bar/tally-progress-bar.component';
import { SearchComponent } from '../../../../shared/components/search/search.component';
import { ShowAfterPipe } from '../../../../shared/pipes/show-after.pipe';
import { CommonService } from '../../../services/common.service';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { FormatDecimalPipe } from '../../../../shared/pipes/format-decimal.pipe';
import { SyncLedgersComponent } from '../../../../shared/components/sync-ledgers/sync-ledgers.component';
import { EAccomationOcrFileUploadModule } from '../../../../shared/models/accomationOcr.model';
import { EventListButtonComponent } from '../../../../shared/components/event-list-button/event-list-button.component';

@Component({
  selector: 'app-inbox',
  imports: [
    ToolbarModule,
    IconFieldModule,
    TooltipModule,
    InputIconModule,
    TableModule,
    InputTextModule,
    ButtonModule,
    DialogModule,
    InputComponent,
    PopoverModule,
    ConfigureDialogComponent,
    DatePipe,
    TitleCasePipe,
    ReactiveFormsModule,
    ChatDialogComponent,
    UploadInvoiceComponent,
    ButtonComponent,
    StatusComponent,
    TallyProcessorComponent,
    TallyProgressBarComponent,
    SearchComponent,
    FormsModule,
    ToggleSwitchModule,
    ShowAfterPipe,
    FormatDecimalPipe,
    SyncLedgersComponent,
    EventListButtonComponent
  ],
  templateUrl: './inbox.component.html',
  styleUrl: './inbox.component.scss',
  providers: [SalesService]
})
export class InboxComponent {
  private readonly destroy$ = new Subject<void>();

  _store = inject(Store);
  _router = inject(Router);
  _fb = inject(FormBuilder);
  _salesService = inject(SalesService);
  _commonService = inject(CommonService);
  _socketService = inject(SocketService);
  _messageService = inject(MessageService);
  _companyService = inject(CompanyService);
  _activatedRoute = inject(ActivatedRoute);
  _configureService = inject(ConfigureService);
  _accomationOcrService = inject(AccomationOcrService);
  _permissionService = inject(PermissionService);
  _exportDataService = inject(ExportDataService);
  _tallyCompanyService = inject(TallyCompanyService);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);
  _zipService = inject(ZipService);
  _firebaseUtilityService = inject(FirebaseUtilityService);

  @ViewChild('op') op!: Popover;
  @ViewChild('dt') dt!: Table;

  appConfig = new AppConfig(this._fb);
  buttonType = EButtonType;
  eventRefName = EEventRefName;

  listData: ISales[] = [];
  selectedRows: ISales[] = [];
  processData: ITalleProcessorDataModel[] = [];
  filterDialog: boolean = false;
  tallyConnected: boolean = false;
  isFilterApplied: boolean = false;
  configureDialog: boolean = false;
  showUploadDialog: boolean = false;
  showProcessDialog: boolean = false;
  first: number = 0;

  popUpInfo: { selectedSales: ISales | null; popupType: 'info' | 'error' | null } = {
    selectedSales: null,
    popupType: null
  };

  previewDisplay: boolean = false;
  listType!: ESalesListType;

  chatConfig: ChatConfig = {
    display: false,
    entityName: '',
    id: '',
    type: ''
  };

  previewType: 'image' | 'pdf' | '' = '';
  pdfUrl: SafeResourceUrl = '';
  imageUrl: string = '';
  salesPermission: string = '';
  permissionToBulkUpload: boolean = false;
  tableName!: EConfigTableName;

  approveStatus: EInvoiceStatus = EInvoiceStatus.APPROVED;
  backToInboxStatus: EInvoiceStatus = EInvoiceStatus.COMPLETED;
  pushToReviewStatus: EInvoiceStatus = EInvoiceStatus.UNDER_REVIEW;
  errorFromTallyStatus: EInvoiceStatus = EInvoiceStatus.ERROR_FROM_TALLY;

  saleInbox: ESalesListType = ESalesListType.INBOX;
  saleReview: ESalesListType = ESalesListType.REVIEW;
  saleArchive: ESalesListType = ESalesListType.ARCHIVE;

  configureList = [
    { name: 'Sub Total', value: 'subTotal' },
    { name: 'CGST', value: 'CGST' },
    { name: 'SGST', value: 'SGST' },
    { name: 'IGST', value: 'IGST' },
    { name: 'TDS', value: 'TDS' },
    { name: 'TCS', value: 'TCS' }
  ];

  constructor(private readonly sanitizer: DomSanitizer) {
    this._activatedRoute.params.subscribe((params) => {
      if (params['type']) {
        this.listType = params['type'] as ESalesListType;
        this.salesPermission = this.listType === ESalesListType.INBOX ? 'Sales Inbox' : this.listType === ESalesListType.ARCHIVE ? 'Sales Archive' : 'Sales Review';
        if (this.salesPermission) {
          this.onSalePageChange();
        }
        if (this.listType === ESalesListType.INBOX) {
          this._firebaseUtilityService.logCustomEvents(EFirebaseAnalyticEvent.SALE_INBOX_LIST);
        }
      }
    });
  }

  ngOnInit(): void {
    this.handleSocketResponse();
    this.checkTallyConnection();
  }

  checkTallyConnection() {
    interval(environment.DEFAULT_TIMEOUT)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.checkFormTallyConnection();
      });
  }

  checkFormTallyConnection() {
    this.tallyConnected = this._tallyCompanyService.isTallyConnected();
  }

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionAddOrUpload = this._permissionService.hasPermission(permissions.permissions, this.salesPermission, 'Add');
    this.permissionToBulkUpload = this._permissionService.hasPermission(permissions.permissions, 'Sales Bulk Upload', 'Enable');
    this.appConfig.permissionEdit = this._permissionService.hasPermission(permissions.permissions, this.salesPermission, 'Edit');
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permissions.permissions, this.salesPermission, 'Enable');
    this.appConfig.permissionDelete = this._permissionService.hasPermission(permissions.permissions, this.salesPermission, 'Delete');
    this.appConfig.permissionPushToReview = this._permissionService.hasPermission(permissions.permissions, this.salesPermission, 'Push to Review');
    this.appConfig.permissionPushBackToInbox = this._permissionService.hasPermission(permissions.permissions, this.salesPermission, 'Push Back to Inbox');
    this.appConfig.permissionApprove = this._permissionService.hasPermission(permissions.permissions, this.salesPermission, 'Approve');
    this.appConfig.permissionDownload = this._permissionService.hasPermission(permissions.permissions, this.salesPermission, 'Download');
  }

  getTableConfigAndInboxData() {
    switch (this.listType) {
      case ESalesListType.INBOX:
        this.tableName = EConfigTableName.SALES_INBOX;
        break;
      case ESalesListType.REVIEW:
        this.tableName = EConfigTableName.SALES_REVIEW;
        break;
      case ESalesListType.ARCHIVE:
        this.tableName = EConfigTableName.SALES_ARCHIVE;
        break;
      default:
        break;
    }

    const tableName = this.tableName;
    const userId = this._localStorageService.getUserId();
    let params = `?tableName=${tableName}&userId=${userId}`;
    this._configureService.getTableConfig(params).subscribe({
      next: (res) => {
        if (res.data) {
          this.applySelections(res.data);
        } else {
          this.getSalesInboxData();
        }
      }
    });
  }

  getSalesInboxData() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}&type=${this.listType}`;
    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    if (this.appConfig.filterPage.filterSearch) params += `&${this.appConfig.filterPage.filterSearch}`;

    if (this.appConfig.filterPage.exportData) params += `&exportData=true&exportFileType=${this.appConfig.filterPage.exportFileType}`;

    this._salesService.getSalesInboxData(params).subscribe({
      next: (response) => {
        if (params.includes('salesData=true')) {
          this.download(response);
        } else {
          this.appConfig.filterPage.exportData = false;
          this.listData = response.data;
          this.appConfig.filterPage.totalRecords = response.totalCount;
        }
      },
      error: (error) => {
        this.appConfig.filterPage.exportData = false;
        this._messageHandlerService.handleError(error);
      }
    });
  }

  uploadInvoice() {
    this.showUploadDialog = true;
  }

  //  Push To Review
  pushToReview(status: string) {
    if (this.selectedRows.length === 0) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, select at least one record' } });
      return;
    }

    const ids = this.selectedRows.map((item) => item.id);

    const body = {
      id: ids,
      status: status,
      companyId: Number(this._localStorageService.getCompanyId())
    };

    this._salesService.updateStatus(body).subscribe({
      next: (res) => {
        this.calculateAndGetInboxData(this.selectedRows);
        this.selectedRows = [];
        this._messageHandlerService.handleSuccess(res.message);
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  approveInvoice(isPushToTally: boolean = false) {
    if (this.selectedRows.length === 0) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, select at least one record' } });
      return;
    }

    if (!isPushToTally && this.selectedRows.some((x) => x.processStatus === EInvoiceStatus.APPROVED)) {
      this._messageHandlerService.handleError({ error: { message: 'Some invoice(s) already Approved' } });
      return;
    }

    const ids = this.selectedRows.map((item) => item.id);

    const body = {
      id: ids,
      status: EInvoiceStatus.APPROVED,
      companyId: Number(this._localStorageService.getCompanyId())
    };

    this._salesService.updateStatus(body).subscribe({
      next: (response: any) => {
        this.calculateAndGetInboxData(this.selectedRows);
        if (isPushToTally) {
          this.pushToTally();
        } else {
          this._messageHandlerService.handleSuccess(response.message);
          this.selectedRows = [];
        }
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  approvedInvoicePushToTally() {
    const mappedTallyCompanyGuid = this._tallyCompanyService.validateAndGetTallyCompany();
    if (mappedTallyCompanyGuid && this.tallyConnected) {
      const companyId = this._localStorageService.getCompanyId();

      this._socketService.sendMessage({
        event: SocketConstants.EVENT_TYPE.POST_MULTIPLE_XML_DATA,
        data: {
          type: 'sales',
          mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid,
          companyId: companyId
        }
      });
      this._messageHandlerService.handleSuccess('Push to Tally sync has started. This process may take some time.');
    }
  }

  // Approve Invoice
  pushToTally() {
    if (this.selectedRows.length === 0) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, select at least one record' } });
      return;
    }

    const mappedTallyCompanyGuid = this._tallyCompanyService.validateAndGetTallyCompany();
    if (mappedTallyCompanyGuid && this.selectedRows?.length) {
      const companyId = this._localStorageService.getCompanyId();
      const tProcessData: ITalleProcessorDataModel[] = [];
      this.selectedRows.forEach((item) => {
        let xmlType;
        switch (item.saleType) {
          case ESaleType.WITHOUT_ITEM:
            xmlType = SocketConstants.XML_FILE_TYPE.POST_SALE_WITHOUT_ITEM;
            break;
          case ESaleType.WITH_ITEM:
            xmlType = SocketConstants.XML_FILE_TYPE.POST_SALE_WITH_ITEM;
            break;

          case ESaleType.JOURNAL:
            xmlType = SocketConstants.XML_FILE_TYPE.POST_SALE_JOURNAL;
            break;
          default:
            break;
        }
        const requestId = generateUUID();
        tProcessData.push({
          requestId,
          status: 'in-progress',
          errorMsg: null
        });
        this._socketService.sendMessage({
          event: SocketConstants.EVENT_TYPE.POST_XML_DATA,
          data: {
            jsonData: {
              salesId: item.id
            },
            mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid,
            xmlType,
            companyId: companyId,
            requestId
          }
        });
        this.showProcessDialog = true;
        this.processData = tProcessData;
      });
    }
  }

  // Back To Inbox Invoice
  backToInbox(status: string) {
    if (this.selectedRows.length === 0) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, select at least one record' } });
      return;
    }
    const ids = this.selectedRows.map((item) => item.id);

    const body = {
      id: ids,
      status: status,
      companyId: Number(this._localStorageService.getCompanyId())
    };

    this._salesService.updateStatus(body).subscribe({
      next: (res) => {
        this.calculateAndGetInboxData(this.selectedRows);
        this.selectedRows = [];
        this._messageHandlerService.handleSuccess(res.message);
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  filterGlobal(event: string) {
    this.appConfig.filterPage.filterSearch = `&searchPartyName=${event?.trim()?.toLowerCase() || ''}`;
    this.getSalesInboxData();
  }

  exportData(type: 'csv' | 'xlsx') {
    const keys: string[] = [
      'invoiceNo',
      'invoiceDate',
      'partyName',
      'source',
      'baseTotal',
      'subTotal',
      'CGST',
      'SGST',
      'IGST',
      'TCS',
      'grandTotal',
      'processStatus',
      'displayName'
    ];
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
      'TCS',
      'Grand Total',
      'Process Status',
      'Created By'
    ];
    const fileName = 'Sales Inbox';

    this._exportDataService.exportToCsvOrXlsx(
      this.listData.map((e) => ({ ...e, displayName: e.createdByUser?.displayName })),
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
    this.isFilterApplied = result.length > 0;

    this.filterDialog = false;
    this.appConfig.filterPage.page = 1;
    this.appConfig.filterPage.limit = 10;
    this.dt?.reset();
    this.getSalesInboxData();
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
      searchToSubTotal: [this.appConfig.filterForm.value.searchToSubTotal || null],
      searchFromTcsTotal: [this.appConfig.filterForm.value.searchFromTcsTotal || null],
      searchToTcsTotal: [this.appConfig.filterForm.value.searchToTcsTotal || null]
    });
  }

  fieldContainsValue(value: string): boolean {
    return this.appConfig.filterPage.fields.some((field) => field.value === value);
  }
  onPageChange(event: TablePageEvent) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getSalesInboxData();
  }
  onSort(event: { field: string; order: number }) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';

    this.getSalesInboxData();
  }

  onDocumentData(sale: ISales) {
    if (EInvoiceStatus.ERROR !== sale.processStatus && EInvoiceStatus.PROCESSING !== sale.processStatus) {
      if (this.listType === ESalesListType.INBOX) {
        this._firebaseUtilityService.logCustomEvents(EFirebaseAnalyticEvent.SALE_VIEWED, { saleId: sale.id });
      }
      this._router.navigate([`/sales/sales-transaction/${sale.id}`]);
    }
  }

  addInvoiceManually() {
    this._router.navigate(['/sales/sales-transaction']);
  }

  onJobSync(jobId: number) {
    if (jobId) {
      this._accomationOcrService.accomationOcrJobProcessManually({ jobId }).subscribe({
        next: (response) => {
          this._messageHandlerService.handleSuccess(response.message);
          this.getSalesInboxData();
          this.selectedRows = [];
        },
        error: (error) => this._messageHandlerService.handleError(error)
      });
    }
  }

  getFormControls(controlName: string): FormControl {
    return this.appConfig.filterForm.get(controlName) as FormControl;
  }
  applySelections(selectedData: IConfigureListModel[]) {
    this.appConfig.filterPage.fields = selectedData;
    this.getSalesInboxData();
  }

  onUploadInvoiceSubmit(isFileUploaded: boolean) {
    this.showUploadDialog = false;
    if (isFileUploaded) {
      this.getSalesInboxData();
    }
  }

  onPreview(fileLink: string, fileType: string) {
    if (fileType == 'pdf') {
      this.previewType = 'pdf';
      this.pdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(fileLink);
    } else {
      this.previewType = 'image';
      this.imageUrl = fileLink;
    }

    this.previewDisplay = true;
  }

  // chat dialog open
  chat(item: ISales) {
    this.chatConfig = {
      display: true,
      entityName: 'saleId',
      id: item.id,
      type: ECommentType.SALE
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

    this._salesService.deleteSale(body).subscribe({
      next: (response) => {
        this.calculateAndGetInboxData(this.selectedRows);
        this._messageHandlerService.handleSuccess(response.message);
        this.selectedRows = [];
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  download(response: IResponsePayload<ISales[]>) {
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

  showPopover(event: MouseEvent | KeyboardEvent, sale: ISales, popupType: 'info' | 'error') {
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

  handleSocketResponse() {
    this._socketService.message$.pipe(takeUntil(this.destroy$)).subscribe((res) => {
      if (200 === res.status) {
        switch (res.event) {
          case SocketConstants.EVENT_TYPE.POST_XML_DATA_RESPONSE:
            const processor = this.processData.find((e) => e.requestId === res.requestId);
            if (processor) {
              const { isCreated, errorMsg } = res.data;
              if (isCreated) {
                processor.status = 'success';
              } else {
                processor.status = 'error';
                processor.errorMsg = errorMsg;
              }
              if (!this.processData.find((e) => e.status === 'in-progress')) {
                if (this.processData.every((e) => e.status === 'error')) {
                  if (this.processData.length === 1) {
                    this._messageHandlerService.handleError({ error: { message: this.processData?.[0]?.errorMsg } });
                  } else {
                    this._messageHandlerService.handleError({ error: { message: 'Failed to push sale.' } });
                  }
                  this.getSalesInboxData();
                  this.selectedRows = [];
                } else if (this.processData.every((e) => e.status === 'success')) {
                  this._messageHandlerService.handleSuccess('Sale push to tally successfully.');
                  this._router.navigate(['/sales/list/', ESalesListType.ARCHIVE]);
                } else {
                  let completedCount = 0;
                  let errorCount = 0;
                  this.processData.forEach((e) => {
                    if (e.status === 'success') {
                      completedCount++;
                    } else if (e.status === 'error') {
                      errorCount++;
                    }
                  });
                  this._messageHandlerService.handleInfo(`Total ${completedCount} Sales push to tally successfully and ${errorCount} failed to push.`);
                  this.getSalesInboxData();
                  this.selectedRows = [];
                }
              }
              this.processData = [...this.processData];
            }
            break;
          case SocketConstants.EVENT_TYPE.ACCOMATION_OCR_COMPLETE:
            const { moduleName, id } = res.data;
            if (EAccomationOcrFileUploadModule.SALE === moduleName && this.listType === this.saleInbox && this.listData?.length) {
              const isSaleInList = this.listData.find((e) => e.id === id);
              if (isSaleInList) {
                this.getSalesInboxData();
              }
            }
            break;
          default:
            break;
        }
      }
    });
  }

  hidePopover() {
    this.op.hide();
  }

  refreshInvoice(id: number) {
    this._salesService.refreshInvoice(id).subscribe({
      next: ({ message }) => {
        this._messageHandlerService.handleSuccess(message);
        this.getSalesInboxData();
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  onSalePageChange() {
    this.listData = [];
    this.appConfig.filterForm.reset();
    this.appConfig.filterPage.page = 1;
    this.appConfig.filterPage.limit = 10;
    this.processData = [];
    this.dt?.reset();
    this.fetchPermission();
    this.getTableConfigAndInboxData();
  }

  downloadZip() {
    if (this.selectedRows.length === 0) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, select at least one record' } });
      return;
    }
    if (this.selectedRows.some((x) => !x.S3BucketFileLocation)) {
      this._messageHandlerService.handleError({ error: { message: 'Download is not available for manually added records.' } });
      return;
    }
    const files = this.selectedRows.map((x) => ({ url: x.S3BucketFileLocation, name: x.originalFileName, id: x.id, invoiceNumber: x.invoiceNo }));
    this._zipService.downloadZipFromUrls(files, 'salesInvoiceDocuments.zip');
  }

  reUploadInvoice(id: number) {
    this._salesService.reUploadInvoice(id).subscribe({
      next: ({ message }) => {
        this._messageHandlerService.handleSuccess(message);
        this.getSalesInboxData();
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  calculateAndGetInboxData(recordsToUpdate: ISales[]) {
    const remainingRecords = this.appConfig.filterPage.totalRecords - recordsToUpdate.length;
    const totalPages = Math.ceil(remainingRecords / this.appConfig.filterPage.limit) || 1;
    const newPage = this.appConfig.filterPage.page > totalPages ? totalPages : this.appConfig.filterPage.page;
    const newFirst = (newPage - 1) * this.appConfig.filterPage.limit;

    this.first = newFirst;
    this.appConfig.filterPage.page = newPage;

    this.getSalesInboxData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

import { Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ToolbarModule } from 'primeng/toolbar';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { FormBuilder, FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { Table, TableModule, TablePageEvent } from 'primeng/table';
import { ExpenseService } from '../../../services/expense.service';
import { MessageService } from 'primeng/api';
import { EExpenseListType, IExpenses } from '../../../../shared/models/expense.model';
import { DatePipe, TitleCasePipe } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { ConfigureDialogComponent } from '../../../../shared/components/configure-dialog/configure-dialog.component';
import { EConfigTableName, IConfigureListModel } from '../../../../shared/models/configure.model';
import { UploadInvoiceComponent } from '../../common/upload-invoice/upload-invoice.component';
import { TooltipModule } from 'primeng/tooltip';
import { CompanyService } from '../../../services/company.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfigureService } from '../../../services/configure.service';
import { AccomationOcrService } from '../../../services/accomation-ocr.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ChatDialogComponent } from '../../common/chat-dialog/chat-dialog.component';
import { ECommentType, EEventRefName, EExpenseType, EInvoiceStatus } from '../../../../shared/models/common.model';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { saveAs } from 'file-saver';
import { IPermissionStore } from '../../../../shared/models/permission.model';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { Store } from '@ngrx/store';
import { PermissionService } from '../../../services/permission.service';
import { ChatConfig } from '../../../../shared/services/shared.service';
import { Popover, PopoverModule } from 'primeng/popover';
import { ExportDataService } from '../../../../shared/services/export-data.service';
import { SocketService } from '../../../../shared/services/socket.service';
import { SocketConstants } from '../../../../shared/constant/socket.constant';
import { TallyCompanyService } from '../../../../shared/services/tally-company.service';
import { interval, Subject, takeUntil } from 'rxjs';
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
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { CommonService } from '../../../services/common.service';
import { SearchComponent } from '../../../../shared/components/search/search.component';
import { ShowAfterPipe } from '../../../../shared/pipes/show-after.pipe';
import { FormatDecimalPipe } from '../../../../shared/pipes/format-decimal.pipe';
import { SyncLedgersComponent } from '../../../../shared/components/sync-ledgers/sync-ledgers.component';
import { EAccomationOcrFileUploadModule } from '../../../../shared/models/accomationOcr.model';
import { EventListButtonComponent } from '../../../../shared/components/event-list-button/event-list-button.component';

@Component({
  selector: 'app-inbox',
  imports: [
    ToolbarModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    TableModule,
    DatePipe,
    DialogModule,
    ReactiveFormsModule,
    InputComponent,
    ConfigureDialogComponent,
    UploadInvoiceComponent,
    TooltipModule,
    ChatDialogComponent,
    TitleCasePipe,
    PopoverModule,
    ButtonComponent,
    FormsModule,
    ToggleSwitchModule,
    StatusComponent,
    TallyProcessorComponent,
    TallyProgressBarComponent,
    SearchComponent,
    ShowAfterPipe,
    FormatDecimalPipe,
    SyncLedgersComponent,
    EventListButtonComponent
  ],
  templateUrl: './inbox.component.html',
  styleUrl: './inbox.component.scss'
})
export class InboxComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();

  _store = inject(Store);
  _router = inject(Router);
  _fb = inject(FormBuilder);
  _socketService = inject(SocketService);
  _expenseService = inject(ExpenseService);
  _messageService = inject(MessageService);
  _companyService = inject(CompanyService);
  _commonService = inject(CommonService);
  _activatedRoute = inject(ActivatedRoute);
  _accomationOcrService = inject(AccomationOcrService);
  _configureService = inject(ConfigureService);
  _exportDataService = inject(ExportDataService);
  _permissionService = inject(PermissionService);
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
  chatConfig: ChatConfig = {
    display: false,
    entityName: '',
    id: '',
    type: ''
  };

  listData: IExpenses[] = [];
  selectedRows: IExpenses[] = [];
  processData: ITalleProcessorDataModel[] = [];

  filterDialog: boolean = false;
  permissionToBulkUpload: boolean = false;
  tallyConnected: boolean = false;
  previewDisplay: boolean = false;
  isFilterApplied: boolean = false;
  configureDialog: boolean = false;
  showUploadDialog: boolean = false;
  showProcessDialog: boolean = false;

  first: number = 0;
  popUpInfo: { selectedExpense: IExpenses | null; popupType: 'info' | 'error' | null } = {
    selectedExpense: null,
    popupType: null
  };

  listType!: EExpenseListType;
  tableName!: EConfigTableName;

  previewType: 'image' | 'pdf' | '' = '';
  pdfUrl: SafeResourceUrl = '';
  imageUrl: string = '';
  expensePermission: string = '';

  approveStatus: EInvoiceStatus = EInvoiceStatus.APPROVED;
  backToInboxStatus: EInvoiceStatus = EInvoiceStatus.COMPLETED;
  pushToReviewStatus: EInvoiceStatus = EInvoiceStatus.UNDER_REVIEW;
  errorFromTallyStatus: EInvoiceStatus = EInvoiceStatus.ERROR_FROM_TALLY;

  expenseInbox: EExpenseListType = EExpenseListType.INBOX;
  expenseReview: EExpenseListType = EExpenseListType.REVIEW;
  expenseArchive: EExpenseListType = EExpenseListType.ARCHIVE;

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
        this.listType = params['type'] as EExpenseListType;
        this.onExpensePageChange();
        this.expensePermission = this.listType === EExpenseListType.INBOX ? 'Expense Inbox' : this.listType === EExpenseListType.ARCHIVE ? 'Expense Archive' : 'Expense Review';
        if (this.expensePermission) {
          this.onExpensePageChange();
        }
        if (this.listType === EExpenseListType.INBOX) {
          this._firebaseUtilityService.logCustomEvents(EFirebaseAnalyticEvent.EXPENSE_INBOX_LIST);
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
    this.appConfig.permissionAddOrUpload = this._permissionService.hasPermission(permissions.permissions, this.expensePermission, 'Add');
    this.permissionToBulkUpload = this._permissionService.hasPermission(permissions.permissions, 'Expense Bulk Upload', 'Enable');
    this.appConfig.permissionEdit = this._permissionService.hasPermission(permissions.permissions, this.expensePermission, 'Edit');
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permissions.permissions, this.expensePermission, 'Enable');
    this.appConfig.permissionDelete = this._permissionService.hasPermission(permissions.permissions, this.expensePermission, 'Delete');
    this.appConfig.permissionPushToReview = this._permissionService.hasPermission(permissions.permissions, this.expensePermission, 'Push to Review');
    this.appConfig.permissionPushBackToInbox = this._permissionService.hasPermission(permissions.permissions, this.expensePermission, 'Push Back to Inbox');
    this.appConfig.permissionApprove = this._permissionService.hasPermission(permissions.permissions, this.expensePermission, 'Approve');
    this.appConfig.permissionDownload = this._permissionService.hasPermission(permissions.permissions, this.expensePermission, 'Download');
  }

  getTableConfigAndInboxData() {
    switch (this.listType) {
      case EExpenseListType.INBOX:
        this.tableName = EConfigTableName.EXPENSE_INBOX;
        break;
      case EExpenseListType.REVIEW:
        this.tableName = EConfigTableName.EXPENSE_REVIEW;
        break;
      case EExpenseListType.ARCHIVE:
        this.tableName = EConfigTableName.EXPENSE_ARCHIVE;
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
          this.getExpenseInboxData();
        }
      }
    });
  }

  getExpenseInboxData() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}&type=${this.listType}`;
    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    if (this.appConfig.filterPage.filterSearch) params += `&${this.appConfig.filterPage.filterSearch}`;

    if (this.appConfig.filterPage.exportData) params += `&exportData=true&exportFileType=${this.appConfig.filterPage.exportFileType}`;

    this._expenseService.getExpenseInboxData(params).subscribe({
      next: (response) => {
        if (params.includes('exportData=true')) {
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

    this._expenseService.updateStatus(body).subscribe({
      next: (res) => {
        this.calculateAndGetInboxData(this.selectedRows);
        this.selectedRows = [];
        this._messageHandlerService.handleSuccess(res.message);
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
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
        switch (item.expenseType) {
          case EExpenseType.WITHOUT_ITEM:
            xmlType = SocketConstants.XML_FILE_TYPE.POST_EXPENSE_WITHOUT_ITEM;
            break;
          case EExpenseType.WITH_ITEM:
            xmlType = SocketConstants.XML_FILE_TYPE.POST_EXPENSE_WITH_ITEM;
            break;

          case EExpenseType.JOURNAL:
            xmlType = SocketConstants.XML_FILE_TYPE.POST_EXPENSE_JOURNAL;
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
              expenseId: item.id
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

  approveInvoice(isPushToTally: boolean = false) {
    if (this.selectedRows.length === 0) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, select at least one record' } });
      return;
    }
    if (!isPushToTally && this.selectedRows.some((x) => x.processStatus === EInvoiceStatus.APPROVED)) {
      this._messageHandlerService.handleError({ error: { message: 'Some invoice already Approved' } });
      return;
    }
    const ids = this.selectedRows.map((item) => item.id);

    const body = {
      id: ids,
      status: EInvoiceStatus.APPROVED,
      companyId: Number(this._localStorageService.getCompanyId())
    };

    this._expenseService.updateStatus(body).subscribe({
      next: (res) => {
        this.calculateAndGetInboxData(this.selectedRows);
        if (isPushToTally) {
          this.pushToTally();
        } else {
          this._messageHandlerService.handleSuccess(res.message);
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
          type: 'expense',
          mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid,
          companyId: companyId
        }
      });
      this._messageHandlerService.handleSuccess('Push to Tally sync has started. This process may take some time.');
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

    this._expenseService.updateStatus(body).subscribe({
      next: (res) => {
        this.calculateAndGetInboxData(this.selectedRows);
        this.selectedRows = [];
        this._messageHandlerService.handleSuccess(res.message);
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  recentHistory() {}

  filterGlobal(event: string): void {
    this.appConfig.filterPage.filterSearch = `&searchPartyName=${event?.trim()?.toLowerCase() || ''}`;
    this.getExpenseInboxData();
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
    const fileName = 'Purchase/Expense Inbox';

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
    this.getExpenseInboxData();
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
    this.getExpenseInboxData();
  }
  onSort(event: { field: string; order: number }) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';

    this.getExpenseInboxData();
  }

  onDocumentData(expense: IExpenses) {
    if (EInvoiceStatus.ERROR !== expense.processStatus && EInvoiceStatus.PROCESSING !== expense.processStatus) {
      if (this.listType === EExpenseListType.INBOX) {
        this._firebaseUtilityService.logCustomEvents(EFirebaseAnalyticEvent.EXPENSE_VIEWED, { expenseId: expense.id });
      }
      this._router.navigate([`/expense/expense-transaction/${expense.id}`]);
    }
  }

  addInvoiceManually() {
    this._router.navigate(['/expense/expense-transaction']);
  }

  onJobSync(jobId: number) {
    if (jobId) {
      this._accomationOcrService.accomationOcrJobProcessManually({ jobId }).subscribe({
        next: (response) => {
          this._messageHandlerService.handleSuccess(response.message);
          this.getExpenseInboxData();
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
    this.getExpenseInboxData();
  }

  onUploadInvoiceSubmit(isFileUploaded: boolean) {
    this.showUploadDialog = false;
    if (isFileUploaded) {
      this.getExpenseInboxData();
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
  chat(item: any) {
    this.chatConfig = {
      display: true,
      entityName: 'expenseId',
      id: item.id,
      type: ECommentType.EXPENSE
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

    this._expenseService.deleteExpense(body).subscribe({
      next: (response) => {
        this.calculateAndGetInboxData(this.selectedRows);
        this._messageHandlerService.handleSuccess(response.message);
        this.selectedRows = [];
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  download(response: any) {
    this.appConfig.filterPage.exportData = false;
    const blob = new Blob([response], {
      type: 'application/octet-stream'
    });
    if (this.appConfig.filterPage.exportFileType === 'csv') {
      saveAs(blob, 'business_users_data.csv');
    } else {
      saveAs(blob, 'business_users_data.xlsx');
    }
  }

  showPopover(event: MouseEvent | KeyboardEvent, expense: IExpenses, popupType: 'info' | 'error') {
    if (this.popUpInfo?.popupType === popupType && this.popUpInfo?.selectedExpense?.id === expense.id) {
      this.op.hide();
      this.popUpInfo.popupType = null;
      this.popUpInfo.selectedExpense = null;
    } else {
      this.popUpInfo.popupType = popupType;
      this.popUpInfo.selectedExpense = expense;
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
                    this._messageHandlerService.handleError({ error: { message: 'Failed to push expense.' } });
                  }
                  this.getExpenseInboxData();
                  this.selectedRows = [];
                } else if (this.processData.every((e) => e.status === 'success')) {
                  this._messageHandlerService.handleSuccess('Purchase/Expense push to tally successfully.');
                  this._router.navigate(['/expense/list/', EExpenseListType.ARCHIVE]);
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
                  this._messageHandlerService.handleInfo(`Total ${completedCount} Expenses push to tally successfully and ${errorCount} failed to push.`);
                  this.getExpenseInboxData();
                  this.selectedRows = [];
                }
              }
              this.processData = [...this.processData];
            }
            break;
          case SocketConstants.EVENT_TYPE.ACCOMATION_OCR_COMPLETE:
            const { moduleName, id } = res.data;
            if (EAccomationOcrFileUploadModule.EXPENSE === moduleName && this.listType === this.expenseInbox && this.listData?.length) {
              const isExpenseInList = this.listData.find((e) => e.id === id);
              if (isExpenseInList) {
                this.getExpenseInboxData();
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

  onExpensePageChange() {
    this.listData = [];
    this.appConfig.filterForm.reset();
    this.appConfig.filterPage.page = 1;
    this.appConfig.filterPage.limit = 10;
    this.processData = [];
    this.dt?.reset();
    this.fetchPermission();
    this.getTableConfigAndInboxData();
  }

  refreshInvoice(id: number) {
    this._expenseService.refreshInvoice(id).subscribe({
      next: ({ message }) => {
        this._messageHandlerService.handleSuccess(message);
        this.getExpenseInboxData();
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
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
    this._zipService.downloadZipFromUrls(files, 'expenseInvoiceDocuments.zip');
  }
  reUploadInvoice(id: number) {
    this._expenseService.reUploadInvoice(id).subscribe({
      next: ({ message }) => {
        this._messageHandlerService.handleSuccess(message);
        this.getExpenseInboxData();
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  calculateAndGetInboxData(recordsToUpdate: IExpenses[]) {
    const remainingRecords = this.appConfig.filterPage.totalRecords - recordsToUpdate.length;
    const totalPages = Math.ceil(remainingRecords / this.appConfig.filterPage.limit) || 1;
    const newPage = this.appConfig.filterPage.page > totalPages ? totalPages : this.appConfig.filterPage.page;
    const newFirst = (newPage - 1) * this.appConfig.filterPage.limit;

    this.first = newFirst;
    this.appConfig.filterPage.page = newPage;

    this.getExpenseInboxData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

import { Component, inject, ViewChild } from '@angular/core';
import { ToolbarModule } from 'primeng/toolbar';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { Table, TableModule, TablePageEvent } from 'primeng/table';
import { Store } from '@ngrx/store';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { EExpenseListType } from '../../../../shared/models/expense.model';
import { catchError, EMPTY, interval, Subject, Subscription, switchMap, takeUntil, tap } from 'rxjs';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { ActivatedRoute, Router } from '@angular/router';
import { ITalleProcessorDataModel } from '../../../../shared/models/tally-processor.model';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../../shared/models/permission.model';
import { PermissionService } from '../../../services/permission.service';
import { EConfigTableName, IFlatPayload } from '../../../../shared/models/configure.model';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { ConfigureService } from '../../../services/configure.service';
import { ExpenseService } from '../../../services/expense.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { EButtonType } from '../../../../shared/models/button.model';
import { DatePipe, NgClass, SlicePipe, TitleCasePipe } from '@angular/common';
import { TallyProgressBarComponent } from '../../common/tally-progress-bar/tally-progress-bar.component';
import { SelectChangeEvent, SelectModule } from 'primeng/select';
import { TooltipModule } from 'primeng/tooltip';
import { BulkUploadService } from '../../../services/bulk-upload.service';
import { SessionStorageService } from '../../../../shared/services/session-storage.service';
import { SessionStorageKey } from '../../../../shared/constant/sessionStorageKey.constant';
import { EncryptionService } from '../../../../shared/services/encryption.service';
import { ButtonModule } from 'primeng/button';
import {
  ICostCenterDataModel,
  IGstRegistrationModel,
  IStockItemLedgerDataModel,
  IVoucherNumberSerialModel,
  IVoucherTypeModel
} from '../../../../shared/models/tallyMasterData.model';
import { selectMasterData } from '../../../../state/master-data/master-data.selector';
import { EMasterDataType } from '../../../../shared/models/masterData.model';
import { MasterDataService } from '../../../../shared/services/master-data.service';
import { LedgerMapperService } from '../../../services/ledger-mapper.service';
import { ELedgerType, ILedger, IMasterLedgerItemData } from '../../../../shared/models/ledger.model';
import { DatePickerModule } from 'primeng/datepicker';
import { EExpenseType, EInvoiceSampleType, EInvoiceStatus, Nullable } from '../../../../shared/models/common.model';
import { TallyCompanyService } from '../../../../shared/services/tally-company.service';
import { SocketConstants } from '../../../../shared/constant/socket.constant';
import { generateUUID } from '../../../../shared/utilities/general';
import { SocketService } from '../../../../shared/services/socket.service';
import { environment } from '../../../../../environments/environment';
import { CommonService } from '../../../services/common.service';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { EModuleType, IBulkFiles, IBulkFilterForm } from '../../../../shared/models/bulkUpload.model';
import { DialogModule } from 'primeng/dialog';
import { RadioButtonModule } from 'primeng/radiobutton';
import { BulkUploadFilesComponent } from '../../common/bulk-upload-files/bulk-upload-files.component';
import { ConfigureDialogComponent } from '../../../../shared/components/configure-dialog/configure-dialog.component';
import { getTree } from './table.config';
import { getColumns, IColumnConfig, IParentColumnConfig, parentColumns } from './column.config';
import { BulkExpenseFormService } from '../../../services/bulk-expense-form.service';
import { LedgerSelectComponent } from '../../../../shared/components/ledger-select/ledger-select.component';
import { TableInputComponent } from '../../../../shared/components/table-input/table-input.component';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';
import { AddLedgerComponent } from '../../common/add-ledger/add-ledger.component';
import { AddStockLedgerComponent } from '../../common/add-stock-ledger/add-stock-ledger.component';
import { BulkInboxFilterComponent } from '../../common/bulk-inbox-filter/bulk-inbox-filter.component';
import { UpdateMultipleComponent } from '../../common/update-multiple/update-multiple.component';
import { selectLookupMasterData } from '../../../../state/lookup-master-data/lookup-master-data.selector';
import { ELookupMasterDataType, ILookupMasterDataModel } from '../../../../shared/models/lookupMasterData.model';
import { LookupMasterDataService } from '../../../../shared/services/lookup-master-data.service';
import { StatusComponent } from '../../../../shared/components/status/status.component';
import { Popover, PopoverModule } from 'primeng/popover';
import { TagModule } from 'primeng/tag';
import { ECompanyGstLedgerMappingModuleType, ICompanyGstLedgerMappingModel } from '../../../../shared/models/companyGstMapping.model';
import { CompanyGstLedgerMappingService } from '../../../services/companyGstLedgerMapping.service';
import { TreeTableNode } from 'primeng/api';
import { IBulkExpense, IExpenseDetails } from '../../../../shared/models/bulkExpense.model';
import { DefaultInvoiceValue, SetDefaultAndMapManyExpSales } from '../../../../shared/models/excelMultipleUpdate.model';
import { FormatDecimalPipe } from '../../../../shared/pipes/format-decimal.pipe';
import { SyncLedgersComponent } from '../../../../shared/components/sync-ledgers/sync-ledgers.component';
import { IItemStockData } from '../../../../shared/models/stockLedger.model';
import { StockLedgerSelectComponent } from '../../../../shared/components/stock-ledger-select/stock-ledger-select.component';
import { BulkUploadPurchaseSalesComponent } from '../../common/bulk-upload/bulk-upload-purchase-sales/bulk-upload-purchase-sales.component';
import { findMatching } from '../../../../shared/utils/common.utils';
import { LedgerMasterSelectComponent } from '../../../../shared/components/ledger-master-select/ledger-master-select.component';

@Component({
  selector: 'app-bulk-inbox',
  imports: [
    ToolbarModule,
    TooltipModule,
    ButtonComponent,
    ButtonModule,
    RadioButtonModule,
    TableModule,
    DialogModule,
    SlicePipe,
    TitleCasePipe,
    TallyProgressBarComponent,
    SelectModule,
    ReactiveFormsModule,
    FormsModule,
    DatePickerModule,
    ToggleSwitchModule,
    BulkUploadFilesComponent,
    ConfigureDialogComponent,
    DatePipe,
    DatePickerModule,
    LedgerSelectComponent,
    TableInputComponent,
    InputComponent,
    InputSelectComponent,
    AddLedgerComponent,
    AddStockLedgerComponent,
    BulkInboxFilterComponent,
    UpdateMultipleComponent,
    StatusComponent,
    PopoverModule,
    TagModule,
    FormatDecimalPipe,
    SyncLedgersComponent,
    StockLedgerSelectComponent,
    NgClass,
    BulkUploadPurchaseSalesComponent,
    LedgerMasterSelectComponent
  ],
  templateUrl: './bulk-inbox.component.html',
  styleUrl: './bulk-inbox.component.scss',
  providers: [BulkExpenseFormService, LedgerMapperService]
})
export class BulkInboxComponent {
  private readonly destroy$ = new Subject<void>();

  @ViewChild('dt') dt!: Table;
  @ViewChild('op') op!: Popover;

  _store = inject(Store);
  _fb = inject(FormBuilder);
  _router = inject(Router);
  _activatedRoute = inject(ActivatedRoute);
  _configureService = inject(ConfigureService);
  _commonService = inject(CommonService);
  _expenseService = inject(ExpenseService);
  _bulkUploadService = inject(BulkUploadService);
  _permissionService = inject(PermissionService);
  _masterDataService = inject(MasterDataService);
  _ledgerMapper = inject(LedgerMapperService);
  _tallyCompanyService = inject(TallyCompanyService);
  _messageHandlerService = inject(MessageHandlerService);
  _localStorageService = inject(LocalStorageService);
  _sessionStorageService = inject(SessionStorageService);
  _socketService = inject(SocketService);
  _formService = inject(BulkExpenseFormService);
  _lookupMasterDataService = inject(LookupMasterDataService);
  _companyGstLedgerMappingService = inject(CompanyGstLedgerMappingService);
  isEditColumn = false;
  showBulkUploadDialog = false;
  showDownloadDialog = false;
  expenseModule = EModuleType.EXPENSE;
  invoiceType = EInvoiceSampleType.WITHOUT_ITEM;
  approveStatus = EInvoiceStatus.APPROVED;
  backToInboxStatus = EInvoiceStatus.SAVED;
  pushToReviewStatus = EInvoiceStatus.UNDER_REVIEW;
  errorFromTallyStatus = EInvoiceStatus.ERROR_FROM_TALLY;
  bulkFilter: boolean = false;
  filterDialog: boolean = false;
  isFilterApplied: boolean = false;

  get expenseType() {
    return Object.values(EInvoiceSampleType);
  }

  withItemExpense = EExpenseType.WITH_ITEM;
  get expenseFileType() {
    if (this.bulkExpenseType === EExpenseType.WITH_ITEM) {
      return EInvoiceSampleType.WITH_ITEM;
    }
    if (this.bulkExpenseType === EExpenseType.WITHOUT_ITEM) {
      return EInvoiceSampleType.WITHOUT_ITEM;
    }
    if (this.bulkExpenseType === EExpenseType.JOURNAL) {
      return EInvoiceSampleType.JOURNAL;
    }
    return '';
  }
  popUpInfo: { selectedExpense: IBulkExpense | null; popupType: 'info' | 'error' | null } = {
    selectedExpense: null,
    popupType: null
  };

  appConfig = new AppConfig(this._fb);
  listType!: EExpenseListType;
  expensePermission = '';
  tableName!: EConfigTableName;
  parentColumns: IParentColumnConfig[] = [];
  columns: IColumnConfig[] = [];
  filterColumns: IColumnConfig[] = [];
  listData: IBulkExpense[] = [];
  filteredData: IBulkExpense[] = [];
  taxabilityType: ILookupMasterDataModel[] = [];
  selectedRows: IBulkExpense[] = [];
  processData: ITalleProcessorDataModel[] = [];
  companyGstLedgerMapping: ICompanyGstLedgerMappingModel[] = [];
  buttonType = EButtonType;
  first = 0;
  selectedBulkFile = 0;
  bulkFileList: IBulkFiles[] = [];
  subscriptions: Subscription[] = [];
  voucherTypeData: IVoucherTypeModel[] = [];
  purchaseLedgerData: ILedger[] = [];
  additionLedger: ILedger[] = [];
  ledgerData: ILedger[] = [];
  gstLedgerData: ILedger[] = [];
  partyLedgerData: ILedger[] = [];
  costCenterData: ICostCenterDataModel[] = [];
  gstRegistrationData: IGstRegistrationModel[] = [];
  voucherNumberSerialData: IVoucherNumberSerialModel[] = [];
  stockItemLedgerData: IStockItemLedgerDataModel[] = [];
  tallyConnected = false;
  permissionToExpense = false;
  permissionToListFiles = false;
  showListFiles = false;
  showProcessDialog = false;
  configureDialog: boolean = false;
  configureList: TreeTableNode[] = [];
  showAddLedgerDialog: boolean = false;
  bulkUpdateDialog: boolean = false;
  showAddStockLedgerDialog: boolean = false;
  bulkExpenseType: EExpenseType | undefined;
  expenseInbox = EExpenseListType.INBOX;
  expenseReview = EExpenseListType.REVIEW;
  expenseArchive = EExpenseListType.ARCHIVE;
  editedRow: IBulkExpense | null = null;
  LedgerData: IMasterLedgerItemData | null = null;
  itemData: IItemStockData | null = null;

  constructor() {
    this.fetchMasterData();
    this._activatedRoute.params.subscribe((params) => {
      if (params['type']) {
        this.listType = params['type'] as EExpenseListType;
        this.expensePermission = this.listType === EExpenseListType.INBOX ? 'Expense Inbox' : this.listType === EExpenseListType.ARCHIVE ? 'Expense Archive' : 'Expense Review';
        if (this.expensePermission) {
          this.getFiles();
          this.onExpensePageChange();
        }
      }
    });
  }

  ngOnInit() {
    const fileId = this._sessionStorageService.getItem(SessionStorageKey.SELECTED_BULK_UPLOAD_FILE_EXPENSE);
    const expenseType = this._sessionStorageService.getItem(SessionStorageKey.SELECTED_BULK_UPLOAD_FILE_EXPENSE_TYPE);
    if (fileId && expenseType) {
      const decryptedId = +EncryptionService.decryptData(fileId);
      const decryptedExpenseType = +EncryptionService.decryptData(expenseType);
      this.selectedBulkFile = decryptedId;
      this.bulkExpenseType = decryptedExpenseType;
    }
    this.handleSocketResponse();
    this.checkTallyConnection();
  }

  fetchMasterData() {
    this.subscriptions.push(
      this._store.select(selectMasterData).subscribe((masterData) => {
        this.costCenterData = this._masterDataService.getMasterData(masterData, EMasterDataType.COST_CENTERS);
        this.gstRegistrationData =
          (this._masterDataService.getMasterData(masterData, EMasterDataType.COMPANY_GST_DETAILS) as IGstRegistrationModel[])?.filter((x) => x.gstNumber) ?? [];
        this.voucherTypeData = ((this._masterDataService.getMasterData(masterData, EMasterDataType.VOUCHER_TYPE) as IVoucherTypeModel[]) ?? []).filter(
          (x) => x.parent?.toLowerCase() === (this.bulkExpenseType === EExpenseType.JOURNAL ? 'journal' : 'purchase')
        );
        this.stockItemLedgerData = this._masterDataService.getMasterData(masterData, EMasterDataType.STOCK_ITEMS);
        this.configureList = getTree(this.bulkExpenseType, this.gstRegistrationData.length > 1);
        this.applySelections(this.appConfig.filterPage.tree);
      })
    );
    this.subscriptions.push(
      this._store.select(selectLookupMasterData).subscribe((masterData) => {
        this.taxabilityType = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.TAXABILITY_TYPE);
      })
    );
    this.getLedgers();
  }

  getLedgers() {
    this.subscriptions.push(
      this._ledgerMapper
        .getBulkLedgers$(
          [ELedgerType.PARTY_LEDGER, ELedgerType.PURCHASE_LEDGER, ELedgerType.ROUND_OFF_LEDGER_EXPENSE, ELedgerType.GST_LEDGER_EXPENSE, ELedgerType.ADD_LEDGER_EXPENSE],
          this.bulkExpenseType ?? EExpenseType.WITHOUT_ITEM
        )
        .subscribe((res) => {
          this.partyLedgerData = res[ELedgerType.PARTY_LEDGER];
          this.purchaseLedgerData = res[ELedgerType.PURCHASE_LEDGER];
          this.ledgerData = res[ELedgerType.ROUND_OFF_LEDGER_EXPENSE];
          this.gstLedgerData = res[ELedgerType.GST_LEDGER_EXPENSE];
          this.additionLedger = res[ELedgerType.ADD_LEDGER_EXPENSE];
        })
    );
  }

  getFiles() {
    this._bulkUploadService.getUploadList(EModuleType.EXPENSE).subscribe({
      next: (res) => {
        this.bulkFileList = res.data;
        const fileId = this._sessionStorageService.getItem(SessionStorageKey.SELECTED_BULK_UPLOAD_FILE_EXPENSE);
        const expenseType = this._sessionStorageService.getItem(SessionStorageKey.SELECTED_BULK_UPLOAD_FILE_EXPENSE_TYPE);
        if (fileId && expenseType) {
          const decryptedId = +EncryptionService.decryptData(fileId);
          const decryptedExpenseType = +EncryptionService.decryptData(expenseType);
          this.selectedBulkFile = decryptedId;
          this.bulkExpenseType = decryptedExpenseType;
          this.getExpenseInboxData();
          this.getLedgers();
        }
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  checkFormTallyConnection() {
    this.tallyConnected = this._tallyCompanyService.isTallyConnected();
  }

  checkTallyConnection() {
    interval(environment.DEFAULT_TIMEOUT)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.checkFormTallyConnection();
      });
  }

  onExpensePageChange() {
    if (this.dt && this.isEditColumn && this.editedRow) {
      this.dt.cancelRowEdit(this.editedRow);
      this.isEditColumn = false;
      this.editedRow = null;
    }
    this.listData = [];
    this.appConfig.filterForm.reset();
    this.appConfig.filterPage.page = 1;
    this.appConfig.filterPage.limit = 10;
    this.processData = [];
    this.selectedRows = [];
    this.dt?.reset();
    this.fetchPermission();
    this.getTableConfigAndInboxData();
  }

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionAddOrUpload = this._permissionService.hasPermission(permissions.permissions, 'Expense Bulk Upload', 'Upload');
    this.permissionToListFiles = this._permissionService.hasPermission(permissions.permissions, 'Expense Bulk Upload', 'Enable');
    this.permissionToExpense = this._permissionService.hasPermission(permissions.permissions, 'Expense', 'Enable');
    this.appConfig.permissionEdit = this._permissionService.hasPermission(permissions.permissions, this.expensePermission, 'Edit');
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permissions.permissions, this.expensePermission, 'Enable');
    this.appConfig.permissionDelete = this._permissionService.hasPermission(permissions.permissions, this.expensePermission, 'Delete');
    this.appConfig.permissionPushToReview = this._permissionService.hasPermission(permissions.permissions, this.expensePermission, 'Push to Review');
    this.appConfig.permissionPushBackToInbox = this._permissionService.hasPermission(permissions.permissions, this.expensePermission, 'Push Back to Inbox');
    this.appConfig.permissionApprove = this._permissionService.hasPermission(permissions.permissions, this.expensePermission, 'Approve');
    this.appConfig.permissionDownloadSample = this._permissionService.hasPermission(permissions.permissions, 'Expense Bulk Upload', 'Download Sample File');
  }

  getTableConfigAndInboxData() {
    switch (this.listType) {
      case EExpenseListType.INBOX:
        this.tableName = EConfigTableName.BULK_EXPENSE_INBOX;
        break;
      case EExpenseListType.REVIEW:
        this.tableName = EConfigTableName.BULK_EXPENSE_REVIEW;
        break;
      case EExpenseListType.ARCHIVE:
        this.tableName = EConfigTableName.BULK_EXPENSE_ARCHIVE;
        break;
      default:
        break;
    }
    const tableName = this.tableName;
    const userId = this._localStorageService.getUserId();
    let params = `?tableName=${tableName}&userId=${userId}`;
    this._configureService.getTableTreeConfig(params).subscribe({
      next: (res) => {
        this.configureList = getTree(this.bulkExpenseType, this.gstRegistrationData.length > 1);
        this.applySelections(res.data);
      }
    });
  }

  applySelections(selectedData?: IFlatPayload) {
    this.appConfig.filterPage.tree = selectedData ?? {};
    this.columns = this.getSelectedColumnsFromTree(selectedData);
    this.parentColumns = this.getParentColumns(this.columns);
    this.filterColumns = this.getFilterColumns(this.columns, this.parentColumns);
  }

  getExpenseInboxData() {
    if (!this.selectedBulkFile) return;
    let params = `?fileId=${this.selectedBulkFile}&page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}&type=${this.listType}&expenseType=${this.bulkExpenseType}`;
    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;
    if (this.appConfig.filterPage.search?.length) {
      params += `&search=${this.appConfig.filterPage.search}`;
    }
    if (this.appConfig.filterPage.filterSearch?.length) {
      params += `&${this.appConfig.filterPage.filterSearch}`;
    }
    if (this.appConfig.filterPage.exportData) params += `&exportData=true&exportFileType=${this.appConfig.filterPage.exportFileType}`;
    this._companyGstLedgerMappingService
      .getCompanyGstLedgerMap(ECompanyGstLedgerMappingModuleType.EXPENSE)
      .pipe(
        tap((res) => {
          this.companyGstLedgerMapping = res.data || [];
        }),
        switchMap(() => {
          return this._expenseService.getExpenseInboxBulkData(params);
        }),
        tap((response) => {
          if (!params.includes('exportData=true')) {
            this.appConfig.filterPage.exportData = false;

            this.listData = this.listType === EExpenseListType.INBOX ? this.setDefaultValues(response.data) : response.data;
            this.filteredData = [...this.listData];
            this.appConfig.filterPage.totalRecords = response.totalCount;

            this.getLedgers();
          }
        }),
        catchError((error) => {
          this.appConfig.filterPage.exportData = false;
          this._messageHandlerService.handleError(error);
          return EMPTY;
        })
      )
      .subscribe();
  }

  setDefaultValues(expenses: IBulkExpense[]): IBulkExpense[] {
    const isVoucherType = this.voucherTypeData.length;
    const defaultVoucherData = isVoucherType ? this.voucherTypeData.find((x) => x.parent === x.purchaseVoucherType) : null;
    this.voucherNumberSerialData = defaultVoucherData ? defaultVoucherData.voucherNumberSeries : [];
    return expenses.map((expense) => ({
      ...expense,
      ...this.setDefaultPartyLedgers(expense),
      invoiceDate: new Date(expense.invoiceDate),
      voucherDate: new Date(expense.voucherDate),
      voucherType: defaultVoucherData && !expense.voucherTypeGUID ? defaultVoucherData.purchaseVoucherType : expense.voucherType,
      voucherTypeGUID: defaultVoucherData && !expense.voucherTypeGUID ? defaultVoucherData.guid : expense.voucherTypeGUID,
      voucherNumberSerial: !expense.voucherNumberSerial && this.voucherNumberSerialData?.[0]?.name ? this.voucherNumberSerialData?.[0]?.name : expense.voucherNumberSerial,
      gstRegistration: !expense.gstRegistration && this.gstRegistrationData.length === 1 ? this.gstRegistrationData[0].name : expense.gstRegistration,
      gstRegistrationGUID: !expense.gstRegistrationGUID && this.gstRegistrationData.length === 1 ? this.gstRegistrationData[0].guid : expense.gstRegistrationGUID,
      gstRegistrationPOS: !expense.gstRegistrationGUID && this.gstRegistrationData.length === 1 ? this.gstRegistrationData[0].placeOfSupply : expense.gstRegistrationPOS,
      gstRegistrationState: !expense.gstRegistrationGUID && this.gstRegistrationData.length === 1 ? this.gstRegistrationData[0].state : expense.gstRegistrationState,
      companyGstRegistrationType:
        !expense.gstRegistrationGUID && this.gstRegistrationData.length === 1 ? this.gstRegistrationData[0].registrationType : expense.companyGstRegistrationType,
      expenseDetails: expense.expenseDetails.map((x) => this.mapCompanyGstLedger(x))
    }));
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

  onBulkFileChange(event: SelectChangeEvent) {
    if (this.isEditColumn) {
      this._messageHandlerService.handleError({
        error: { message: 'You have unsaved changes. Please save or cancel the current edit before switching files.' }
      });
      return;
    }
    const file = this.bulkFileList.find((x) => x.id === event.value);
    if (!file) return;
    const expenseType = file.invoiceType as EExpenseType;
    const id = EncryptionService.encryptData(String(event?.value));
    const invoiceTypeEncrypted = EncryptionService.encryptData(String(expenseType));
    this._sessionStorageService.setItem(SessionStorageKey.SELECTED_BULK_UPLOAD_FILE_EXPENSE, id);
    this._sessionStorageService.setItem(SessionStorageKey.SELECTED_BULK_UPLOAD_FILE_EXPENSE_TYPE, invoiceTypeEncrypted);
    this.bulkExpenseType = expenseType;
    this.configureList = getTree(expenseType, this.gstRegistrationData.length > 1);
    this.applySelections(this.appConfig.filterPage.tree);
    this.fetchMasterData();
    this.getExpenseInboxData();
  }

  setDefaultPartyLedgers(expense: IBulkExpense): IBulkExpense {
    const { partyGSTINFromOCR: ocrValue, partyLedgerGUID: partyGUID, partyName } = expense;

    if ((!ocrValue && !partyName) || partyGUID) {
      return expense;
    }
    if (ocrValue) {
      const ledger = this.partyLedgerData?.find((x) => x.gstin === ocrValue);
      if (ledger && ledger.guid) {
        return this.onDefaultPartyChange(ledger, expense);
      }

      const matchedGST = findMatching(this.partyLedgerData, ocrValue, 'gstin');
      if (matchedGST && matchedGST.guid) {
        return this.onDefaultPartyChange(matchedGST, expense);
      }
    }

    if (partyName) {
      const matchedName = findMatching(this.partyLedgerData, partyName, 'ledger');
      if (matchedName && matchedName.guid) {
        return this.onDefaultPartyChange(matchedName, expense);
      }
    }

    return expense;
  }

  onDefaultPartyChange(selectedLedger: ILedger, expense: IBulkExpense) {
    expense.partyLedger = selectedLedger?.ledger ?? expense.partyLedger;
    expense.partyLedgerGUID = selectedLedger?.guid ?? expense.partyLedgerGUID;
    expense.partyMailingAddress = selectedLedger?.mailingName ?? expense.partyMailingAddress;
    expense.partyAddressLine1 = selectedLedger?.addressLine1 ?? expense.partyAddressLine1;
    expense.partyAddressLine2 = selectedLedger?.addressLine2 ?? expense.partyAddressLine2;
    expense.partyAddressLine3 = selectedLedger?.addressLine3 ?? expense.partyAddressLine3;
    expense.partyAddressLine4 = selectedLedger?.addressLine4 ?? expense.partyAddressLine4;
    expense.partyAddressLine5 = selectedLedger?.addressLine5 ?? expense.partyAddressLine5;
    expense.state = selectedLedger?.state ?? expense.state;
    expense.partyPinCode = selectedLedger?.pinCode ?? expense.partyPinCode;
    expense.partyCountry = selectedLedger?.country ?? expense.partyCountry;
    expense.partyGstRegistrationType = selectedLedger?.gstRegistrationType ?? expense.partyGstRegistrationType;
    expense.partyGSTIN = selectedLedger?.gstin ?? expense.partyGSTIN;
    expense.partyPOS = selectedLedger?.placeOfSupply ?? expense.partyPOS;
    return expense;
  }

  onRowEditInit(expense: IBulkExpense) {
    if (this.isEditColumn) {
      this._messageHandlerService.handleError({
        error: { message: 'You have unsaved changes. Please save the edited transaction before proceeding.' }
      });
      return;
    }
    this._formService.patchFormValue(expense);
    this.isEditColumn = true;
    this.editedRow = expense;
  }

  onRowEditSave() {
    let payload = this._formService.buildExpensePayload();
    this._expenseService.updateBulkExpenseWithStatus(payload as IBulkExpense, EInvoiceStatus.SAVED).subscribe({
      next: ({ message, data }) => {
        this._messageHandlerService.handleSuccess(message);
        this.onRowEditCancel(data);
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  onRowEditCancel(row: any) {
    this._formService.clearForm();
    this.isEditColumn = false;
    this.dt.cancelRowEdit(row);
    this.getExpenseInboxData();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }

  validateExpense() {
    if (this.selectedRows.length === 0) return;
    const selectedIds = new Set(this.selectedRows.map((item) => item.id));
    this.filteredData = this.filteredData.map((item) =>
      selectedIds.has(item.id) ? { ...item, isValid: this._formService.isValidExpense(item, this.gstRegistrationData) } : { ...item, isValid: true }
    );
  }

  approveInvoice(isPushToTally = false) {
    if (this.selectedRows.length === 0) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, select at least one record' } });
      return;
    }
    if (!isPushToTally && this.selectedRows.some((x) => x.processStatus === EInvoiceStatus.APPROVED)) {
      this._messageHandlerService.handleError({ error: { message: 'Some invoice already Approved' } });
      return;
    }
    this.validateExpense();
    if (!this.filteredData.every((x) => x.isValid)) {
      this._messageHandlerService.handleError({ error: { message: 'Some invoice are invalid' } });
      return;
    }
    const body: SetDefaultAndMapManyExpSales = {
      defaultInvoiceValue: this.getDefaultValues(this.selectedRows, EInvoiceStatus.APPROVED),
      companyId: Number(this._localStorageService.getCompanyId())
    };
    this._expenseService.setDefaultValuesAndMapBulkExpense(body).subscribe({
      next: (res) => {
        this.calculateAndGetInboxData(this.selectedRows);
        if (isPushToTally) {
          this.pushToTally();
        } else {
          this._messageHandlerService.handleSuccess(res.message);
        }
        this.selectedRows = [];
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  calculateAndGetInboxData(recordsToUpdate: IBulkExpense[]) {
    const remainingRecords = this.appConfig.filterPage.totalRecords - recordsToUpdate.length;
    const totalPages = Math.ceil(remainingRecords / this.appConfig.filterPage.limit) || 1;
    const newPage = this.appConfig.filterPage.page > totalPages ? totalPages : this.appConfig.filterPage.page;
    const newFirst = (newPage - 1) * this.appConfig.filterPage.limit;
    this.first = newFirst;
    this.appConfig.filterPage.page = newPage;
    this.getExpenseInboxData();
  }

  pushToTally() {
    if (this.selectedRows.length === 0) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, select at least one record' } });
      return;
    }
    const mappedTallyCompanyGuid = this._tallyCompanyService.validateAndGetTallyCompany();
    if (mappedTallyCompanyGuid && this.selectedRows.length) {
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
            jsonData: { expenseId: item.id },
            mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid,
            xmlType,
            companyId,
            requestId
          }
        });
        this.showProcessDialog = true;
        this.processData = tProcessData;
      });
    }
  }

  handleSocketResponse() {
    this._socketService.message$.pipe(takeUntil(this.destroy$)).subscribe((res) => {
      if (200 === res.status && res.event === SocketConstants.EVENT_TYPE.POST_XML_DATA_RESPONSE) {
        const processor = this.processData.find((e) => e.requestId === res.requestId);
        if (processor) {
          const { isCreated, errorMsg } = res.data;
          processor.status = isCreated ? 'success' : 'error';
          processor.errorMsg = isCreated ? null : errorMsg;
          if (!this.processData.find((e) => e.status === 'in-progress')) {
            if (this.processData.every((e) => e.status === 'error')) {
              if (this.processData.length === 1) {
                this._messageHandlerService.handleError({ error: { message: this.processData?.[0]?.errorMsg } });
              } else {
                this._messageHandlerService.handleError({ error: { message: 'Failed to push expense.' } });
              }
              this.getExpenseInboxData();
            } else if (this.processData.every((e) => e.status === 'success')) {
              this._messageHandlerService.handleSuccess('Purchase/Expense push to tally successfully.');
              if (!this.bulkUpdateDialog) {
                this._router.navigate(['/expense/list/', EExpenseListType.ARCHIVE]);
              }
            } else {
              let completedCount = 0;
              let errorCount = 0;
              this.processData.forEach((e) => {
                if (e.status === 'success') completedCount++;
                else if (e.status === 'error') errorCount++;
              });
              this._messageHandlerService.handleInfo(`Total ${completedCount} Expenses push to tally successfully and ${errorCount} failed to push.`);
              this.getExpenseInboxData();
            }
          }
          this.processData = [...this.processData];
        }
      }
    });
  }

  pushToReview(status: string) {
    if (this.selectedRows.length === 0) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, select at least one record' } });
      return;
    }
    this.validateExpense();
    if (!this.filteredData.every((x) => x.isValid)) {
      this._messageHandlerService.handleError({ error: { message: 'Some invoice are invalid' } });
      return;
    }
    const body: SetDefaultAndMapManyExpSales = {
      defaultInvoiceValue: this.getDefaultValues(this.selectedRows, status as EInvoiceStatus),
      companyId: Number(this._localStorageService.getCompanyId())
    };

    this._expenseService.setDefaultValuesAndMapBulkExpense(body).subscribe({
      next: (res) => {
        this.calculateAndGetInboxData(this.selectedRows);
        this.selectedRows = [];
        this._messageHandlerService.handleSuccess(res.message);
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  onUploadDialogClose() {
    this.showBulkUploadDialog = false;
    this.getFiles();
  }

  backToInbox(status: string) {
    if (this.selectedRows.length === 0) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, select at least one record' } });
      return;
    }

    const ids = this.selectedRows.map((item) => item.id);
    const body: SetDefaultAndMapManyExpSales = {
      defaultInvoiceValue: this.getDefaultValues(this.selectedRows, status as EInvoiceStatus),
      companyId: Number(this._localStorageService.getCompanyId())
    };
    this._expenseService.setDefaultValuesAndMapBulkExpense(body).subscribe({
      next: (res) => {
        this.calculateAndGetInboxData(this.selectedRows);
        this.selectedRows = [];
        this._messageHandlerService.handleSuccess(res.message);
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  multipleDelete() {
    if (this.selectedRows.length === 0) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, select at least one record' } });
      return;
    }
    const body = {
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

  onDownload() {
    let filePath = '';
    switch (this.invoiceType) {
      case EInvoiceSampleType.WITHOUT_ITEM:
        filePath = 'assets/accomation/bulk-upload/expense/Bulk_Upload_Sample_Without_Item.xlsx';
        break;
      case EInvoiceSampleType.WITH_ITEM:
        filePath = 'assets/accomation/bulk-upload/expense/Bulk_Upload_Sample_With_Item.xlsx';
        break;
      case EInvoiceSampleType.JOURNAL:
        filePath = 'assets/accomation/bulk-upload/expense/Bulk_Upload_Sample_Journal.xlsx';
        break;
      default:
        return;
    }
    const link = document.createElement('a');
    link.href = filePath;
    link.click();
    this.showDownloadDialog = false;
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
          companyId
        }
      });
      this._messageHandlerService.handleSuccess('Push to Tally sync has started. This process may take some time.');
    }
  }

  getParentColumns(columns: IColumnConfig[]): IParentColumnConfig[] {
    const parentColumnHeaders: IParentColumnConfig[] = parentColumns;

    const activeParentColumns: IParentColumnConfig[] = parentColumnHeaders
      .map((parent) => {
        const children = columns.filter((column) => column.parent === parent.field);
        return {
          ...parent,
          children: children.length,
          defaultChildren: children.filter((column) => column.isDefault).length
        };
      })
      .filter((parent) => parent.children > 0)
      .sort((a, b) => a.order - b.order);

    return activeParentColumns;
  }

  getSelectedColumnsFromTree(selectedData?: IFlatPayload): IColumnConfig[] {
    const selectedColumns: IColumnConfig[] = [];
    getColumns(this.bulkExpenseType, this.gstRegistrationData.length > 1).forEach((column) => {
      if (
        column.isDefault ||
        (selectedData && selectedData[column.field] && selectedData[column.field].checked) ||
        (selectedData && selectedData[column.parent] && selectedData[column.parent]?.checked)
      ) {
        selectedColumns.push(column);
      }
    });

    return selectedColumns.sort((a, b) => a.order - b.order);
  }

  getFilterColumns(columns: IColumnConfig[], parentColumns: IParentColumnConfig[]): IColumnConfig[] {
    const filterColumns: IColumnConfig[] = [];
    parentColumns.forEach((parentColumn) => {
      const children = columns.filter((column) => column.parent === parentColumn.field);
      if (parentColumn.isActive && children.length > 0) {
        filterColumns.push(...children);
      } else {
        const defaultChildren = children.filter((column) => column.isDefault || column.partialDefault);
        if (defaultChildren.length > 0) {
          filterColumns.push(...defaultChildren);
        }
      }
    });
    return filterColumns;
  }

  activeParentColumn(parentColumn: IParentColumnConfig) {
    this.parentColumns.forEach((column) => {
      if (column.field === parentColumn.field) {
        column.isActive = !column.isActive;
      } else {
        column.isActive = false;
      }
    });
    this.filterColumns = this.getFilterColumns(this.columns, this.parentColumns);
  }

  onVoucherTypeChange(event: IVoucherTypeModel) {
    if (event) {
      const name = this.voucherTypeData.filter((x) => x.guid === event.guid);
      this._formService.getControl('voucherType').setValue(name[0]?.purchaseVoucherType ?? null);
      this.voucherNumberSerialData = name[0].voucherNumberSeries ?? [];
      if (this.voucherNumberSerialData?.length === 1) {
        this._formService.getControl('voucherNumberSerial').setValue(this.voucherNumberSerialData[0]?.name ?? null);
        this.onVoucherSeriesChange(event.voucherNumberSeries[0]);
      }
    } else {
      this._formService.getControl('voucherNumberSerial').setValue(null);
      this.onVoucherSeriesChange(null);
    }
  }

  onVoucherSeriesChange(event: IVoucherNumberSerialModel | null) {
    if (event) {
      this._formService.getControl('voucherNumberingMethod').setValue(event.numberingMethod ?? null);
    } else {
      this._formService.getControl('voucherNumberingMethod').setValue(null);
    }
  }
  onPartyChange(event: SelectChangeEvent, expense: IBulkExpense) {
    const selectedLedger = this.partyLedgerData.find((x) => x.guid === event.value);
    expense.partyLedger = selectedLedger?.ledger ?? expense.partyLedger;
    expense.partyLedgerGUID = selectedLedger?.guid ?? expense.partyLedgerGUID;
    expense.partyMailingAddress = selectedLedger?.mailingName ?? expense.partyMailingAddress;
    expense.partyAddressLine1 = selectedLedger?.addressLine1 ?? expense.partyAddressLine1;
    expense.partyAddressLine2 = selectedLedger?.addressLine2 ?? expense.partyAddressLine2;
    expense.partyAddressLine3 = selectedLedger?.addressLine3 ?? expense.partyAddressLine3;
    expense.partyAddressLine4 = selectedLedger?.addressLine4 ?? expense.partyAddressLine4;
    expense.partyAddressLine5 = selectedLedger?.addressLine5 ?? expense.partyAddressLine5;
    expense.state = selectedLedger?.state ?? expense.state;
    expense.partyPinCode = selectedLedger?.pinCode ?? expense.partyPinCode;
    expense.partyCountry = selectedLedger?.country ?? expense.partyCountry;
    expense.partyGstRegistrationType = selectedLedger?.gstRegistrationType ?? expense.partyGstRegistrationType;
    expense.partyGSTIN = selectedLedger?.gstin ?? expense.partyGSTIN;
    expense.partyPOS = selectedLedger?.placeOfSupply ?? expense.partyPOS;

    this._expenseService.partialExpenseUpdate(expense).subscribe({
      next: ({ message }) => {
        this._messageHandlerService.handleSuccess(message);
        this.getExpenseInboxData();
      },
      error: (err) => {
        this._messageHandlerService.handleSuccess(err);
      }
    });
  }

  onPurchaseLedgerChange(event: SelectChangeEvent, expense: IBulkExpense, item: Nullable<IExpenseDetails>) {
    const selectedLedger = this.purchaseLedgerData.find((x) => x.guid === event.value);
    item.purchaseExpenseLedger = selectedLedger?.ledger ?? item.purchaseExpenseLedger;
    item.purchaseExpenseLedgerGUID = selectedLedger?.guid ?? item.purchaseExpenseLedgerGUID;
    item.stockItemLedger = null;
    item.stockItemLedgerGUID = null;
    item.stockItemUnit = null;
    this._expenseService.expenseItemUpdate(expense.id, item).subscribe({
      next: ({ message }) => {
        this._messageHandlerService.handleSuccess(message);
        this.getExpenseInboxData();
      },
      error: (err) => {
        this._messageHandlerService.handleSuccess(err);
      }
    });
  }

  onStockLedgerChange(event: SelectChangeEvent, expense: IBulkExpense, item: Nullable<IExpenseDetails>) {
    const selectedLedger = this.stockItemLedgerData.find((x) => x.guid === event.value);
    item.purchaseExpenseLedger = null;
    item.purchaseExpenseLedgerGUID = null;
    item.stockItemLedger = selectedLedger?.stockItem ?? item.stockItemLedger;
    item.stockItemLedgerGUID = selectedLedger?.guid ?? item.stockItemLedgerGUID;
    item.stockItemUnit = selectedLedger?.stockUnit ?? item.stockItemUnit;
    this._expenseService.expenseItemUpdate(expense.id, item).subscribe({
      next: ({ message }) => {
        this._messageHandlerService.handleSuccess(message);
        this.getExpenseInboxData();
      },
      error: (err) => {
        this._messageHandlerService.handleSuccess(err);
      }
    });
  }

  onWithItemPurchaseLedgerChange(event: SelectChangeEvent, expense: IBulkExpense) {
    const selectedLedger = this.purchaseLedgerData.find((x) => x.guid === event.value);
    expense.purchaseExpenseLedger = selectedLedger?.ledger ?? expense.purchaseExpenseLedger;
    expense.purchaseExpenseLedgerGUID = selectedLedger?.guid ?? expense.purchaseExpenseLedgerGUID;

    this._expenseService.partialExpenseUpdate(expense).subscribe({
      next: ({ message }) => {
        this._messageHandlerService.handleSuccess(message);
        this.getExpenseInboxData();
      },
      error: (err) => {
        this._messageHandlerService.handleSuccess(err);
      }
    });
  }
  onCloseDialog() {
    this.showAddLedgerDialog = false;
  }
  onCloseStockDialog() {
    this.showAddStockLedgerDialog = false;
  }
  openFilterDialog() {
    this.bulkFilter = true;
    this.filterDialog = true;
  }

  applyFilter(filterValues: FormGroup<IBulkFilterForm>) {
    const formData = filterValues.value;

    let result = Object.keys(formData)
      .filter((key) => {
        const value = formData[key as keyof typeof formData];
        return value !== null && value !== '';
      })
      .map((key) => `${key}=${encodeURIComponent(formData[key as keyof typeof formData] as any)}`)
      .join('&');

    this.appConfig.filterPage.filterSearch = result;
    this.isFilterApplied = result.length > 0;

    this.filterDialog = false;
    this.appConfig.filterPage.page = 1;
    this.appConfig.filterPage.limit = 10;
    this.dt?.reset();
    this.getExpenseInboxData();
  }

  updateMultiple() {
    if (this.isEditColumn) {
      this._messageHandlerService.handleError({
        error: { message: 'You have unsaved changes. Please save the edited transaction before proceeding.' }
      });
      return;
    }

    if (this.selectedRows.length === 0) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, select at least one record' } });
      return;
    }
    this.bulkUpdateDialog = true;
  }

  handleBulkUpdate() {
    this.bulkUpdateDialog = false;
    this.selectedRows = [];
    this.getExpenseInboxData();
  }

  showPopover(event: MouseEvent | KeyboardEvent, expense: IBulkExpense, popupType: 'info' | 'error') {
    if (this.popUpInfo?.popupType === popupType && this.popUpInfo?.selectedExpense?.bulkFileId === expense.bulkFileId) {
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

  hidePopover() {
    this.op.hide();
  }

  filterGlobal(event: string): void {
    this.appConfig.filterPage.filterSearch = event?.trim()?.toLowerCase() || '';
    this.getExpenseInboxData();
  }

  getDefaultValues(selectedRows: IBulkExpense[], status: EInvoiceStatus): DefaultInvoiceValue[] {
    const tDefaultInvoiceValue: DefaultInvoiceValue[] = [];

    const isVoucherType = this.voucherTypeData.length;
    const defaultVoucherData = isVoucherType ? this.voucherTypeData.find((x) => x.parent === x.purchaseVoucherType) : null;
    this.voucherNumberSerialData = defaultVoucherData ? defaultVoucherData.voucherNumberSeries : [];

    for (let row of selectedRows) {
      tDefaultInvoiceValue.push({
        id: row.id,
        processStatus: status,
        voucherType: defaultVoucherData?.purchaseVoucherType ?? undefined,
        voucherTypeGUID: defaultVoucherData?.guid ?? undefined,
        voucherNumberSerial: this.voucherNumberSerialData?.[0]?.name ?? undefined,
        gstRegistration: this.gstRegistrationData.length === 1 ? this.gstRegistrationData[0].name : undefined,
        gstRegistrationGUID: this.gstRegistrationData.length === 1 ? this.gstRegistrationData[0].guid : undefined,
        gstRegistrationPOS: row.gstRegistrationPOS || undefined,
        gstRegistrationState: this.gstRegistrationData.length === 1 ? this.gstRegistrationData[0].state : undefined,
        companyGstRegistrationType: this.gstRegistrationData.length === 1 ? this.gstRegistrationData[0].registrationType : undefined,
        partyLedger: row.partyLedger,
        partyLedgerGUID: row.partyLedgerGUID,
        partyMailingAddress: row.partyMailingAddress,
        partyAddressLine1: row.partyAddressLine1,
        partyAddressLine2: row.partyAddressLine2,
        partyAddressLine3: row.partyAddressLine3,
        partyAddressLine4: row.partyAddressLine4,
        partyAddressLine5: row.partyAddressLine5,
        state: row.state,
        partyPinCode: row.partyPinCode,
        partyCountry: row.partyCountry,
        partyGstRegistrationType: row.partyGstRegistrationType,
        partyGSTIN: row.partyGSTIN,

        defaultItemValue: row.expenseDetails.map((e) => ({
          id: e.id,
          purchaseExpenseLedger: e.purchaseExpenseLedger,
          purchaseExpenseLedgerGUID: e.purchaseExpenseLedgerGUID,
          stockItemLedger: e.stockItemLedger,
          stockItemLedgerGUID: e.stockItemLedgerGUID,
          stockItemUnit: e.stockItemUnit
        }))
      });
    }

    return tDefaultInvoiceValue;
  }

  private getCompanyGstLedgerMapping() {
    this._companyGstLedgerMappingService.getCompanyGstLedgerMap(ECompanyGstLedgerMappingModuleType.EXPENSE).subscribe({
      next: (res) => {
        this.companyGstLedgerMapping = res.data || [];
      }
    });
  }

  private mapCompanyGstLedger(value: IExpenseDetails): IExpenseDetails {
    if (this.companyGstLedgerMapping?.length) {
      const gstRate = value.IGSTRate ? value.IGSTRate : (value.CGSTRate ?? 0) + (value.SGSTRate ?? 0);
      const gstLedgerMapper = this.companyGstLedgerMapping.find((e) => e.gstRate === gstRate);
      if (gstLedgerMapper) {
        if (value.IGSTAmount && !value.IGSTLedgerGUID && gstLedgerMapper.IGSTLedgerGUID) {
          value.IGSTLedgerGUID = gstLedgerMapper.IGSTLedgerGUID;
          value.IGSTLedger = gstLedgerMapper.IGSTLedger;
        }
        if (value.CGSTAmount && !value.CGSTLedgerGUID && gstLedgerMapper.CGSTLedgerGUID) {
          value.CGSTLedgerGUID = gstLedgerMapper.CGSTLedgerGUID;
          value.CGSTLedger = gstLedgerMapper.CGSTLedger;
        }
        if (value.SGSTAmount && !value.SGSTLedgerGUID && gstLedgerMapper.SGSTLedgerGUID) {
          value.SGSTLedgerGUID = gstLedgerMapper.SGSTLedgerGUID;
          value.SGSTLedger = gstLedgerMapper.SGSTLedger;
        }
      }
    }
    return value;
  }

  stockItemData(i: number) {
    const item = this._formService.bulkUploadForm.controls.expenseDetails.at(i);
    const { purchaseExpenseName, hsnSacCode, CGSTRate, SGSTRate, IGSTRate, isItcInEligible, isRcmApplicable, taxabilityType } = item.value;

    this.itemData = {
      ...this.itemData,
      stockName: purchaseExpenseName ?? '',
      hsnCode: hsnSacCode ?? '',
      gstRate: CGSTRate && SGSTRate ? CGSTRate + SGSTRate : (IGSTRate ?? 0),
      itcIneligible: isItcInEligible ?? false,
      rcmApplicable: isRcmApplicable ?? false,
      taxabilityType: taxabilityType ?? ''
    };
  }

  ledgerMasterData() {
    this.LedgerData = {
      gstIn: this._formService.getControl('partyGSTINFromOCR')?.value,
      ledgerName: this._formService.getControl('partyName')?.value
    };
  }
}

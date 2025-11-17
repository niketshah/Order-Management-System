import moment from 'moment';
import { CommonModule, SlicePipe } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormControl, FormsModule } from '@angular/forms';
import { Store } from '@ngrx/store';
import { DialogModule } from 'primeng/dialog';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { Select, SelectChangeEvent, SelectModule } from 'primeng/select';
import { Table, TableModule, TablePageEvent } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { TooltipModule } from 'primeng/tooltip';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import {
  BANK_TRANSACTION_TYPE,
  EBankListType,
  EBankSetOffType,
  IBankSetOffConfig,
  IBankSetOffConfigForm,
  IBankStatementData,
  IBankTransaction,
  IBankTransactionForm,
  IBulkUpdate,
  IBulkUpdateForm,
  IDeleteBankTransaction,
  IListBankMain,
  IPushToReview,
  ISetOffDataForSplitEntry
} from '../../../../shared/models/bank.model';
import { IPermissionStore } from '../../../../shared/models/permission.model';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { BankService } from '../../../services/bank.service';
import { PermissionService } from '../../../services/permission.service';
import { ConfigureDialogComponent } from '../../../../shared/components/configure-dialog/configure-dialog.component';
import { EConfigTableName, IConfigureListModel } from '../../../../shared/models/configure.model';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { BankInboxFormService } from '../../../services/bank-inbox-form.service';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';
import { LedgerSelectComponent } from '../../../../shared/components/ledger-select/ledger-select.component';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { SetOffComponent } from './set-off/set-off.component';
import { ConfigureService } from '../../../services/configure.service';
import { selectLookupMasterData } from '../../../../state/lookup-master-data/lookup-master-data.selector';
import { ELookupMasterDataType, ILookupMasterDataModel } from '../../../../shared/models/lookupMasterData.model';
import { LookupMasterDataService } from '../../../../shared/services/lookup-master-data.service';
import { LedgerMapperService } from '../../../services/ledger-mapper.service';
import { ELedgerType, ILedger, IMultiSelectLedger } from '../../../../shared/models/ledger.model';
import { ICostCenterDataModel, IGstRegistrationModel, ILedgerDataModel, IVoucherNumberSerialModel, IVoucherTypeModel } from '../../../../shared/models/tallyMasterData.model';
import { interval, Subject, takeUntil } from 'rxjs';
import { selectMasterData } from '../../../../state/master-data/master-data.selector';
import { MasterDataService } from '../../../../shared/services/master-data.service';
import { EMasterDataType } from '../../../../shared/models/masterData.model';
import { SplitEntryComponent } from './split-entry/split-entry.component';
import { SocketService } from '../../../../shared/services/socket.service';
import { TallyCompanyService } from '../../../../shared/services/tally-company.service';
import { EBankStatus, ECommentType, IMasterDataModel, IPageSort, Nullable } from '../../../../shared/models/common.model';
import { SocketConstants } from '../../../../shared/constant/socket.constant';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { ExportDataService } from '../../../../shared/services/export-data.service';
import { AddLedgerComponent } from '../../common/add-ledger/add-ledger.component';
import { ChatDialogComponent } from '../../common/chat-dialog/chat-dialog.component';
import { ChatConfig } from '../../../../shared/services/shared.service';
import { TableInputComponent } from '../../../../shared/components/table-input/table-input.component';
import { environment } from '../../../../../environments/environment';
import { Popover, PopoverModule } from 'primeng/popover';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { StatusComponent } from '../../../../shared/components/status/status.component';
import { LedgerGroupName } from '../../../../shared/constant/ledger.constants';
import { EncryptionService } from '../../../../shared/services/encryption.service';
import { SessionStorageService } from '../../../../shared/services/session-storage.service';
import { SessionStorageKey } from '../../../../shared/constant/sessionStorageKey.constant';
import { ConfirmationService } from 'primeng/api';
import { TallyProcessorComponent } from '../../common/tally-processor/tally-processor.component';
import { ITalleProcessorDataModel } from '../../../../shared/models/tally-processor.model';
import { generateUUID, removeWhiteSpaceAndLower } from '../../../../shared/utilities/general';
import { AddRuleComponent } from '../manage-rule/add-rule/add-rule.component';
import { TallyProgressBarComponent } from '../../common/tally-progress-bar/tally-progress-bar.component';
import { FormatDecimalPipe } from '../../../../shared/pipes/format-decimal.pipe';
import { LedgerMasterSelectComponent } from '../../../../shared/components/ledger-master-select/ledger-master-select.component';
import { SyncLedgersComponent } from '../../../../shared/components/sync-ledgers/sync-ledgers.component';
import { RadioButtonModule } from 'primeng/radiobutton';
import { CompanyService } from '../../../services/company.service';
@Component({
  selector: 'app-bank-inbox',
  imports: [
    CommonModule,
    TableModule,
    SelectModule,
    InputTextModule,
    DialogModule,
    ToolbarModule,
    ReactiveFormsModule,
    FloatLabelModule,
    InputIconModule,
    TooltipModule,
    ConfigureDialogComponent,
    InputComponent,
    InputSelectComponent,
    LedgerSelectComponent,
    SetOffComponent,
    SplitEntryComponent,
    SlicePipe,
    AddLedgerComponent,
    ChatDialogComponent,
    TableInputComponent,
    PopoverModule,
    ButtonComponent,
    StatusComponent,
    TallyProcessorComponent,
    AddRuleComponent,
    TallyProgressBarComponent,
    FormsModule,
    FormatDecimalPipe,
    LedgerMasterSelectComponent,
    SyncLedgersComponent,
    RadioButtonModule
  ],
  templateUrl: './bank-inbox.component.html',
  styleUrl: './bank-inbox.component.scss'
})
export class BankInboxComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();

  _store = inject(Store);
  _fb = inject(FormBuilder);
  _router = inject(Router);
  _bankService = inject(BankService);
  _socketService = inject(SocketService);
  _activatedRoute = inject(ActivatedRoute);
  _companyService = inject(CompanyService);
  _ledgerMapper = inject(LedgerMapperService);
  _configureService = inject(ConfigureService);
  _masterDataService = inject(MasterDataService);
  _permissionService = inject(PermissionService);
  _exportDataService = inject(ExportDataService);
  _confirmationService = inject(ConfirmationService);
  _localStorageService = inject(LocalStorageService);
  _tallyCompanyService = inject(TallyCompanyService);
  _bankInboxFormService = inject(BankInboxFormService);
  _messageHandlerService = inject(MessageHandlerService);
  _sessionStorageService = inject(SessionStorageService);
  _lookupMasterDataService = inject(LookupMasterDataService);

  @ViewChild('op') op!: Popover;
  @ViewChild('dt') dt!: Table;
  @ViewChild('bankSelect') bankSelect!: Select;

  bulkUpdateForm: FormGroup<IBulkUpdateForm> = this._fb.group<IBulkUpdateForm>({
    transactionType: this._fb.control(null),
    partyLedger: this._fb.control(null),
    partyLedgerGUID: this._fb.control(null),
    isRemovePartyLedger: this._fb.control(null),
    costCenter: this._fb.control(null),
    costCenterGUID: this._fb.control(null),
    gstRegistration: this._fb.control(null),
    gstRegistrationGUID: this._fb.control(null),
    voucherType: this._fb.control(null),
    voucherTypeGUID: this._fb.control(null),
    voucherSeries: this._fb.control(null),
    gstRegistrationNumber: this._fb.control(null),
    gstRegistrationState: this._fb.control(null),
    companyGstRegistrationType: this._fb.control(null)
  });

  appConfig = new AppConfig(this._fb);

  first: number = 0;
  dropDownForm!: FormGroup;
  tableFilterForm!: FormGroup;
  searchDescription!: string;
  searchParty!: string;

  chatConfig: ChatConfig = {
    display: false,
    entityName: '',
    id: '',
    type: ''
  };

  partyLedgerData: ILedger[] = [];
  bankListData: IListBankMain[] = [];
  typeData: ILookupMasterDataModel[] = [];
  voucherTypeData: IVoucherTypeModel[] = [];
  costCenterData: ICostCenterDataModel[] = [];
  processData: ITalleProcessorDataModel[] = [];
  allVoucherTypeData: IVoucherTypeModel[] = [];
  bankStatementData: IBankStatementData[] = [];
  contrPartyLedgerData: ILedgerDataModel[] = [];
  paymentModeData: ILookupMasterDataModel[] = [];
  listBankTransactionData: IBankTransaction[] = [];
  gstRegistrationData: IGstRegistrationModel[] = [];
  voucherSeriesData: IVoucherNumberSerialModel[] = [];
  selectedRows: FormGroup<IBankTransactionForm>[] = [];
  multiSelectPartyLedgerData: IMultiSelectLedger[] = [];

  setOfOrSplitOptions: IMasterDataModel[] = [
    { actualValue: 'set_off', displayName: 'Set Off' },
    { actualValue: 'split', displayName: 'Split' }
  ] as IMasterDataModel[];

  splitEntryData!: IBankTransaction;
  setOffData!: ISetOffDataForSplitEntry;
  processStatus = Object.values(EBankStatus);
  clonedBankListData: { [key: number]: IBankTransaction } = {};

  bankId!: number | null;
  setOffHeader!: string;
  splitEntryHeader!: string;
  bankPermission!: string;
  selectedBankStatement: IBankStatementData | null = null;

  isRestoring: boolean = false;
  filterDialog: boolean = false;
  setOffDialog: boolean = false;
  enableFilter: boolean = false;
  isProcessing: boolean = false;
  isEditColumn: boolean = false;
  addRuleDialog: boolean = false;
  tallyConnected: boolean = false;
  configureDialog: boolean = false;
  isSocketLoading: boolean = false;
  splitEntryDialog: boolean = false;
  bulkUpdateDialog: boolean = false;
  showProcessDialog: boolean = false;
  showAddLedgerDialog: boolean = false;
  bankSetoffConfigDialog: boolean = false;

  buttonType = EButtonType;
  listType!: EBankListType;
  EBankListType = EBankListType;

  approveStatus: EBankStatus = EBankStatus.APPROVED;
  backToInboxStatus: EBankStatus = EBankStatus.COMPLETED;
  pushToReviewStatus: EBankStatus = EBankStatus.UNDER_REVIEW;
  errorFromTallyStatus: EBankStatus = EBankStatus.ERROR_FROM_TALLY;

  bankInbox: EBankListType = EBankListType.INBOX;
  bankReview: EBankListType = EBankListType.REVIEW;
  bankArchive: EBankListType = EBankListType.ARCHIVE;
  tableName: EConfigTableName = EConfigTableName.BANK_INBOX;

  typeContra: BANK_TRANSACTION_TYPE = BANK_TRANSACTION_TYPE.CONTRA;
  typePayment: BANK_TRANSACTION_TYPE = BANK_TRANSACTION_TYPE.PAYMENT;
  typeReceipt: BANK_TRANSACTION_TYPE = BANK_TRANSACTION_TYPE.RECEIPT;

  popUpInfo: { selectedBank: IBankTransaction | null; popupType: 'info' | 'error' | null } = {
    selectedBank: null,
    popupType: null
  };
  editRowId!: number | null;
  rerenderTable: boolean = true;

  configureList = [
    { name: 'Chq. No.', value: 'chequeNumber' },
    { name: 'Payment Mode', value: 'paymentMode' },
    { name: 'GST Registration', value: 'gstRegistration' },
    { name: 'Voucher Series', value: 'voucherSeries' },
    { name: 'Voucher Type', value: 'voucherType' },
    { name: 'Cost Center', value: 'costCenter' },
    { name: 'Set Off Entries', value: 'setoff' },
    { name: 'Chat', value: 'chat' },
    { name: 'Info', value: 'info' }
  ];

  bankSetOffConfigForm: FormGroup<IBankSetOffConfigForm> = this._fb.group<IBankSetOffConfigForm>({
    companyId: this._fb.control(null),
    setOffType: this._fb.control(null)
  });

  setOffConfigData: IMasterDataModel[] = [
    { actualValue: EBankSetOffType.ON_ACCOUNT, displayName: 'On Account' },
    { actualValue: EBankSetOffType.NEW_REFERENCE, displayName: 'New References' }
  ] as IMasterDataModel[];

  constructor() {
    this.appConfig.filterPage.limit = 500;
    this._activatedRoute.params.subscribe((params) => {
      if (this.isRestoring) {
        this.isRestoring = false;
        return;
      }
      if (this.isEditColumn) {
        this._messageHandlerService.handleError({
          error: { message: 'You have unsaved changes. Please save or cancel before switching.' }
        });
        this.isRestoring = true;
        this._router.navigate(['/bank', this.listType]);
        return;
      }

      if (params['type']) {
        this.listType = params['type'] as EBankListType;
        this.bankPermission = this.listType === EBankListType.INBOX ? 'Bank Inbox' : this.listType === EBankListType.ARCHIVE ? 'Bank Archive' : 'Bank Review';
        if (this.bankPermission) {
          this.onBankPageChange();
        }
      }
    });
  }

  ngOnInit() {
    this.fetchMasterData();
    this.fetchPartyLedger();
    this.initDropDownForm();
    this.initTableFilterForm();
    this.handleSocketResponse();
    this.checkTallyConnection();
    this.fetchLookupMasterData();
  }

  initDropDownForm() {
    this.dropDownForm = this._fb.group({
      selectedBankName: [null],
      selectedBankStatementName: [null]
    });
  }

  checkTallyConnection() {
    interval(environment.DEFAULT_TIMEOUT)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.checkFormTallyConnection();
      });
  }

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  fetchLookupMasterData() {
    this._store.select(selectLookupMasterData).subscribe((masterData) => {
      this.typeData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.BANK_TRANSACTION_TYPE);
      this.paymentModeData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.PAYMENT_MODE);
    });
  }

  fetchPartyLedger() {
    this._ledgerMapper.getBankPartyLedgersForTransaction$().subscribe((res) => {
      this.partyLedgerData = res[ELedgerType.PARTY_LEDGER];
      this.multiSelectPartyLedgerData = this.partyLedgerData ? [...this.partyLedgerData] : [];
      this.contrPartyLedgerData = res[ELedgerType.CONTRA_PARTY_LEDGER];
    });
  }

  fetchMasterData() {
    this._ledgerMapper.getAllVoucherTypes$().subscribe((res) => {
      this.allVoucherTypeData = res.filter((x) => x.parent === 'Payment' || x.parent === 'Receipt' || x.parent === 'Contra');
    });
    this._store
      .select(selectMasterData)
      .pipe(takeUntil(this.destroy$))
      .subscribe((masterData) => {
        this.costCenterData = this._masterDataService.getMasterData(masterData, EMasterDataType.COST_CENTERS);
        this.gstRegistrationData =
          (this._masterDataService.getMasterData(masterData, EMasterDataType.COMPANY_GST_DETAILS) as IGstRegistrationModel[])?.filter((x) => x.gstNumber) || [];
      });
  }

  onChangeType(event: SelectChangeEvent, form?: FormGroup<IBankTransactionForm>) {
    const type = event.value === BANK_TRANSACTION_TYPE.PAYMENT ? 'Payment' : event.value === BANK_TRANSACTION_TYPE.RECEIPT ? 'Receipt' : 'Contra';
    this._ledgerMapper.getVoucherTypesByParent$(type).subscribe((res) => {
      this.voucherTypeData = res;
      this.voucherSeriesData = [];
      if (!form) return;
      if (this.voucherTypeData.length === 1) {
        form.controls.voucherTypeGUID.patchValue(this.voucherTypeData[0].guid);
        form.controls.voucherType.patchValue(this.voucherTypeData[0].purchaseVoucherType);
        this.onChangeVoucherType(this.voucherTypeData[0], form);
      } else {
        form.controls.voucherTypeGUID.patchValue(null);
        form.controls.voucherType.patchValue(null);
        form.controls.voucherSeries.patchValue(null);
      }
    });
  }

  onChangeVoucherType(event: IVoucherTypeModel | undefined, form?: FormGroup<IBankTransactionForm>) {
    this.voucherSeriesData = event?.voucherNumberSeries ?? [];
    if (!form) return;
    if (!event) {
      form.controls.voucherSeries.patchValue(null);
      this.onChangeVoucherSeries(null, form);
    } else {
      if (this.voucherSeriesData.length === 1) {
        const name = this.voucherSeriesData[0].name;
        form.controls.voucherSeries.patchValue(name);
        this.onChangeVoucherSeries(name, form);
      } else {
        form.controls.voucherSeries.patchValue(null);
        this.onChangeVoucherSeries(null, form);
      }
    }
  }

  onChangeVoucherSeries(voucherSeriesName: string | null, form?: FormGroup<IBankTransactionForm>) {
    if (!form) return;
    if (!voucherSeriesName) {
      form.controls.voucherNumberingMethod.patchValue(null);
    } else {
      const found = this.voucherSeriesData.find((v) => v.name === voucherSeriesName);
      form.controls.voucherNumberingMethod.patchValue(found?.numberingMethod ?? null);
    }
  }

  fetchConfigureSetting() {
    switch (this.listType) {
      case EBankListType.INBOX:
        this.tableName = EConfigTableName.BANK_INBOX;
        break;
      case EBankListType.REVIEW:
        this.tableName = EConfigTableName.BANK_REVIEW;
        break;
      case EBankListType.ARCHIVE:
        this.tableName = EConfigTableName.BANK_ARCHIVE;
        break;
      default:
        break;
    }

    const userId = this._localStorageService.getUserId();
    let params = `?tableName=${this.tableName}&userId=${userId}`;
    this._configureService.getTableConfig(params).subscribe({
      next: (res) => {
        if (res.data) {
          this.applySelections(res.data);
        }
      }
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionAddOrUpload = this._permissionService.hasPermission(permissions.permissions, this.bankPermission, 'Add');
    this.appConfig.permissionEdit = this._permissionService.hasPermission(permissions.permissions, this.bankPermission, 'Edit');
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permissions.permissions, this.bankPermission, 'Enable');
    this.appConfig.permissionDelete = this._permissionService.hasPermission(permissions.permissions, this.bankPermission, 'Delete');
    this.appConfig.permissionPushToReview = this._permissionService.hasPermission(permissions.permissions, this.bankPermission, 'Push to Review');
    this.appConfig.permissionPushBackToInbox = this._permissionService.hasPermission(permissions.permissions, this.bankPermission, 'Push Back to Inbox');
    this.appConfig.permissionApprove = this._permissionService.hasPermission(permissions.permissions, this.bankPermission, 'Approve');
  }

  getBankList() {
    const params = EBankListType.ARCHIVE === this.listType ? `?isArchive=${true}` : '';
    this._bankService.getBank(params).subscribe({
      next: (response) => {
        this.bankListData = response.data;
        const bankID = this._sessionStorageService.getItem(SessionStorageKey.BANK_ID);
        if (bankID) {
          const decryptBankId = EncryptionService.decryptData(bankID as string);
          this.dropDownForm.patchValue({ selectedBankName: Number(decryptBankId) });
          const mockEvent: SelectChangeEvent = {
            value: Number(decryptBankId),
            originalEvent: {} as Event
          };
          this.onBankChange(mockEvent);
        }
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  onBankChange(event: SelectChangeEvent) {
    this.listBankTransactionData = [];
    this.processData = [];
    this.clearBankForm(this.listBankTransactionData);
    if (!event?.value) {
      this.bankStatementData = [];
      return;
    }
    this.bankId = event.value;
    let body = {
      bankId: event.value ?? null,
      type: EBankStatus.COMPLETED,
      isArchive: this.listType === EBankListType.ARCHIVE ? true : false
    };
    const bankId = EncryptionService.encryptData(String(event?.value));
    this._sessionStorageService.setItem(SessionStorageKey.BANK_ID, bankId);
    this._bankService.getBankUploadHistory(body).subscribe({
      next: (response) => {
        this.bankStatementData = response.data;
        const bankStatementID = this._sessionStorageService.getItem(SessionStorageKey.BANK_STATEMENT_ID);
        if (bankStatementID) {
          const decryptBankStatementId = EncryptionService.decryptData(bankStatementID as string);
          this.dropDownForm.patchValue({ selectedBankStatementName: Number(decryptBankStatementId) });
          const mockEvent: SelectChangeEvent = {
            value: Number(decryptBankStatementId),
            originalEvent: {} as Event
          };
          this.onBankStatementChange(mockEvent);
        }
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  onBankStatementChange(event: SelectChangeEvent) {
    this.processData = [];
    if (!event) {
      this.listBankTransactionData = [];
      this.clearBankForm(this.listBankTransactionData);
      return;
    }

    this.selectedBankStatement = this.bankStatementData?.find((e) => e.id === event.value) || null;
    const bankStatementId = EncryptionService.encryptData(String(event?.value));
    this._sessionStorageService.setItem(SessionStorageKey.BANK_STATEMENT_ID, bankStatementId);

    this.getBankTransaction();
  }

  getBankTransaction() {
    if (this.bankId) {
      const bankTransactionId = this._sessionStorageService.getItem(SessionStorageKey.BANK_STATEMENT_ID);
      const decryptedId = EncryptionService.decryptData(bankTransactionId as string);
      const body = {
        page: this.appConfig.filterPage.page,
        limit: this.appConfig.filterPage.limit,
        bankId: this.selectedBankStatement?.id ?? Number(decryptedId),
        pageType: this.listType,
        companyId: this._localStorageService.getCompanyId(),
        ...this.appConfig.filterForm.value,
        fromDate: this.appConfig.filterForm.value.date?.[0] ? moment(this.appConfig.filterForm.value.date[0]).format('YYYY-MM-DD HH:mm:ss') : null,
        toDate: this.appConfig.filterForm.value.date?.[1] ? moment(this.appConfig.filterForm.value.date[1]).format('YYYY-MM-DD HH:mm:ss') : null
      };
      this._bankService.getBankTransaction(body).subscribe({
        next: (response) => {
          this.appConfig.filterPage.exportData = false;
          this.listBankTransactionData = response.data;
          this.filterRecords();
          this.appConfig.filterPage.totalRecords = response.totalCount;
          this.selectedRows = [];
        },
        error: (error) => {
          this.appConfig.filterPage.exportData = false;
          this._messageHandlerService.handleError(error);
        }
      });
    }
  }

  applyFilter() {
    this.appConfig.filterPage.page = 1;
    this.appConfig.filterPage.limit = 500;
    this.dt?.reset();
    this.getBankTransaction();
  }

  fieldContainsValue(value: string): boolean {
    return this.appConfig.filterPage.fields.some((field) => field.value === value);
  }

  configure() {
    this.appConfig.configureForm = this._fb.group({});
    this.configureDialog = true;
  }

  filter() {
    this.enableFilter = !this.enableFilter;
  }

  onFilterFormSubmit() {
    this.filterDialog = false;
    this.getBankTransaction();
  }

  onFilterClear() {
    this.appConfig.filterPage.fields = [];
  }

  applySelections(selectedData: IConfigureListModel[]) {
    this.appConfig.filterPage.fields = selectedData;
    this.getBankTransaction();
  }

  onPageChange(event: TablePageEvent) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getBankTransaction();
  }

  onSort(event: IPageSort) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';
    this.getBankTransaction();
  }

  onChangePartyLedger(tEntity: FormGroup<IBankTransactionForm>, isEdit: boolean) {
    const bankTransactionInfo = tEntity.getRawValue();
    if (bankTransactionInfo?.totalBankSplitEntry || 0 !== 0 || bankTransactionInfo?.totalBankSetOff || 0 !== 0) {
      this._confirmationService.confirm({
        message: `Are you sure you want to edit party ledger? The split or set off entry will be cleared!`,
        header: 'Confirmation',
        icon: 'pi pi-exclamation-triangle',
        closable: false,
        accept: () => {
          if (isEdit) {
            const bankTransactionId: number = bankTransactionInfo.id ?? 0;

            const body: IBankTransaction = {
              partyLedger: bankTransactionInfo.partyLedger,
              partyLedgerGUID: bankTransactionInfo.partyLedgerGUID
            };

            this._bankService.updateBankTransaction(bankTransactionId, body).subscribe({
              next: (response) => {
                this._messageHandlerService.handleSuccess(response.message);
                this.getBankTransaction();
              },
              error: (error) => {
                this._messageHandlerService.handleError(error);
              }
            });
          }
        },
        reject: () => {
          if (isEdit) {
            this.getBankTransaction();
          }
        }
      });
    } else {
      if (isEdit) {
        const bankTransactionId: number = bankTransactionInfo.id ?? 0;

        const body: IBankTransaction = {
          partyLedger: bankTransactionInfo.partyLedger,
          partyLedgerGUID: bankTransactionInfo.partyLedgerGUID
        };

        this._bankService.updateBankTransaction(bankTransactionId, body).subscribe({
          next: (response) => {
            this._messageHandlerService.handleSuccess(response.message);
            this.getBankTransaction();
          },
          error: (error) => {
            this._messageHandlerService.handleError(error);
          }
        });
      }
    }
  }

  onGstRegistrationChange(tEntity: IGstRegistrationModel, form: FormGroup<IBankTransactionForm>) {
    form.get('gstRegistrationNumber')?.setValue(tEntity?.gstNumber || null);
    form.get('gstRegistrationState')?.setValue(tEntity?.state || null);
    form.get('companyGstRegistrationType')?.setValue(tEntity?.registrationType || null);
  }

  // On Row Edit Click
  onRowEditInit(tEntity: FormGroup<IBankTransactionForm>) {
    if (this.isEditColumn) {
      this._messageHandlerService.handleError({
        error: { message: 'You have unsaved changes. Please save the edited transaction before proceeding.' }
      });
      return;
    }

    this.isEditColumn = true;
    const bankTransactionInfo = tEntity.getRawValue();

    const event: any = {
      value: bankTransactionInfo.type
    };
    this.onChangeType(event);
    if (bankTransactionInfo.voucherTypeGUID) {
      const voucherType = this.voucherTypeData.find((e) => e.guid === bankTransactionInfo.voucherTypeGUID);
      if (voucherType) {
        this.onChangeVoucherType(voucherType);
      }
    }
    if (bankTransactionInfo?.id) {
      this.clonedBankListData[bankTransactionInfo.id] = { ...bankTransactionInfo };
    }
  }

  // on Row Edit Save
  onRowEditSave(tEntity: FormGroup<IBankTransactionForm>) {
    this.isEditColumn = false;

    const bankTransactionInfo = tEntity.getRawValue();
    const bankTransactionId = bankTransactionInfo.id;
    if (bankTransactionId) {
      const body: IBankTransaction = {
        date: bankTransactionInfo.date ? moment(bankTransactionInfo.date).format('YYYY-MM-DD HH:mm:ss') : null,
        description: bankTransactionInfo.description,
        paymentMode: bankTransactionInfo.paymentMode,
        chequeNumber: bankTransactionInfo.chequeNumber,
        type: bankTransactionInfo.type,
        amount: bankTransactionInfo.amount,
        partyLedger: bankTransactionInfo.partyLedger,
        partyLedgerGUID: bankTransactionInfo.partyLedgerGUID,
        gstRegistration: bankTransactionInfo.gstRegistration,
        companyGstRegistrationType: bankTransactionInfo.companyGstRegistrationType,
        gstRegistrationGUID: bankTransactionInfo.gstRegistrationGUID,
        gstRegistrationNumber: bankTransactionInfo.gstRegistrationNumber,
        gstRegistrationState: bankTransactionInfo.gstRegistrationState,
        voucherType: bankTransactionInfo.voucherType,
        voucherTypeGUID: bankTransactionInfo.voucherTypeGUID,
        voucherSeries: bankTransactionInfo.voucherSeries,
        costCenter: bankTransactionInfo.costCenter,
        costCenterGUID: bankTransactionInfo.costCenterGUID,
        processStatus: bankTransactionInfo.processStatus
      };
      delete this.clonedBankListData[bankTransactionId];
      this._bankService.updateBankTransaction(bankTransactionId, body).subscribe({
        next: (response) => {
          this._messageHandlerService.handleSuccess(response.message);
          this.getBankTransaction();
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    }
  }

  // on Row Edit Cancel
  onRowEditCancel(tEntity: FormGroup<IBankTransactionForm>) {
    this.isEditColumn = false;

    const bankTransactionInfo = tEntity.getRawValue();
    if (bankTransactionInfo?.id) {
      tEntity.patchValue(this.clonedBankListData[bankTransactionInfo?.id]);
      delete this.clonedBankListData[bankTransactionInfo?.id];
    }
  }

  clearBankForm(data: IBankTransaction[]) {
    this._bankInboxFormService.patchFormValue(data, this.gstRegistrationData, this.allVoucherTypeData, this.partyLedgerData, this.contrPartyLedgerData);
    this.reRenderTableRow();
  }

  multipleDelete() {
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

    let body: IDeleteBankTransaction = {
      id: this.selectedRows.map((element) => element?.value?.id ?? 0),
      companyId: Number(this._localStorageService.getCompanyId())
    };

    this._bankService.deleteBankTransaction(body).subscribe({
      next: (response: any) => {
        this.calculateAndGetInboxData(this.selectedRows.length);
        this._messageHandlerService.handleSuccess(response.message);
        this.selectedRows = [];
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  onSetOff(bankTransaction: IBankTransaction) {
    if (this.isEditColumn) {
      this._messageHandlerService.handleError({
        error: { message: 'You have unsaved changes. Please save the edited transaction before proceeding.' }
      });
      return;
    }

    if (bankTransaction.type === BANK_TRANSACTION_TYPE.CONTRA) {
      this._messageHandlerService.handleError({ error: { message: "Contra transaction Can't be Set Off" } });
      return;
    }

    if (!bankTransaction.partyLedger || !bankTransaction.partyLedgerGUID) {
      this._messageHandlerService.handleError({ error: { message: 'Please select party ledger first.' } });
      return;
    }

    if (!bankTransaction.amount) {
      this._messageHandlerService.handleError({ error: { message: 'Please add amount first.' } });
    }

    if (!this.isPartyLedgerGroupIsSundry(bankTransaction.partyLedgerGUID)) {
      this._messageHandlerService.handleError({ error: { message: 'Please Select Ledger from Sundry Debtors or Sundry Creditors Group.' } });
      return;
    }

    const entryDetail = bankTransaction?.description?.slice(0, 49);
    this.setOffDialog = true;
    this.setOffHeader = `Set Off Entry ( ${entryDetail} : ${bankTransaction.amount} )`;
    this.setOffData = {
      id: bankTransaction?.id as number,
      partyLedger: bankTransaction.partyLedger,
      bankSetOff: [],
      amount: bankTransaction.amount as number,
      processStatus: bankTransaction?.processStatus as string,
      transactionDate: bankTransaction?.date ?? ''
    };
  }

  onCloseSetOffDialog() {
    this.setOffDialog = false;
    this.getBankTransaction();
  }

  // Split Entry
  onSplitEntry(bankTransaction: IBankTransaction) {
    if (this.isEditColumn) {
      this._messageHandlerService.handleError({
        error: { message: 'You have unsaved changes. Please save the edited transaction before proceeding.' }
      });
      return;
    }

    if (bankTransaction.partyLedger) {
      this._messageHandlerService.handleError({ error: { message: 'Please remove party ledger first.' } });
      return;
    }

    const entryDetail = bankTransaction.description?.slice(0, 49);
    this.splitEntryDialog = true;
    this.splitEntryHeader = `Split Entry ( ${entryDetail} : ${bankTransaction.amount} )`;
    this.splitEntryData = bankTransaction;
  }

  onCloseSplitEntryDialog() {
    this.splitEntryDialog = false;
    this.getBankTransaction();
  }

  initTableFilterForm() {
    this.appConfig.filterForm = this._fb.group({
      fromDate: [null],
      toDate: [null],
      fromAmount: [null],
      toAmount: [null],
      date: [null],
      description: [null],
      type: [null],
      partyLedgerGUID: [null],
      chequeNumber: [null],
      paymentMode: [null],
      gstRegistrationGUID: [null],
      voucherTypeGUID: [null],
      voucherSeries: [null],
      costCenterGUID: [null],
      processStatus: [null],
      setOfOrSplit: [null],
      isDuplicateOnly: [false],
      isEmptyRecords: [false],
      isSelectedRecords: [false],
      searchDescription: [null],
      searchParty: [null]
    });
  }

  getFilterFormControls(controlName: string): FormControl {
    return this.appConfig.filterForm.get(controlName) as FormControl;
  }

  // Push to Review -- Back To Inbox -- Approve
  changeStatus(status: string) {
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

    if (status == this.pushToReviewStatus) {
      for (const row of this.selectedRows) {
        if (row?.value?.partyLedger === null) {
          if ((row.value?.totalBankSplitEntry ?? 0) === 0) {
            return this._messageHandlerService.handleError({ error: { message: 'Kindly, select Party Ledger' } });
          }
        }
        if (row?.value?.voucherTypeGUID === null) {
          return this._messageHandlerService.handleError({ error: { message: 'Kindly, select Voucher Type' } });
        }
        if (row?.value?.voucherSeries === null && this.gstRegistrationData.length > 1) {
          return this._messageHandlerService.handleError({ error: { message: 'Kindly, select Voucher Series' } });
        }
      }
    }

    const formValues = this.selectedRows.map((item) => item.getRawValue());
    const records = formValues.map(({ id, voucherType, voucherTypeGUID, voucherSeries }) => ({
      id,
      voucherSeries,
      voucherTypeGUID,
      voucherType
    }));

    const body: IPushToReview = {
      records: records,
      status: status,
      companyId: Number(this._localStorageService.getCompanyId())
    };

    this._bankService.updateStatus(body).subscribe({
      next: () => {
        this.calculateAndGetInboxData(this.selectedRows.length);
        this.selectedRows = [];
        this._messageHandlerService.handleSuccess(`Bank Transaction ${status} `);
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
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
    const ids = this.selectedRows.map((item) => item?.value?.id ?? 0);
    this.bulkUpdateDialog = true;
  }

  getBulkUpdateControls(controlName: keyof IBulkUpdateForm): FormControl {
    return this.bulkUpdateForm.get(controlName) as FormControl;
  }

  clearControl() {
    this.bulkUpdateForm.controls.partyLedger.patchValue(null);
    this.bulkUpdateForm.controls.partyLedgerGUID.patchValue(null);
    this.bulkUpdateForm.controls.voucherType.patchValue(null);
    this.bulkUpdateForm.controls.voucherTypeGUID.patchValue(null);
  }

  onBulkFormSubmit() {
    if (!this.bulkUpdateForm.invalid) {
      const value = this.bulkUpdateForm.getRawValue();
      const body: Nullable<IBulkUpdate> = {
        id: this.selectedRows.map((item) => item?.value?.id ?? 0),
        companyId: Number(this._localStorageService.getCompanyId()),
        transactionType: value.transactionType ?? null,
        partyLedger: value.partyLedger && !value.isRemovePartyLedger ? value.partyLedger : null,
        partyLedgerGUID: value.partyLedgerGUID && !value.isRemovePartyLedger ? value?.partyLedgerGUID : null,
        costCenter: value.costCenter ?? null,
        costCenterGUID: value.costCenterGUID ?? null,
        gstRegistration: value.gstRegistration ?? null,
        gstRegistrationGUID: value.gstRegistrationGUID ?? null,
        voucherType: value.voucherType ?? null,
        voucherTypeGUID: value.voucherTypeGUID ?? null,
        gstRegistrationNumber: value.gstRegistrationNumber ?? null,
        gstRegistrationState: value.gstRegistrationState ?? null,
        companyGstRegistrationType: value.companyGstRegistrationType ?? null,
        voucherSeries: value.voucherSeries ?? null
      };

      this._bankService.updateBulk(body).subscribe({
        next: () => {
          this.selectedRows = [];
          this.bulkUpdateForm.reset();
          this.getBankTransaction();
          this._messageHandlerService.handleSuccess(`Bank Transaction Updated `);
          this.bulkUpdateDialog = false;
        },
        error: (error) => this._messageHandlerService.handleError(error)
      });
    } else {
      this.bulkUpdateForm.markAllAsTouched();
    }
  }

  // push to tally
  pushToTallyIndividual(tEntity: FormGroup<IBankTransactionForm>) {
    if (this.isEditColumn) {
      this._messageHandlerService.handleError({
        error: { message: 'You have unsaved changes. Please save the edited transaction before proceeding.' }
      });
      return;
    }

    const formValue = tEntity.getRawValue();
    const date = formValue?.date ? moment(formValue.date).format('YYYY-MM-DD HH:mm:ss') : null;
    const bankTransactionInfo = { ...formValue, date };
    const mappedTallyCompanyGuid = this._tallyCompanyService.validateAndGetTallyCompany();

    if (!bankTransactionInfo?.partyLedger || bankTransactionInfo?.partyLedger === null) {
      if (((bankTransactionInfo?.totalBankSplitEntry as number) || 0) === 0) {
        return this._messageHandlerService.handleError({ error: { message: 'Kindly, select Party Ledger' } });
      }
    }
    if (!bankTransactionInfo?.type) {
      return this._messageHandlerService.handleError({ error: { message: 'Kindly, select Transaction Type' } });
    }
    if (!bankTransactionInfo?.voucherSeries && this.gstRegistrationData.length > 1) {
      return this._messageHandlerService.handleError({ error: { message: 'Kindly, select Voucher Series' } });
    }
    if (!bankTransactionInfo?.voucherType || !bankTransactionInfo?.voucherTypeGUID) {
      return this._messageHandlerService.handleError({ error: { message: 'Kindly, select Voucher Type' } });
    }

    if (!bankTransactionInfo?.amount) {
      return this._messageHandlerService.handleError({ error: { message: 'Kindly, enter Amount' } });
    }

    if (!bankTransactionInfo?.date) {
      return this._messageHandlerService.handleError({ error: { message: 'Kindly, select Date' } });
    }

    if (mappedTallyCompanyGuid && bankTransactionInfo?.id) {
      this.isSocketLoading = true;
      const companyId = this._localStorageService.getCompanyId();
      let xmlType: string;
      switch (bankTransactionInfo?.type) {
        case BANK_TRANSACTION_TYPE.PAYMENT:
          xmlType = SocketConstants.XML_FILE_TYPE.BANK_PAYMENT;
          break;
        case BANK_TRANSACTION_TYPE.RECEIPT:
          xmlType = SocketConstants.XML_FILE_TYPE.BANK_RECEIPT;
          break;

        case BANK_TRANSACTION_TYPE.CONTRA:
          xmlType = SocketConstants.XML_FILE_TYPE.BANK_CONTRA;
          break;
        default:
          break;
      }

      this._bankService.updateBankTransaction(bankTransactionInfo.id, bankTransactionInfo).subscribe({
        next: (response) => {
          if (response.statusCode !== 200) {
            this._messageHandlerService.handleError({ error: { message: response.message } });
            this.isSocketLoading = false;
            return;
          }
          const requestId = generateUUID();
          this.processData = [
            {
              requestId,
              status: 'in-progress',
              errorMsg: null
            }
          ];
          this._socketService.sendMessage({
            event: SocketConstants.EVENT_TYPE.POST_XML_DATA,
            data: {
              jsonData: {
                transactionId: bankTransactionInfo?.id
              },
              mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid,
              xmlType,
              companyId: companyId,
              requestId
            }
          });
        }
      });
    }
  }

  pushToTally() {
    if (this.isProcessing) {
      return;
    }

    if (this.isEditColumn) {
      this._messageHandlerService.handleError({
        error: { message: 'You have unsaved changes. Please save the edited transaction before proceeding.' }
      });
      return;
    }

    this.isProcessing = true;

    if (this.selectedRows.length === 0) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, select at least one record' } });
      this.isProcessing = false;
      return;
    }

    const isVoucherNull = this.selectedRows.some((item) => item?.value?.voucherTypeGUID === null || item.value.voucherSeries === null || item.value.voucherType === null);
    const allHavePartyLedger = this.selectedRows.every((item) => {
      const isPartyLedgerValid = item?.value?.partyLedger != null && item.value.partyLedger !== '';

      const isTotalBankSplitEntryValid = (item.value?.totalBankSplitEntry ?? 0) > 0;

      return isPartyLedgerValid || isTotalBankSplitEntryValid;
    });

    if (!allHavePartyLedger) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, select Party Ledger' } });
      this.isProcessing = false;
      return;
    }

    if (isVoucherNull && this.gstRegistrationData.length > 1) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, Voucher Type and Voucher Series.' } });
      this.isProcessing = false;
      return;
    }

    const formValues = this.selectedRows.map((item) => item.getRawValue());
    const records = formValues.map(({ id, voucherType, voucherTypeGUID, voucherSeries }) => ({
      id,
      voucherSeries: voucherSeries || '',
      voucherTypeGUID: voucherTypeGUID || '',
      voucherType: voucherType || ''
    }));
    this.isSocketLoading = true;
    const mappedTallyCompanyGuid = this._tallyCompanyService.validateAndGetTallyCompany();
    if (mappedTallyCompanyGuid && this.selectedRows?.length) {
      const companyId = this._localStorageService.getCompanyId();
      this._bankService.updateStatus({ records: records, status: EBankStatus.APPROVED, companyId: Number(companyId) }).subscribe({
        next: () => {
          const tProcessData: ITalleProcessorDataModel[] = [];
          this.selectedRows.map((item) => {
            let xmlType: string = '';
            switch (item?.value?.type) {
              case BANK_TRANSACTION_TYPE.PAYMENT:
                xmlType = SocketConstants.XML_FILE_TYPE.BANK_PAYMENT;
                break;
              case BANK_TRANSACTION_TYPE.RECEIPT:
                xmlType = SocketConstants.XML_FILE_TYPE.BANK_RECEIPT;
                break;
              case BANK_TRANSACTION_TYPE.CONTRA:
                xmlType = SocketConstants.XML_FILE_TYPE.BANK_CONTRA;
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
                  transactionId: item?.value?.id
                },
                mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid,
                xmlType,
                companyId: companyId,
                requestId
              }
            });
          });
          this.isProcessing = false;
          this.showProcessDialog = true;
          this.processData = tProcessData;
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
          this.isSocketLoading = false;
          this.isProcessing = false;
        }
      });
    }
  }

  pushToTallyApprovedEntry() {
    const mappedTallyCompanyGuid = this._tallyCompanyService.validateAndGetTallyCompany();
    if (mappedTallyCompanyGuid && this.tallyConnected) {
      const companyId = this._localStorageService.getCompanyId();
      this._socketService.sendMessage({
        event: SocketConstants.EVENT_TYPE.POST_MULTIPLE_XML_DATA,
        data: {
          type: 'bank',
          mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid,
          companyId: companyId
        }
      });
      this._messageHandlerService.handleSuccess('Push to Tally sync has started. This process may take some time.');
    }
  }

  // Handle Socket Messages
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
                this.isSocketLoading = false;
                if (this.processData.every((e) => e.status === 'error')) {
                  if (this.processData.length === 1) {
                    this._messageHandlerService.handleError({ error: { message: this.processData?.[0]?.errorMsg } });
                  } else {
                    this._messageHandlerService.handleError({ error: { message: 'Failed to push bank transactions.' } });
                  }
                } else if (this.processData.every((e) => e.status === 'success')) {
                  this._messageHandlerService.handleSuccess('Bank Transaction push to tally successfully.');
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
                  this._messageHandlerService.handleInfo(`Total ${completedCount} Bank Transaction push to tally successfully and ${errorCount} failed to push.`);
                }
                this.getBankTransaction();
                this.selectedRows = [];
              }
              this.processData = [...this.processData];
            }
            break;
          default:
            break;
        }
      }
    });
  }

  exportData(type: 'csv' | 'xlsx') {
    const keys: string[] = [
      'date',
      'description',
      'amount',
      'paymentMode',
      'chequeNumber',
      'type',
      'partyLedger',
      'gstRegistration',
      'voucherType',
      'voucherSeries',
      'costCenter',
      'processStatus',
      'totalBankSplitEntryAmt',
      'totalBankSetOffAmt'
    ];
    const keyName: string[] = [
      'Date ',
      'Description',
      'Amount',
      'Payment Mode',
      'Cheque No',
      'Transaction Type',
      'Party Ledger',
      'GST Registration ',
      'Voucher Type',
      'Voucher Series',
      'Cost Center',
      'Process Status',
      'Split Entry Amount',
      'Set Off Entry Amount'
    ];
    const fileName = this.listType === this.bankInbox ? 'Bank-Inbox' : this.listType === this.bankReview ? 'Bank-Review' : 'Bank-Achieve';

    this._exportDataService.exportToCsvOrXlsx(this.listBankTransactionData, keys, keyName, fileName, type);
  }

  onCloseDialog() {
    this.showAddLedgerDialog = false;
  }

  chat(bankTransaction: IBankTransaction) {
    this.chatConfig = {
      display: true,
      entityName: 'bankTransactionId',
      id: bankTransaction.id,
      type: ECommentType.BANK
    };
  }

  onDialogClosed(flag: boolean) {
    this.chatConfig.display = flag;
  }

  onBankPageChange() {
    if (this.enableFilter) {
      this.enableFilter = !this.enableFilter;
    }
    this.dt?.reset();
    this.bankListData = [];
    this.bankId = null;
    this.bankStatementData = [];
    this.listBankTransactionData = [];
    this.isEditColumn = false;
    this.appConfig.filterForm.reset();
    this.appConfig.filterPage.page = 1;
    this.appConfig.filterPage.limit = 500;
    this._bankInboxFormService.bankInboxForm.clear();
    this.processData = [];
    this.getBankList();
    this.fetchPermission();
    this.getCompanyConfig();
    this.getBankTransaction();
    this.fetchConfigureSetting();
  }

  getCompanyConfig() {
    this._companyService.getCompanyConfig(this._localStorageService.getCompanyId() as number).subscribe({
      next: (response) => {
        const companyConfigData = response.data;
        this.bankSetOffConfigForm.patchValue({ companyId: companyConfigData.companyId, setOffType: companyConfigData.setOffType });
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  checkFormTallyConnection() {
    this.tallyConnected = this._tallyCompanyService.isTallyConnected();
  }

  // showPopover(event: MouseEvent | KeyboardEvent) {
  //   this.op.show(event);
  //   if (this.op.container) {
  //     this.op.align();
  //   }
  // }

  showPopover(event: MouseEvent | KeyboardEvent, bank: IBankTransaction, popupType: 'info' | 'error') {
    if (this.popUpInfo?.popupType === popupType && this.popUpInfo?.selectedBank?.id === bank?.id) {
      this.op.hide();
      this.popUpInfo.popupType = null;
      this.popUpInfo.selectedBank = null;
    } else {
      this.popUpInfo.popupType = popupType;
      this.popUpInfo.selectedBank = bank;
      this.op.show(event);

      if (this.op.container) {
        this.op.align();
      }
    }
  }

  isPartyLedgerGroupIsSundry(GUID: string): boolean {
    const ledgers = this.partyLedgerData.filter((ledger) => ledger.guid === GUID);
    return (
      ledgers &&
      ledgers.every(
        (ledger) =>
          ledger.topLevelReservedGroup?.toLowerCase() === LedgerGroupName.SUNDRY_CREDITORS || ledger.topLevelReservedGroup?.toLowerCase() === LedgerGroupName.SUNDRY_DEBTORS
      )
    );
  }

  calculateAndGetInboxData(recordsToUpdate: number) {
    const remainingRecords = this.appConfig.filterPage.totalRecords - recordsToUpdate;
    const totalPages = Math.ceil(remainingRecords / this.appConfig.filterPage.limit) || 1;
    const newPage = this.appConfig.filterPage.page > totalPages ? totalPages : this.appConfig.filterPage.page;
    const newFirst = (newPage - 1) * this.appConfig.filterPage.limit;

    this.first = newFirst;
    this.appConfig.filterPage.page = newPage;

    this.getBankTransaction();
  }

  addRule() {
    this.addRuleDialog = true;
  }

  onRuleSubmit(event: any) {
    if (event === 'closeAndRefresh') {
      this.getBankTransaction();
    }
    this.addRuleDialog = false;
  }

  onDescriptionClear() {
    (this.appConfig.filterForm.controls['searchDescription'] as FormControl).setValue(null);
    this.filterRecords();
  }

  onPartyClear() {
    (this.appConfig.filterForm.controls['searchParty'] as FormControl).setValue(null);
    this.filterRecords();
  }

  onSearchFilterClear(type: 'searchDescription' | 'searchParty') {
    if (type === 'searchDescription') {
      (this.appConfig.filterForm.controls['searchDescription'] as FormControl).setValue(null);
    } else if (type === 'searchParty') {
      (this.appConfig.filterForm.controls['searchParty'] as FormControl).setValue(null);
    }
    this.filterRecords();
  }

  onSelectedRecordChange() {
    this.appConfig.filterForm.controls['isEmptyRecords'].setValue(false, { emitEvent: false });
  }

  onEmptyRecordChange() {
    this.appConfig.filterForm.controls['isSelectedRecords'].setValue(false, { emitEvent: false });
  }

  filterRecords() {
    const filterForm = this.appConfig.filterForm.getRawValue();

    const isAppliedFilterRecord = filterForm.isEmptyRecords || filterForm.isSelectedRecords || filterForm.searchDescription || filterForm.searchParty;

    if (isAppliedFilterRecord) {
      let filteredData: IBankTransaction[] = this.listBankTransactionData.filter((item) => {
        if (filterForm.isEmptyRecords && item.partyLedgerGUID) {
          return false;
        }

        if (filterForm.isSelectedRecords && !item.partyLedgerGUID) {
          return false;
        }

        if (filterForm.searchDescription?.length && !removeWhiteSpaceAndLower(item.description).includes(removeWhiteSpaceAndLower(filterForm.searchDescription))) {
          return false;
        }

        if (filterForm.searchParty?.length && !removeWhiteSpaceAndLower(item.partyLedger).includes(removeWhiteSpaceAndLower(filterForm.searchParty))) {
          return false;
        }

        return true;
      });

      this._bankInboxFormService.patchFormValue(filteredData, this.gstRegistrationData, this.allVoucherTypeData, this.partyLedgerData, this.contrPartyLedgerData);
    } else {
      this._bankInboxFormService.patchFormValue(this.listBankTransactionData, this.gstRegistrationData, this.allVoucherTypeData, this.partyLedgerData, this.contrPartyLedgerData);
    }
    this.reRenderTableRow();
  }

  setEditingRow(tEntity: FormGroup<IBankTransactionForm>) {
    if (this.listType === this.bankInbox) {
      const bankTransaction = tEntity.getRawValue();
      this.editRowId = bankTransaction.id;
    }
  }

  clearEditRow() {
    this.editRowId = null;
  }

  reRenderTableRow() {
    if (this.dt) {
      this.dt.value = [...this._bankInboxFormService.bankInboxForm.controls];
    }
  }

  onTransactionTypeChange() {
    const type = this.bulkUpdateForm.controls.transactionType.value;
    this._ledgerMapper.getVoucherTypesByParent$(type as string).subscribe((res) => {
      this.voucherTypeData = res;
    });
  }

  onChangeGstRegistration(tEntity: IGstRegistrationModel) {
    this.bulkUpdateForm.controls.gstRegistrationNumber?.setValue(tEntity?.gstNumber || null);
    this.bulkUpdateForm.controls.gstRegistrationState?.setValue(tEntity?.state || null);
    this.bulkUpdateForm.controls.companyGstRegistrationType?.setValue(tEntity?.registrationType || null);
  }

  onVoucherTypeChange(event: IVoucherTypeModel) {
    this.voucherSeriesData = event?.voucherNumberSeries ?? [];
  }

  getSerOffConfigFormControls(controlName: string): FormControl {
    return this.bankSetOffConfigForm.get(controlName) as FormControl;
  }

  setOffConfigSubmit() {
    const tEntity = this.bankSetOffConfigForm.getRawValue();
    const data: IBankSetOffConfig = {
      setOffType: tEntity.setOffType as string,
      companyId: this._localStorageService.getCompanyId() as number
    };

    this._bankService.addBankSetOffConfig(data).subscribe({
      next: ({ message }) => {
        this._messageHandlerService.handleSuccess(message);
        this.bankSetoffConfigDialog = false;
      },
      error: (err) => {
        this._messageHandlerService.handleError(err);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this._sessionStorageService.clear();
  }
}

import { Component, inject, ViewChild } from '@angular/core';
import { ToolbarModule } from 'primeng/toolbar';
import { TooltipModule } from 'primeng/tooltip';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { ButtonModule } from 'primeng/button';
import { RadioButtonModule } from 'primeng/radiobutton';
import { Table, TableModule, TablePageEvent } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { CommonModule, DatePipe, NgClass, SlicePipe, TitleCasePipe } from '@angular/common';
import { TallyProgressBarComponent } from '../../common/tally-progress-bar/tally-progress-bar.component';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { DatePickerModule } from 'primeng/datepicker';
import { Popover, PopoverModule } from 'primeng/popover';
import { SelectChangeEvent, SelectModule } from 'primeng/select';
import { TagModule } from 'primeng/tag';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { ConfigureDialogComponent } from '../../../../shared/components/configure-dialog/configure-dialog.component';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { LedgerSelectComponent } from '../../../../shared/components/ledger-select/ledger-select.component';
import { StatusComponent } from '../../../../shared/components/status/status.component';
import { TableInputComponent } from '../../../../shared/components/table-input/table-input.component';
import { AddLedgerComponent } from '../../common/add-ledger/add-ledger.component';
import { AddStockLedgerComponent } from '../../common/add-stock-ledger/add-stock-ledger.component';
import { BulkInboxFilterComponent } from '../../common/bulk-inbox-filter/bulk-inbox-filter.component';
import { BulkUploadFilesComponent } from '../../common/bulk-upload-files/bulk-upload-files.component';
import { BulkUploadPurchaseSalesComponent } from '../../common/bulk-upload/bulk-upload-purchase-sales/bulk-upload-purchase-sales.component';
import { UpdateMultipleComponent } from '../../common/update-multiple/update-multiple.component';
import { LedgerMapperService } from '../../../services/ledger-mapper.service';
import { BulkSalesFormService } from '../../../services/bulk-sales-form.service';
import { catchError, EMPTY, interval, Subject, Subscription, switchMap, takeUntil, tap } from 'rxjs';
import { Store } from '@ngrx/store';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfigureService } from '../../../services/configure.service';
import { CommonService } from '../../../services/common.service';
import { BulkUploadService } from '../../../services/bulk-upload.service';
import { PermissionService } from '../../../services/permission.service';
import { MasterDataService } from '../../../../shared/services/master-data.service';
import { TallyCompanyService } from '../../../../shared/services/tally-company.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { SessionStorageService } from '../../../../shared/services/session-storage.service';
import { SocketService } from '../../../../shared/services/socket.service';
import { LookupMasterDataService } from '../../../../shared/services/lookup-master-data.service';
import { CompanyGstLedgerMappingService } from '../../../services/companyGstLedgerMapping.service';
import { EModuleType, IBulkFiles, IBulkFilterForm } from '../../../../shared/models/bulkUpload.model';
import { EInvoiceSampleType, EInvoiceStatus, Nullable } from '../../../../shared/models/common.model';
import { ESalesListType, ESaleType } from '../../../../shared/models/sales.model';
import { TreeTableNode } from 'primeng/api';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { EConfigTableName, IFlatPayload } from '../../../../shared/models/configure.model';
import { getColumns, IColumnConfig, IParentColumnConfig, parentColumns } from './column.config';
import { IBulkSales, ISaleDetails } from '../../../../shared/models/bulkSales.model';
import { ELookupMasterDataType, ILookupMasterDataModel } from '../../../../shared/models/lookupMasterData.model';
import { ITalleProcessorDataModel } from '../../../../shared/models/tally-processor.model';
import { ECompanyGstLedgerMappingModuleType, ICompanyGstLedgerMappingModel } from '../../../../shared/models/companyGstMapping.model';
import { EButtonType } from '../../../../shared/models/button.model';
import {
  ICostCenterDataModel,
  IGodownModel,
  IGstRegistrationModel,
  IStockItemLedgerDataModel,
  IVoucherNumberSerialModel,
  IVoucherTypeModel
} from '../../../../shared/models/tallyMasterData.model';
import { ELedgerType, ILedger, IMasterLedgerItemData } from '../../../../shared/models/ledger.model';
import { SessionStorageKey } from '../../../../shared/constant/sessionStorageKey.constant';
import { EncryptionService } from '../../../../shared/services/encryption.service';
import { selectMasterData } from '../../../../state/master-data/master-data.selector';
import { EMasterDataType } from '../../../../shared/models/masterData.model';
import { getTree } from './table.config';
import { selectLookupMasterData } from '../../../../state/lookup-master-data/lookup-master-data.selector';
import { environment } from '../../../../../environments/environment';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../../shared/models/permission.model';
import { SalesService } from '../../../services/sales.service';
import { SocketConstants } from '../../../../shared/constant/socket.constant';
import { generateUUID } from '../../../../shared/utilities/general';
import { DefaultInvoiceValue, SetDefaultAndMapManyExpSales } from '../../../../shared/models/excelMultipleUpdate.model';
import { FormatDecimalPipe } from '../../../../shared/pipes/format-decimal.pipe';
import { SyncLedgersComponent } from '../../../../shared/components/sync-ledgers/sync-ledgers.component';
import { StockLedgerSelectComponent } from '../../../../shared/components/stock-ledger-select/stock-ledger-select.component';
import { IItemStockData } from '../../../../shared/models/stockLedger.model';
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
    CommonModule,
    BulkUploadPurchaseSalesComponent,
    LedgerMasterSelectComponent
  ],
  templateUrl: './bulk-inbox.component.html',
  styleUrl: './bulk-inbox.component.scss',
  providers: [BulkSalesFormService, LedgerMapperService]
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
  _bulkUploadService = inject(BulkUploadService);
  _permissionService = inject(PermissionService);
  _masterDataService = inject(MasterDataService);
  _ledgerMapper = inject(LedgerMapperService);
  _tallyCompanyService = inject(TallyCompanyService);
  _messageHandlerService = inject(MessageHandlerService);
  _localStorageService = inject(LocalStorageService);
  _sessionStorageService = inject(SessionStorageService);
  _socketService = inject(SocketService);
  _salesService = inject(SalesService);
  _formService = inject(BulkSalesFormService);
  _lookupMasterDataService = inject(LookupMasterDataService);
  _companyGstLedgerMappingService = inject(CompanyGstLedgerMappingService);
  isEditColumn = false;
  showBulkUploadDialog = false;
  showDownloadDialog = false;
  salesModule = EModuleType.SALES;
  invoiceType = EInvoiceSampleType.WITHOUT_ITEM;
  approveStatus = EInvoiceStatus.APPROVED;
  backToInboxStatus = EInvoiceStatus.SAVED;
  pushToReviewStatus = EInvoiceStatus.UNDER_REVIEW;
  errorFromTallyStatus = EInvoiceStatus.ERROR_FROM_TALLY;
  bulkFilter: boolean = false;
  filterDialog: boolean = false;
  isFilterApplied: boolean = false;
  isSapOrganization = this._localStorageService.isSapOrganization();
  get salesType() {
    return Object.values(EInvoiceSampleType);
  }

  withItemSale = ESaleType.WITH_ITEM;
  get salesFileType() {
    if (this.bulkSalesType === ESaleType.WITH_ITEM) {
      return EInvoiceSampleType.WITH_ITEM;
    }
    if (this.bulkSalesType === ESaleType.WITHOUT_ITEM) {
      return EInvoiceSampleType.WITHOUT_ITEM;
    }
    if (this.bulkSalesType === ESaleType.JOURNAL) {
      return EInvoiceSampleType.JOURNAL;
    }
    return '';
  }
  popUpInfo: { selectedSales: IBulkSales | null; popupType: 'info' | 'error' | null } = {
    selectedSales: null,
    popupType: null
  };

  appConfig = new AppConfig(this._fb);
  listType!: ESalesListType;
  salesPermission = '';
  tableName!: EConfigTableName;
  parentColumns: IParentColumnConfig[] = [];
  columns: IColumnConfig[] = [];
  filterColumns: IColumnConfig[] = [];
  listData: IBulkSales[] = [];
  filteredData: IBulkSales[] = [];
  taxabilityType: ILookupMasterDataModel[] = [];
  selectedRows: IBulkSales[] = [];
  processData: ITalleProcessorDataModel[] = [];
  companyGstLedgerMapping: ICompanyGstLedgerMappingModel[] = [];
  buttonType = EButtonType;
  first = 0;
  selectedBulkFile = 0;
  bulkFileList: IBulkFiles[] = [];
  subscriptions: Subscription[] = [];
  voucherTypeData: IVoucherTypeModel[] = [];
  salesLedgerData: ILedger[] = [];
  additionLedger: ILedger[] = [];
  ledgerData: ILedger[] = [];
  gstLedgerData: ILedger[] = [];
  partyLedgerData: ILedger[] = [];
  godownData: IGodownModel[] = [];
  costCenterData: ICostCenterDataModel[] = [];
  gstRegistrationData: IGstRegistrationModel[] = [];
  voucherNumberSerialData: IVoucherNumberSerialModel[] = [];
  stockItemLedgerData: IStockItemLedgerDataModel[] = [];
  tallyConnected = false;
  permissionToSales = false;
  permissionToListFiles = false;
  showListFiles = false;
  showProcessDialog = false;
  configureDialog: boolean = false;
  configureList: TreeTableNode[] = [];
  showAddLedgerDialog: boolean = false;
  bulkUpdateDialog: boolean = false;
  showAddStockLedgerDialog: boolean = false;
  bulkSalesType: ESaleType | undefined;
  salesInbox = ESalesListType.INBOX;
  salesReview = ESalesListType.REVIEW;
  salesArchive = ESalesListType.ARCHIVE;
  editedRow: IBulkSales | null = null;
  editRowId: number | null = null;
  LedgerData: IMasterLedgerItemData | null = null;

  itemData: IItemStockData | null = null;

  constructor() {
    this.fetchMasterData();
    this._activatedRoute.params.subscribe((params) => {
      if (params['type']) {
        this.listType = params['type'] as ESalesListType;
        this.salesPermission = this.listType === ESalesListType.INBOX ? 'Sales Inbox' : this.listType === ESalesListType.ARCHIVE ? 'Sales Archive' : 'Sales Review';
        if (this.salesPermission) {
          this.getFiles();
          this.onSalesPageChange();
        }
      }
    });
  }

  ngOnInit() {
    this.appConfig.filterPage.limit = 100;
    const fileId = this._sessionStorageService.getItem(SessionStorageKey.SELECTED_BULK_UPLOAD_FILE_SALE);
    const saleType = this._sessionStorageService.getItem(SessionStorageKey.SELECTED_BULK_UPLOAD_FILE_SALE_TYPE);
    if (fileId && saleType) {
      const decryptedId = +EncryptionService.decryptData(fileId);
      const decryptedSalesType = +EncryptionService.decryptData(saleType);
      this.selectedBulkFile = decryptedId;
      this.bulkSalesType = decryptedSalesType;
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
          (x) => x.parent?.toLowerCase() === (this.bulkSalesType === ESaleType.JOURNAL ? 'journal' : 'sales')
        );
        this.stockItemLedgerData = this._masterDataService.getMasterData(masterData, EMasterDataType.STOCK_ITEMS);
        this.configureList = getTree(this.bulkSalesType, this.gstRegistrationData.length > 1, this.godownData.length > 1, this.isSapOrganization);
        this.godownData = this._masterDataService.getMasterData(masterData, EMasterDataType.GODOWNS) ?? [];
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
    this.subscriptions.push(this.fetchBulkLedgers().subscribe());
  }

  private fetchBulkLedgers() {
    return this._ledgerMapper
      .getBulkLedgers$(
        [ELedgerType.PARTY_LEDGER, ELedgerType.SALES_LEDGER, ELedgerType.ROUND_OFF_LEDGER_SALES, ELedgerType.GST_LEDGER_SALES, ELedgerType.ADD_LEDGER_SALES],
        this.bulkSalesType ?? ESaleType.WITHOUT_ITEM
      )
      .pipe(
        tap((res) => {
          this.partyLedgerData = res[ELedgerType.PARTY_LEDGER];
          this.salesLedgerData = res[ELedgerType.SALES_LEDGER];
          this.ledgerData = res[ELedgerType.ROUND_OFF_LEDGER_SALES];
          this.gstLedgerData = res[ELedgerType.GST_LEDGER_SALES];
          this.additionLedger = res[ELedgerType.ADD_LEDGER_SALES];
        })
      );
  }

  getFiles() {
    this._bulkUploadService
      .getUploadList(EModuleType.SALES)
      .pipe(
        switchMap((res) => {
          this.bulkFileList = res.data;
          const fileId = this._sessionStorageService.getItem(SessionStorageKey.SELECTED_BULK_UPLOAD_FILE_SALE);
          const salesType = this._sessionStorageService.getItem(SessionStorageKey.SELECTED_BULK_UPLOAD_FILE_SALE_TYPE);
          if (fileId && salesType) {
            const decryptedId = +EncryptionService.decryptData(fileId);
            const decryptedSaleType = +EncryptionService.decryptData(salesType);
            this.selectedBulkFile = decryptedId;
            this.bulkSalesType = decryptedSaleType;
            return this.fetchBulkLedgers();
          }
          return EMPTY;
        }),
        tap((res) => {
          if (res) {
            this.getSalesInboxData();
          }
        }),
        catchError((error) => {
          this._messageHandlerService.handleError(error);
          return EMPTY;
        })
      )
      .subscribe();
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

  onSalesPageChange() {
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
    this.appConfig.permissionAddOrUpload = this._permissionService.hasPermission(permissions.permissions, 'Sales Bulk Upload', 'Upload');
    this.permissionToListFiles = this._permissionService.hasPermission(permissions.permissions, 'Sales Bulk Upload', 'Enable');
    this.permissionToSales = this._permissionService.hasPermission(permissions.permissions, 'Sales', 'Enable');
    this.appConfig.permissionEdit = this._permissionService.hasPermission(permissions.permissions, this.salesPermission, 'Edit');
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permissions.permissions, this.salesPermission, 'Enable');
    this.appConfig.permissionDelete = this._permissionService.hasPermission(permissions.permissions, this.salesPermission, 'Delete');
    this.appConfig.permissionPushToReview = this._permissionService.hasPermission(permissions.permissions, this.salesPermission, 'Push to Review');
    this.appConfig.permissionPushBackToInbox = this._permissionService.hasPermission(permissions.permissions, this.salesPermission, 'Push Back to Inbox');
    this.appConfig.permissionApprove = this._permissionService.hasPermission(permissions.permissions, this.salesPermission, 'Approve');
    this.appConfig.permissionDownloadSample = this._permissionService.hasPermission(permissions.permissions, 'Sales Bulk Upload', 'Download Sample File');
  }

  getTableConfigAndInboxData() {
    switch (this.listType) {
      case ESalesListType.INBOX:
        this.tableName = EConfigTableName.BULK_SALES_INBOX;
        break;
      case ESalesListType.REVIEW:
        this.tableName = EConfigTableName.BULK_SALES_REVIEW;
        break;
      case ESalesListType.ARCHIVE:
        this.tableName = EConfigTableName.BULK_SALES_ARCHIVE;
        break;
      default:
        break;
    }
    const tableName = this.tableName;
    const userId = this._localStorageService.getUserId();
    let params = `?tableName=${tableName}&userId=${userId}`;
    this._configureService.getTableTreeConfig(params).subscribe({
      next: (res) => {
        this.configureList = getTree(this.bulkSalesType, this.gstRegistrationData.length > 1, this.godownData.length > 1, this.isSapOrganization);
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

  getSalesInboxData() {
    if (!this.selectedBulkFile) return;
    let params = `?fileId=${this.selectedBulkFile}&page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}&type=${this.listType}&salesType=${this.bulkSalesType}`;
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
      .getCompanyGstLedgerMap(ECompanyGstLedgerMappingModuleType.SALES)
      .pipe(
        tap((res) => {
          this.companyGstLedgerMapping = res.data || [];
        }),
        switchMap(() => {
          return this._salesService.getSalesInboxBulkData(params);
        }),
        tap((response) => {
          if (!params.includes('exportData=true')) {
            this.appConfig.filterPage.exportData = false;

            this.listData = this.listType === ESalesListType.INBOX ? this.setDefaultValues(response.data) : response.data;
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

  setDefaultValues(sales: IBulkSales[]): IBulkSales[] {
    const isVoucherType = this.voucherTypeData.length;
    const defaultVoucherData = isVoucherType ? this.voucherTypeData.find((x) => x.parent === x.purchaseVoucherType) : null;

    this.voucherNumberSerialData = defaultVoucherData ? defaultVoucherData.voucherNumberSeries : [];
    return sales.map((sale) => ({
      ...sale,
      ...this.setDefaultPartyLedgers(sale),
      ...this.setDefaultConsignee(sale),
      invoiceDate: new Date(sale.invoiceDate),
      voucherDate: new Date(sale.voucherDate),
      voucherType: defaultVoucherData && !sale.voucherTypeGUID ? defaultVoucherData.purchaseVoucherType : sale.voucherType,
      voucherTypeGUID: defaultVoucherData && !sale.voucherTypeGUID ? defaultVoucherData.guid : sale.voucherTypeGUID,
      voucherNumberSerial: !sale.voucherNumberSerial && this.voucherNumberSerialData?.[0]?.name ? this.voucherNumberSerialData?.[0]?.name : sale.voucherNumberSerial,
      gstRegistration: !sale.gstRegistration && this.gstRegistrationData.length === 1 ? this.gstRegistrationData[0].name : sale.gstRegistration,
      gstRegistrationGUID: !sale.gstRegistrationGUID && this.gstRegistrationData.length === 1 ? this.gstRegistrationData[0].guid : sale.gstRegistrationGUID,
      gstRegistrationPOS: sale.gstRegistrationPOS,
      gstRegistrationState: !sale.gstRegistrationGUID && this.gstRegistrationData.length === 1 ? this.gstRegistrationData[0].state : sale.gstRegistrationState,
      companyGstRegistrationType:
        !sale.gstRegistrationGUID && this.gstRegistrationData.length === 1 ? this.gstRegistrationData[0].registrationType : sale.companyGstRegistrationType,
      saleDetails: this.setDefaultSaleDetails(sale.saleDetails)
    }));
  }

  setDefaultSaleDetails(saleDetails: ISaleDetails[]) {
    return saleDetails.map((item) => ({
      ...item,
      ...this.mapCompanyGstLedger(item),
      ...this.setDefaultItem(item)
    }));
  }

  setDefaultPartyLedgers(sale: IBulkSales): IBulkSales {
    const { partyGSTINFromOCR: ocrValue, partyLedgerGUID: partyGUID, partyName } = sale;

    if ((!ocrValue && !partyName) || partyGUID) {
      return sale;
    }
    if (ocrValue) {
      const ledger = this.partyLedgerData?.find((x) => x.gstin === ocrValue);
      if (ledger && ledger.guid) {
        return this.onDefaultPartyChange(ledger, sale);
      }

      const matchedGST = findMatching(this.partyLedgerData, ocrValue, 'gstin');
      if (matchedGST && matchedGST.guid) {
        return this.onDefaultPartyChange(matchedGST, sale);
      }
    }

    if (partyName) {
      const matchedName = findMatching(this.partyLedgerData, partyName, 'ledger');
      if (matchedName && matchedName.guid) {
        return this.onDefaultPartyChange(matchedName, sale);
      }
    }

    return sale;
  }

  setDefaultConsignee(sale: IBulkSales): IBulkSales {
    const { consigneeName: ocrValue, consigneeLedgerGUID: consigneeGUID } = sale;

    if (!ocrValue || consigneeGUID) {
      return sale;
    }

    if (this._localStorageService.isSapOrganization() && ocrValue) {
      const matched = findMatching(this.partyLedgerData, ocrValue, 'ledger');
      if (matched) {
        return this.onDefaultConsigneeChange(matched, sale);
      }
    }

    const ledger = this.partyLedgerData?.find((x) => x.gstin === ocrValue);
    if (ledger) {
      return this.onDefaultConsigneeChange(ledger, sale);
    }

    return sale;
  }

  setDefaultItem(item: ISaleDetails) {
    if (this._localStorageService.isSapOrganization()) {
      const ocrValue = item.saleName;
      const stockLedgerGUID = item.stockItemLedgerGUID;
      let updatedSaleDetail: ISaleDetails = item;
      const stockLedger = this.stockItemLedgerData?.find((x) => x.stockItem === ocrValue) || null;
      if (ocrValue && stockLedger && !stockLedgerGUID) {
        updatedSaleDetail = this.onDefaultStockLedgerChange(stockLedger, item);
      } else if (ocrValue && !stockLedgerGUID) {
        const matched = findMatching(this.stockItemLedgerData, ocrValue, 'stockItem');
        if (matched) {
          updatedSaleDetail = this.onDefaultStockLedgerChange(matched, item);
        }
      }
      return updatedSaleDetail;
    }
    return item;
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

  onBulkFileChange(event: SelectChangeEvent) {
    if (this.isEditColumn) {
      this._messageHandlerService.handleError({
        error: { message: 'You have unsaved changes. Please save or cancel the current edit before switching files.' }
      });
      return;
    }
    const file = this.bulkFileList.find((x) => x.id === event.value);
    if (!file) return;
    const salesType = file.invoiceType as ESaleType;
    const id = EncryptionService.encryptData(String(event?.value));
    const invoiceTypeEncrypted = EncryptionService.encryptData(String(salesType));
    this._sessionStorageService.setItem(SessionStorageKey.SELECTED_BULK_UPLOAD_FILE_SALE, id);
    this._sessionStorageService.setItem(SessionStorageKey.SELECTED_BULK_UPLOAD_FILE_SALE_TYPE, invoiceTypeEncrypted);
    this.bulkSalesType = salesType;
    this.configureList = getTree(salesType, this.gstRegistrationData.length > 1, this.godownData.length > 1, this.isSapOrganization);
    this.applySelections(this.appConfig.filterPage.tree);
    this.fetchMasterData();
    this.getSalesInboxData();
  }

  onRowEditInit(sale: IBulkSales) {
    if (this.isEditColumn) {
      this._messageHandlerService.handleError({
        error: { message: 'You have unsaved changes. Please save the edited transaction before proceeding.' }
      });
      return;
    }
    this._formService.patchFormValue(sale);
    this.isEditColumn = true;
    this.editedRow = sale;
  }

  onRowEditSave() {
    let payload = this._formService.buildSalesPayload();
    this._salesService.updateBulkSalesWithStatus(payload as IBulkSales, EInvoiceStatus.SAVED).subscribe({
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
    this.getSalesInboxData();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }

  validateSales() {
    if (this.selectedRows.length === 0) return;
    const selectedIds = new Set(this.selectedRows.map((item) => item.id));
    this.filteredData = this.filteredData.map((item) =>
      selectedIds.has(item.id) ? { ...item, isValid: this._formService.isValidSales(item, this.gstRegistrationData) } : { ...item, isValid: true }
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
    this.validateSales();
    if (!this.filteredData.every((x) => x.isValid)) {
      this._messageHandlerService.handleError({ error: { message: 'Some invoice are invalid' } });
      return;
    }
    const body: SetDefaultAndMapManyExpSales = {
      defaultInvoiceValue: this.getDefaultValues(this.selectedRows, EInvoiceStatus.APPROVED),
      companyId: Number(this._localStorageService.getCompanyId())
    };
    this._salesService.setDefaultValuesAndMapBulkSales(body).subscribe({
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

  calculateAndGetInboxData(recordsToUpdate: IBulkSales[]) {
    const remainingRecords = this.appConfig.filterPage.totalRecords - recordsToUpdate.length;
    const totalPages = Math.ceil(remainingRecords / this.appConfig.filterPage.limit) || 1;
    const newPage = this.appConfig.filterPage.page > totalPages ? totalPages : this.appConfig.filterPage.page;
    const newFirst = (newPage - 1) * this.appConfig.filterPage.limit;
    this.first = newFirst;
    this.appConfig.filterPage.page = newPage;
    this.getSalesInboxData();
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
            jsonData: { salesId: item.id },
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
                this._messageHandlerService.handleError({ error: { message: 'Failed to push sales.' } });
              }
              this.getSalesInboxData();
            } else if (this.processData.every((e) => e.status === 'success')) {
              this._messageHandlerService.handleSuccess('Sales push to tally successfully.');
              if (!this.bulkUpdateDialog) {
                this._router.navigate(['/sales/list/', ESalesListType.ARCHIVE]);
              }
            } else {
              let completedCount = 0;
              let errorCount = 0;
              this.processData.forEach((e) => {
                if (e.status === 'success') completedCount++;
                else if (e.status === 'error') errorCount++;
              });
              this._messageHandlerService.handleInfo(`Total ${completedCount} Sales push to tally successfully and ${errorCount} failed to push.`);
              this.getSalesInboxData();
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
    this.validateSales();
    if (!this.filteredData.every((x) => x.isValid)) {
      this._messageHandlerService.handleError({ error: { message: 'Some invoice are invalid' } });
      return;
    }
    const body: SetDefaultAndMapManyExpSales = {
      defaultInvoiceValue: this.getDefaultValues(this.selectedRows, status as EInvoiceStatus),
      companyId: Number(this._localStorageService.getCompanyId())
    };
    this._salesService.setDefaultValuesAndMapBulkSales(body).subscribe({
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
    const body: SetDefaultAndMapManyExpSales = {
      defaultInvoiceValue: this.getDefaultValues(this.selectedRows, status as EInvoiceStatus),
      companyId: Number(this._localStorageService.getCompanyId())
    };
    this._salesService.setDefaultValuesAndMapBulkSales(body).subscribe({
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
    this._salesService.deleteSale(body).subscribe({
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
        filePath = 'assets/accomation/bulk-upload/sales/Bulk_Upload_Sample_Without_Item.xlsx';
        break;
      case EInvoiceSampleType.WITH_ITEM:
        filePath = 'assets/accomation/bulk-upload/sales/Bulk_Upload_Sample_With_Item.xlsx';
        break;
      case EInvoiceSampleType.JOURNAL:
        filePath = 'assets/accomation/bulk-upload/sales/Bulk_Upload_Sample_Journal.xlsx';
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
          type: 'sales',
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
    getColumns(this.bulkSalesType, this.gstRegistrationData.length > 1, this.godownData?.length > 1, this.isSapOrganization).forEach((column) => {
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
        this.onVoucherSeriesChange(this.voucherNumberSerialData[0]);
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

  onPartyChange(event: SelectChangeEvent, sale: IBulkSales) {
    const selectedLedger = this.partyLedgerData.find((x) => x.guid === event.value);
    sale.partyLedger = selectedLedger?.ledger ?? sale.partyLedger;
    sale.partyLedgerGUID = selectedLedger?.guid ?? sale.partyLedgerGUID;
    sale.partyMailingAddress = selectedLedger?.mailingName ?? sale.partyMailingAddress;
    sale.partyAddressLine1 = selectedLedger?.addressLine1 ?? sale.partyAddressLine1;
    sale.partyAddressLine2 = selectedLedger?.addressLine2 ?? sale.partyAddressLine2;
    sale.partyAddressLine3 = selectedLedger?.addressLine3 ?? sale.partyAddressLine3;
    sale.partyAddressLine4 = selectedLedger?.addressLine4 ?? sale.partyAddressLine4;
    sale.partyAddressLine5 = selectedLedger?.addressLine5 ?? sale.partyAddressLine5;
    sale.state = selectedLedger?.state ?? sale.state;
    sale.partyPinCode = selectedLedger?.pinCode ?? sale.partyPinCode;
    sale.partyCountry = selectedLedger?.country ?? sale.partyCountry;
    sale.partyGstRegistrationType = selectedLedger?.gstRegistrationType ?? sale.partyGstRegistrationType;
    sale.partyGSTIN = selectedLedger?.gstin ?? sale.partyGSTIN;
    sale.gstRegistrationPOS = selectedLedger?.placeOfSupply ?? sale.gstRegistrationPOS;
    sale.partyPOS = selectedLedger?.placeOfSupply ?? sale.partyPOS;

    this._salesService.partialSalesUpdate(sale).subscribe({
      next: ({ message }) => {
        this._messageHandlerService.handleSuccess(message);
        this.getSalesInboxData();
      },
      error: (err) => {
        this._messageHandlerService.handleSuccess(err);
      }
    });
  }

  onConsigneeChange(event: SelectChangeEvent, sale: IBulkSales) {
    const selectedLedger = this.partyLedgerData.find((x) => x.guid === event.value);
    sale.consigneeLedger = selectedLedger?.ledger ?? sale.consigneeLedger;
    sale.consigneeLedgerGUID = selectedLedger?.guid ?? sale.consigneeLedgerGUID;
    sale.consigneeMailingAddress = selectedLedger?.mailingName ?? sale.consigneeMailingAddress;
    sale.consigneeAddressLine1 = selectedLedger?.addressLine1 ?? sale.consigneeAddressLine1;
    sale.consigneeAddressLine2 = selectedLedger?.addressLine2 ?? sale.consigneeAddressLine2;
    sale.consigneeAddressLine3 = selectedLedger?.addressLine3 ?? sale.consigneeAddressLine3;
    sale.consigneeAddressLine4 = selectedLedger?.addressLine4 ?? sale.consigneeAddressLine4;
    sale.consigneeAddressLine5 = selectedLedger?.addressLine5 ?? sale.consigneeAddressLine5;
    sale.consigneeState = selectedLedger?.state ?? sale.consigneeState;
    sale.consigneeCountry = selectedLedger?.country ?? sale.consigneeCountry;
    sale.consigneeGSTIN = selectedLedger?.gstin ?? sale.consigneeGSTIN;

    this._salesService.partialSalesUpdate(sale).subscribe({
      next: ({ message }) => {
        this._messageHandlerService.handleSuccess(message);
        this.getSalesInboxData();
      },
      error: (err) => {
        this._messageHandlerService.handleSuccess(err);
      }
    });
  }

  onSalesChange(event: SelectChangeEvent, sale: IBulkSales, item: Nullable<ISaleDetails>) {
    const selectedLedger = this.salesLedgerData.find((x) => x.guid === event.value);
    item.saleLedger = selectedLedger?.ledger ?? item.saleLedger;
    item.saleLedgerGUID = selectedLedger?.guid ?? item.saleLedgerGUID;
    item.stockItemLedger = null;
    item.stockItemLedgerGUID = null;
    item.stockItemUnit = null;
    this._salesService.salesItemUpdate(sale.id, item).subscribe({
      next: ({ message }) => {
        this._messageHandlerService.handleSuccess(message);
        this.getSalesInboxData();
      },
      error: (err) => {
        this._messageHandlerService.handleSuccess(err);
      }
    });
  }

  onStockLedgerChange(event: SelectChangeEvent, sale: IBulkSales, item: Nullable<ISaleDetails>) {
    const selectedLedger = this.stockItemLedgerData.find((x) => x.guid === event.value);
    item.saleLedger = null;
    item.saleLedgerGUID = null;
    item.stockItemLedger = selectedLedger?.stockItem ?? item.stockItemLedger;
    item.stockItemLedgerGUID = selectedLedger?.guid ?? item.stockItemLedgerGUID;
    item.stockItemUnit = selectedLedger?.stockUnit ?? item.stockItemUnit;
    this._salesService.salesItemUpdate(sale.id, item).subscribe({
      next: ({ message }) => {
        this._messageHandlerService.handleSuccess(message);
        this.getSalesInboxData();
      },
      error: (err) => {
        this._messageHandlerService.handleSuccess(err);
      }
    });
  }

  onWithItemSaleLedgerChange(event: SelectChangeEvent, sale: IBulkSales) {
    const selectedLedger = this.salesLedgerData.find((x) => x.guid === event.value);
    sale.saleLedger = selectedLedger?.ledger ?? sale.saleLedger;
    sale.saleLedgerGUID = selectedLedger?.guid ?? sale.saleLedgerGUID;

    this._salesService.partialSalesUpdate(sale).subscribe({
      next: ({ message }) => {
        this._messageHandlerService.handleSuccess(message);
        this.getSalesInboxData();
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
    this.getSalesInboxData();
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
    this.getSalesInboxData();
  }

  showPopover(event: MouseEvent | KeyboardEvent, sale: IBulkSales, popupType: 'info' | 'error') {
    if (this.popUpInfo?.popupType === popupType && this.popUpInfo?.selectedSales?.bulkFileId === sale.bulkFileId) {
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

  hidePopover() {
    this.op.hide();
  }

  filterGlobal(event: string): void {
    this.appConfig.filterPage.search = event?.trim()?.toLowerCase() || '';
    this.getSalesInboxData();
  }

  getDefaultValues(selectedRows: IBulkSales[], status: EInvoiceStatus): DefaultInvoiceValue[] {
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
        consigneeLedger: row.consigneeLedger,
        consigneeLedgerGUID: row.consigneeLedgerGUID,
        consigneeMailingAddress: row.consigneeMailingAddress,
        consigneeAddressLine1: row.consigneeAddressLine1,
        consigneeAddressLine2: row.consigneeAddressLine2,
        consigneeAddressLine3: row.consigneeAddressLine3,
        consigneeAddressLine4: row.consigneeAddressLine4,
        consigneeAddressLine5: row.consigneeAddressLine5,
        consigneeState: row.consigneeState,
        consigneeCountry: row.consigneeCountry,
        consigneeGSTIN: row.consigneeGSTIN,
        defaultItemValue: row.saleDetails.map((e) => ({
          id: e.id,
          saleLedger: e.saleLedger,
          saleLedgerGUID: e.saleLedgerGUID,
          stockItemLedger: e.stockItemLedger,
          stockItemLedgerGUID: e.stockItemLedgerGUID,
          stockItemUnit: e.stockItemUnit
        }))
      });
    }

    return tDefaultInvoiceValue;
  }

  private mapCompanyGstLedger(value: ISaleDetails): ISaleDetails {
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
    const item = this._formService.bulkUploadForm.controls.saleDetails.at(i);
    const { saleName, hsnSacCode, CGSTRate, SGSTRate, IGSTRate, isRcmApplicable, taxabilityType } = item.value;

    this.itemData = {
      ...this.itemData,
      stockName: saleName ?? '',
      hsnCode: hsnSacCode ?? '',
      gstRate: CGSTRate && SGSTRate ? CGSTRate + SGSTRate : (IGSTRate ?? 0),
      rcmApplicable: isRcmApplicable ?? false,
      taxabilityType: taxabilityType ?? ''
    };
  }

  onDefaultPartyChange(selectedLedger: ILedger, sale: IBulkSales) {
    sale.partyLedger = selectedLedger?.ledger ?? sale.partyLedger;
    sale.partyLedgerGUID = selectedLedger?.guid ?? sale.partyLedgerGUID;
    sale.partyMailingAddress = selectedLedger?.mailingName ?? sale.partyMailingAddress;
    sale.partyAddressLine1 = selectedLedger?.addressLine1 ?? sale.partyAddressLine1;
    sale.partyAddressLine2 = selectedLedger?.addressLine2 ?? sale.partyAddressLine2;
    sale.partyAddressLine3 = selectedLedger?.addressLine3 ?? sale.partyAddressLine3;
    sale.partyAddressLine4 = selectedLedger?.addressLine4 ?? sale.partyAddressLine4;
    sale.partyAddressLine5 = selectedLedger?.addressLine5 ?? sale.partyAddressLine5;
    sale.state = selectedLedger?.state ?? sale.state;
    sale.partyPinCode = selectedLedger?.pinCode ?? sale.partyPinCode;
    sale.partyCountry = selectedLedger?.country ?? sale.partyCountry;
    sale.partyGstRegistrationType = selectedLedger?.gstRegistrationType ?? sale.partyGstRegistrationType;
    sale.partyGSTIN = selectedLedger?.gstin ?? sale.partyGSTIN;
    sale.gstRegistrationPOS = selectedLedger?.placeOfSupply ?? sale.gstRegistrationPOS;
    sale.partyPOS = selectedLedger?.placeOfSupply ?? sale.partyPOS;
    return sale;
  }

  onDefaultConsigneeChange(selectedLedger: ILedger, sale: IBulkSales) {
    sale.consigneeLedger = selectedLedger?.ledger ?? sale.consigneeLedger;
    sale.consigneeLedgerGUID = selectedLedger?.guid ?? sale.consigneeLedgerGUID;
    sale.consigneeMailingAddress = selectedLedger?.mailingName ?? sale.consigneeMailingAddress;
    sale.consigneeAddressLine1 = selectedLedger?.addressLine1 ?? sale.consigneeAddressLine1;
    sale.consigneeAddressLine2 = selectedLedger?.addressLine2 ?? sale.consigneeAddressLine2;
    sale.consigneeAddressLine3 = selectedLedger?.addressLine3 ?? sale.consigneeAddressLine3;
    sale.consigneeAddressLine4 = selectedLedger?.addressLine4 ?? sale.consigneeAddressLine4;
    sale.consigneeAddressLine5 = selectedLedger?.addressLine5 ?? sale.consigneeAddressLine5;
    sale.consigneeState = selectedLedger?.state ?? sale.consigneeState;
    sale.consigneeCountry = selectedLedger?.country ?? sale.consigneeCountry;
    sale.consigneeGSTIN = selectedLedger?.gstin ?? sale.consigneeGSTIN;
    return sale;
  }

  onDefaultStockLedgerChange(selectedLedger: IStockItemLedgerDataModel, saleDetail: ISaleDetails) {
    saleDetail.stockItemLedger = selectedLedger?.stockItem ?? saleDetail.stockItemLedger;
    saleDetail.stockItemLedgerGUID = selectedLedger?.guid ?? saleDetail.stockItemLedgerGUID;
    saleDetail.stockItemUnit = selectedLedger?.stockUnit ?? saleDetail.stockItemUnit;
    return saleDetail;
  }

  setEditingRow(tEntity: IBulkSales) {
    if (this.listType === this.salesInbox) {
      this.editRowId = tEntity.id;
    }
  }

  clearEditRow() {
    this.editRowId = null;
  }

  ledgerMasterData() {
    this.LedgerData = {
      gstIn: this._formService.getControl('partyGSTINFromOCR')?.value,
      ledgerName: this._formService.getControl('partyName')?.value
    };
  }
}

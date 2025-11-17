import { Component, DestroyRef, inject, OnInit, ViewChild } from '@angular/core';
import { ToolbarModule } from 'primeng/toolbar';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { SelectChangeEvent, SelectModule } from 'primeng/select';
import { Popover } from 'primeng/popover';
import { Table, TableModule, TablePageEvent } from 'primeng/table';
import { catchError, EMPTY, from, map, mergeMap, of, switchMap, tap, toArray } from 'rxjs';
import { FormBuilder, FormControl, FormGroup, FormsModule, ReactiveFormsModule, UntypedFormControl } from '@angular/forms';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { EButtonType } from '../../../../shared/models/button.model';
import { EModuleType, IBulkFiles, IBulkFilterForm } from '../../../../shared/models/bulkUpload.model';
import { TagModule } from 'primeng/tag';
import { EBulkInvoiceSampleType, EInvoiceListType, EInvoiceModuleType, IInvoice } from '../../../../shared/models/invoice.model';
import { CommonService } from '../../../services/common.service';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { BulkUploadFilesComponent } from '../../common/bulk-upload-files/bulk-upload-files.component';
import { BulkUploadInvoiceComponent } from '../../common/bulk-upload/bulk-upload-invoice/bulk-upload-invoice.component';
import { DialogModule } from 'primeng/dialog';
import { RadioButtonModule } from 'primeng/radiobutton';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { IBulkInvoice } from '../../../../shared/models/bulkInvoice.model';
import { BulkUploadService } from '../../../services/bulk-upload.service';
import { SessionStorageKey } from '../../../../shared/constant/sessionStorageKey.constant';
import { SessionStorageService } from '../../../../shared/services/session-storage.service';
import { EncryptionService } from '../../../../shared/services/encryption.service';
import { getTree } from './table.config';
import { Store } from '@ngrx/store';
import { MasterDataService } from '../../../../shared/services/master-data.service';
import { IGstRegistrationModel, IStockItemLedgerDataModel, IVoucherNumberSerialModel, IVoucherTypeModel } from '../../../../shared/models/tallyMasterData.model';
import { MessageService, TreeTableNode } from 'primeng/api';
import { getColumns, IColumnConfig, IParentColumnConfig, parentColumns } from './column.config';
import { LookupMasterDataService } from '../../../../shared/services/lookup-master-data.service';
import { EConfigTableName, IFlatPayload } from '../../../../shared/models/configure.model';
import { ELedgerType, ILedger } from '../../../../shared/models/ledger.model';
import { LedgerMapperService } from '../../../services/ledger-mapper.service';
import { CompanyGstLedgerMappingService } from '../../../services/companyGstLedgerMapping.service';
import { InvoiceService } from '../../../../shared/services/invoice.service';
import { PermissionService } from '../../../services/permission.service';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../../shared/models/permission.model';
import { BulkInvoiceFormService } from '../../../services/bulk-invoice-form.service';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { ConfigureService } from '../../../services/configure.service';
import { ConfigureDialogComponent } from '../../../../shared/components/configure-dialog/configure-dialog.component';
import { FormatDecimalPipe } from '../../../../shared/pipes/format-decimal.pipe';
import { DatePipe, SlicePipe } from '@angular/common';
import { InputSearchComponent } from '../../common/input-search/input-search.component';
import { selectMasterData } from '../../../../state/master-data/master-data.selector';
import { EMasterDataType } from '../../../../shared/models/masterData.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CompanyService } from '../../../services/company.service';
import { StateModel } from '../../../../shared/models/company.model';
import { TableInputComponent } from '../../../../shared/components/table-input/table-input.component';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { LedgerSelectComponent } from '../../../../shared/components/ledger-select/ledger-select.component';
import { IInvoiceSetupSeries } from '../../../../shared/models/invoiceSetupModel.model';
import { InvoiceSetupService } from '../../../services/invoiceSetup.service';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import moment from 'moment';
import { UpdateMultipleInvoiceComponent } from '../../common/update-multiple-invoice/update-multiple-invoice.component';
import { ZipService } from '../../../../shared/services/zip.service';
import { Router } from '@angular/router';
import { InvoiceSetupPopupComponent } from '../invoice-setup-popup/invoice-setup-popup.component';
@Component({
  selector: 'app-bulk-inbox',
  imports: [
    ToolbarModule,
    ButtonComponent,
    SelectModule,
    TagModule,
    FormsModule,
    ToggleSwitchModule,
    BulkUploadFilesComponent,
    BulkUploadInvoiceComponent,
    DialogModule,
    RadioButtonModule,
    TableModule,
    FormatDecimalPipe,
    DatePipe,
    SlicePipe,
    ReactiveFormsModule,
    ConfigureDialogComponent,
    InputSearchComponent,
    TableInputComponent,
    InputComponent,
    LedgerSelectComponent,
    InputSelectComponent,
    UpdateMultipleInvoiceComponent,
    InvoiceSetupPopupComponent
  ],
  templateUrl: './bulk-inbox.component.html',
  styleUrl: './bulk-inbox.component.scss'
})
export class BulkInboxComponent implements OnInit {
  @ViewChild('dt') dt!: Table;
  @ViewChild('op') op!: Popover;
  _destroyRef$ = inject(DestroyRef);
  _store = inject(Store);
  _fb = inject(FormBuilder);

  _commonService = inject(CommonService);
  _configureService = inject(ConfigureService);
  _permissionService = inject(PermissionService);
  _invoiceService = inject(InvoiceService);
  _router = inject(Router);
  _companyService = inject(CompanyService);
  _messageService = inject(MessageService);
  _ledgerMapper = inject(LedgerMapperService);
  _bulkUploadService = inject(BulkUploadService);
  _localStorageService = inject(LocalStorageService);
  _masterDataService = inject(MasterDataService);
  _invoiceSetupService = inject(InvoiceSetupService);
  _messageHandlerService = inject(MessageHandlerService);
  _sessionStorageService = inject(SessionStorageService);
  _lookupMasterDataService = inject(LookupMasterDataService);
  _companyGstLedgerMappingService = inject(CompanyGstLedgerMappingService);
  _formService = inject(BulkInvoiceFormService);
  _zipService = inject(ZipService);
  appConfig = new AppConfig(this._fb);
  sanitizer = inject(DomSanitizer);
  responseData!: IInvoice;
  // columns data
  columns: IColumnConfig[] = [];
  filterColumns: IColumnConfig[] = [];
  parentColumns: IParentColumnConfig[] = [];
  fileURL!: SafeResourceUrl | null;
  // list invoice data
  listData: IBulkInvoice[] = [];
  filteredData: IBulkInvoice[] = [];
  invoiceLedger: ILedger[] = [];
  partyLedgerData: ILedger[] = [];
  stockItemLedgerData: IStockItemLedgerDataModel[] = [];
  voucherNumberSerialData: IVoucherNumberSerialModel[] = [];
  voucherTypeData: IVoucherTypeModel[] = [];
  stateData: StateModel[] = [];
  invoiceSetupSeries: IInvoiceSetupSeries[] = [];
  gstRegistrationData: IGstRegistrationModel[] = [];
  //  master data
  bulkFileList: IBulkFiles[] = [];
  selectedRows: IBulkInvoice[] = [];
  configureList: TreeTableNode[] = [];

  buttonType = EButtonType;
  invoiceModule = EModuleType.INVOICE;
  invoiceInbox = EInvoiceListType.INBOX;
  bulkInvoiceType: EInvoiceModuleType | undefined;
  invoiceType = EBulkInvoiceSampleType.WITHOUT_JOURNAL_ITEM;
  tableName = EConfigTableName.BULK_INVOICE_INBOX;
  first: number = 0;
  selectedBulkFile: number = 0;
  editedRow: IBulkInvoice | null = null;

  editRowId: number | null = null;
  invoiceId: number | null = null;
  previewDisplay: boolean = false;
  selectInvoiceMode: boolean = false;
  bulkFilter: boolean = false;
  permissionToInvoice: boolean = false;
  filterDialog: boolean = false;
  isEditColumn: boolean = false;
  showListFiles: boolean = false;
  configureDialog: boolean = false;
  isFilterApplied: boolean = false;
  bulkUpdateDialog: boolean = false;
  showDownloadDialog: boolean = false;
  showBulkUploadDialog: boolean = false;
  isInvoiceSetupDialog: boolean = false;
  previewDisplayEInvoice: boolean = false;

  previewInvoiceType: UntypedFormControl = new UntypedFormControl(null);
  ngOnInit(): void {
    this.appConfig.filterPage.limit = 50;
    this.getFiles();
    this.fetchMasterData();
    this.fetchPermission();
    this.getTableConfigAndInboxData();
    this.getInvoiceSetup();
  }

  getInvoiceSetup() {
    this._invoiceSetupService.getInvoiceSetup().subscribe({
      next: (res) => {
        if (res.data) {
          this.invoiceSetupSeries = res.data.series || [];
        }
      },
      error: (err) => this._messageHandlerService.handleError(err)
    });
  }

  getTableConfigAndInboxData() {
    const userId = this._localStorageService.getUserId();
    let params = `?tableName=${this.tableName}&userId=${userId}`;
    this._configureService.getTableTreeConfig(params).subscribe({
      next: (res) => {
        this.configureList = getTree();
        this.applySelections(res.data);
      }
    });
  }

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionAddOrUpload = this._permissionService.hasPermission(permissions.permissions, 'Invoice Bulk Upload', 'Upload');
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permissions.permissions, 'Invoice Bulk Upload', 'Enable');
    this.appConfig.permissionEdit = this._permissionService.hasPermission(permissions.permissions, 'Invoice Bulk Upload', 'Enable');
    this.appConfig.permissionDelete = this._permissionService.hasPermission(permissions.permissions, 'Invoice Bulk Upload', 'Delete');
    this.appConfig.permissionDownloadSample = this._permissionService.hasPermission(permissions.permissions, 'Invoice Bulk Upload', 'Download Sample File');
    this.permissionToInvoice = this._permissionService.hasPermission(permissions.permissions, 'Invoice Inbox', 'Enable');
  }

  get InvoicesType() {
    return Object.values(EBulkInvoiceSampleType);
  }

  get invoiceFileType() {
    if (this.bulkInvoiceType === EInvoiceModuleType.WITHOUT_JOURNAL_ITEM) {
      return EBulkInvoiceSampleType.WITHOUT_JOURNAL_ITEM;
    }
    if (this.bulkInvoiceType === EInvoiceModuleType.WITH_ITEM) {
      return EBulkInvoiceSampleType.WITH_ITEM;
    }
    return '';
  }

  fetchMasterData() {
    this._store
      .select(selectMasterData)
      .pipe(takeUntilDestroyed(this._destroyRef$))
      .subscribe((masterData) => {
        this.stockItemLedgerData = this._masterDataService.getMasterData(masterData, EMasterDataType.STOCK_ITEMS);
        this.voucherTypeData = ((this._masterDataService.getMasterData(masterData, EMasterDataType.VOUCHER_TYPE) as IVoucherTypeModel[]) ?? []).filter(
          (x) => x.parent?.toLowerCase() === 'sales'
        );
        this.gstRegistrationData =
          (this._masterDataService.getMasterData(masterData, EMasterDataType.COMPANY_GST_DETAILS) as IGstRegistrationModel[])?.filter((x) => x.gstNumber) ?? [];
        if (this.gstRegistrationData.length == 1) {
          this._formService.patchPartialFormValue({ companyGstRegistration: this.gstRegistrationData[0].name, companyGstRegistrationGUID: this.gstRegistrationData[0].guid });
          this.onGstRegistrationChange(this.gstRegistrationData[0]);
        }
      });
    this.fetchBulkLedgers();
    this.getStateData();
  }

  getStateData() {
    this._companyService.getGSTStatesData().subscribe({
      next: (response: any) => {
        this.stateData = response.data;
      },
      error: (error: any) => this._messageHandlerService.handleError(error)
    });
  }

  private fetchBulkLedgers() {
    this._ledgerMapper
      .getBulkLedgers$([ELedgerType.INVOICE_LEDGER], this.bulkInvoiceType ?? EInvoiceModuleType.WITHOUT_JOURNAL_ITEM)
      .pipe(takeUntilDestroyed(this._destroyRef$))
      .subscribe((res) => {
        this.invoiceLedger = res[ELedgerType.INVOICE_LEDGER];
      });
    this._ledgerMapper
      .getInvoicePartyLedgers$()
      .pipe(takeUntilDestroyed(this._destroyRef$))
      .subscribe((res) => {
        this.partyLedgerData = res[ELedgerType.INVOICE_PARTY_LEDGER];
      });
  }

  applySelections(selectedData?: IFlatPayload) {
    this.appConfig.filterPage.tree = selectedData ?? {};
    this.columns = this.getSelectedColumnsFromTree(selectedData);
    this.parentColumns = this.getParentColumns(this.columns);
    this.filterColumns = this.getFilterColumns(this.columns, this.parentColumns);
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
    getColumns().forEach((column) => {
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

  openFilterDialog() {
    this.bulkFilter = true;
    this.filterDialog = true;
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
  multipleDelete() {
    if (this.selectedRows.length === 0) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, select at least one record' } });
      return;
    }
    const body = {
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

  calculateAndGetInboxData(recordsToUpdate: IBulkInvoice[]) {
    const remainingRecords = this.appConfig.filterPage.totalRecords - recordsToUpdate.length;
    const totalPages = Math.ceil(remainingRecords / this.appConfig.filterPage.limit) || 1;
    const newPage = this.appConfig.filterPage.page > totalPages ? totalPages : this.appConfig.filterPage.page;
    const newFirst = (newPage - 1) * this.appConfig.filterPage.limit;
    this.first = newFirst;
    this.appConfig.filterPage.page = newPage;
    this.getInvoiceInboxData();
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
    const invoiceType = file.invoiceType as EInvoiceModuleType;
    const id = EncryptionService.encryptData(String(event?.value));
    const invoiceTypeEncrypted = EncryptionService.encryptData(String(invoiceType));
    this._sessionStorageService.setItem(SessionStorageKey.SELECTED_BULK_UPLOAD_FILE_INVOICE, id);
    this._sessionStorageService.setItem(SessionStorageKey.SELECTED_BULK_UPLOAD_FILE_INVOICE_TYPE, invoiceTypeEncrypted);
    this.bulkInvoiceType = invoiceType;
    this.configureList = getTree();
    this.applySelections(this.appConfig.filterPage.tree);
    this.fetchMasterData();
    this.getInvoiceInboxData();
  }

  getInvoiceInboxData() {
    if (!this.selectedBulkFile) return;
    let params = `?fileId=${this.selectedBulkFile}&page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;
    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;
    if (this.appConfig.filterPage.search?.length) {
      params += `&search=${this.appConfig.filterPage.search}`;
    }
    if (this.appConfig.filterPage.filterSearch?.length) {
      params += `&${this.appConfig.filterPage.filterSearch}`;
    }
    this._invoiceService.getInvoiceInboxBulkData(params).subscribe({
      next: (res) => {
        this.listData = res.data;
        this.filteredData = [...this.listData];
        this.appConfig.filterPage.totalRecords = res.totalCount;
        this.bulkUpdateDialog = false;
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  onDownload() {
    let filePath = '';
    switch (this.invoiceType) {
      case EBulkInvoiceSampleType.WITHOUT_JOURNAL_ITEM:
        filePath = 'assets/accomation/bulk-upload/invoice/Bulk_Upload_Sample_WithoutJournal_Item.xlsx';
        break;
      case EBulkInvoiceSampleType.WITH_ITEM:
        filePath = 'assets/accomation/bulk-upload/invoice/Bulk_Upload_Sample_With_Item.xlsx';
        break;

      default:
        return;
    }
    const link = document.createElement('a');
    link.href = filePath;
    link.click();
    this.showDownloadDialog = false;
  }
  onUploadDialogClose() {
    this.showBulkUploadDialog = false;
    this.getFiles();
    this.getInvoiceInboxData();
  }

  getFiles() {
    this._bulkUploadService
      .getUploadList(EModuleType.INVOICE)
      .pipe(
        switchMap((res) => {
          this.bulkFileList = res.data;
          const fileId = this._sessionStorageService.getItem(SessionStorageKey.SELECTED_BULK_UPLOAD_FILE_INVOICE);
          const invoiceType = this._sessionStorageService.getItem(SessionStorageKey.SELECTED_BULK_UPLOAD_FILE_INVOICE_TYPE);
          if (fileId && invoiceType) {
            const decryptedId = +EncryptionService.decryptData(fileId);
            const decryptedInvoiceType = +EncryptionService.decryptData(invoiceType);
            this.selectedBulkFile = decryptedId;
            this.bulkInvoiceType = decryptedInvoiceType;
            this.getInvoiceInboxData();
          }
          return EMPTY;
        }),
        catchError((error) => {
          this._messageHandlerService.handleError(error);
          return EMPTY;
        })
      )
      .subscribe();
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

  onRowEditSave() {
    if (this._formService.isFormValid(this._messageService)) {
      let value = this._formService.buildPayload();
      this._invoiceService.updateBulkInvoice(value).subscribe({
        next: (res) => {
          if (res.statusCode == 200) {
            this._messageService.add({ severity: 'success', summary: 'Successful', detail: res.message, life: 3000 });
            if (this.editedRow) {
              this.onRowEditCancel(this.editedRow);
            }
          } else {
            this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Invoice update unsuccessful', life: 3000 });
          }
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      markFormGroupTouched(this._formService.bulkUploadForm);
    }
  }

  onRowEditCancel(row: IBulkInvoice) {
    this._formService.clearForm();
    this.isEditColumn = false;
    this.editedRow = null;
    this.dt.cancelRowEdit(row);
    this.getInvoiceInboxData();
  }

  onRowEditInit(invoice: IBulkInvoice) {
    if (this.isEditColumn) {
      this._messageHandlerService.handleError({
        error: { message: 'You have unsaved changes. Please save the edited transaction before proceeding.' }
      });
      return;
    }
    this._formService.patchFormValue(invoice);
    this.isEditColumn = true;
    this.editedRow = invoice;
    const voucherTypeGUID = invoice.voucherTypeGUID;
    const voucherSerial = invoice.voucherNumberSerial;

    const matchedType = this.voucherTypeData.find((e) => e.guid.toLowerCase() === (voucherTypeGUID || '').toLowerCase());

    if (matchedType) {
      this.onVoucherTypeChange(matchedType, false, voucherSerial);
    }
  }

  onSearchOptionSelected(event: ILedger, type: string) {
    const stateCode = event?.gstin?.slice(0, 2);
    const ledgerState = event?.state?.toLocaleLowerCase() || null;
    const state = stateCode || ledgerState ? this.stateData.find((e) => e.stateCode == stateCode || e.name.toLocaleLowerCase() === ledgerState) : null;
    switch (type) {
      case 'billTo':
        this._formService.bulkUploadForm.patchValue({
          partyName: event?.mailingName || event?.ledger,
          partyGSTIN: event?.gstin,
          partyContactNo: null,
          partyEmail: null,
          partyAdd1: event?.addressLine1,
          partyAdd2: event?.addressLine2,
          partyCity: null,

          partyPin: event?.pinCode,
          partyStateId: state?.id || null,
          partyPAN: event?.gstin?.slice(2, 12)
        });
        break;
      case 'shipTo':
        this._formService.bulkUploadForm.patchValue({
          shipToName: event?.mailingName || event?.ledger,
          shipToGSTIN: event?.gstin,
          shipToContactNo: null,
          shipToEmail: null,
          shipToAdd1: event?.addressLine1,
          shipToAdd2: event?.addressLine2,
          shipToCity: null,
          shipToPin: event?.pinCode,
          shipToStateId: state?.id || null,
          shipToPAN: event?.gstin?.slice(2, 12)
        });
        break;
      default:
        break;
    }
  }

  onVoucherTypeChange(tEntity: IVoucherTypeModel | undefined, isChanged: boolean, voucherSerial?: string | null) {
    this._formService.getFormControl('voucherTypeGUID').setValue(tEntity?.guid || null);
    this.voucherNumberSerialData = tEntity?.voucherNumberSeries ?? [];

    if (this.voucherNumberSerialData?.length === 1) {
      this._formService.getFormControl('voucherNumberSerial').setValue(this.voucherNumberSerialData[0]?.name || null);
      this.onVoucherNumberSerialChange(this.voucherNumberSerialData[0]?.name || '');
    } else {
      if (voucherSerial && tEntity?.voucherNumberSeries.some((x) => x.name === voucherSerial)) {
        this._formService.getFormControl('voucherNumberSerial').setValue(voucherSerial);
      } else {
        this._formService.getFormControl('voucherNumberSerial').setValue(null);
        this.clearBillFromFields();
      }
    }

    if (isChanged && voucherSerial) {
      this.onVoucherNumberSerialChange(voucherSerial);
    }
  }

  onVoucherNumberSerialChange(voucherSeries: string) {
    const voucherTypeGUID = this._formService.getFormControl('voucherTypeGUID').value;
    const originalVoucherSerial = this._formService.getFormControl('voucherNumberSerialOriginal').value;
    const billNoOriginal = this._formService.getFormControl('billNoOriginal').value;
    const invoiceNoOrigianl = this._formService.getFormControl('invoiceNoOriginal').value;
    if (!voucherTypeGUID || !voucherSeries) {
      this.clearBillFromFields();
      return;
    }

    const seriesInfo = this.invoiceSetupSeries.find((e) => e.voucherSeries === voucherSeries && e.voucherTypeGUID === voucherTypeGUID);

    const baseFields: (keyof IBulkInvoice)[] = ['companyEmail', 'companyContactNo', 'companyAdd1', 'companyAdd2', 'companyCity', 'companyPin', 'companyPAN', 'companyStateId'];
    const gstFields: (keyof IBulkInvoice)[] = ['companyGstRegistration', 'companyGstRegistrationGUID', 'companyGSTIN'];

    if (seriesInfo) {
      const baseValues = [
        seriesInfo.email || null,
        seriesInfo.phoneNo || null,
        seriesInfo.address1 || null,
        seriesInfo.address2 || null,
        seriesInfo.city || null,
        seriesInfo.pinCode || null,
        (seriesInfo.companyGSTIN || '').slice(2, 12) || null,
        seriesInfo.companyStateId || null
      ];

      baseFields.forEach((field, i) => {
        this._formService.getFormControl(field).setValue(baseValues[i]);
      });

      if (seriesInfo.gstRegistration) {
        const gstValues = [seriesInfo.gstRegistration || null, seriesInfo.gstRegistrationGUID || null, seriesInfo.companyGSTIN || null];

        gstFields.forEach((field, i) => {
          this._formService.getFormControl(field).setValue(gstValues[i]);
        });

        this._formService.toggleFields(['companyGstRegistration', 'companyGstRegistrationGUID'], false, false);
      } else {
        gstFields.forEach((field) => this._formService.getFormControl(field).setValue(null));
        this._formService.toggleFields(['companyGstRegistration', 'companyGstRegistrationGUID'], true, false);
      }
    } else {
      this.clearBillFromFields();
    }
    if (originalVoucherSerial && voucherSeries == originalVoucherSerial) {
      this._formService.getFormControl('billNo').setValue(billNoOriginal);
      this._formService.getFormControl('invoiceNo').setValue(invoiceNoOrigianl);
      return;
    }
    if (voucherTypeGUID && voucherSeries) {
      const numberSerial = this.voucherNumberSerialData?.find((e) => e.name === voucherSeries);
      if (numberSerial) {
        this._invoiceService
          .getBillNoSequence({
            voucherNumberSerial: numberSerial.name,
            voucherTypeGUID
          })
          .subscribe({
            next: (res) => {
              const nextBillNo = res.data.nextBillNo === 1 ? +numberSerial.beginningNumber || 1 : res.data.nextBillNo;
              this._formService.getFormControl('billNo').setValue(nextBillNo);
              this._formService.getFormControl('invoiceNo').setValue(nextBillNo);
              this.onUpdatePrefixSuffix(numberSerial);
            },
            error: (err) => this._messageHandlerService.handleError(err)
          });
      }
    }
  }

  private clearBillFromFields() {
    const allFields: (keyof IBulkInvoice)[] = [
      'companyEmail',
      'companyContactNo',
      'companyAdd1',
      'companyAdd2',
      'companyCity',
      'companyPin',
      'companyPAN',
      'companyGstRegistration',
      'companyGstRegistrationGUID',
      'companyGSTIN',
      'companyStateId'
    ];

    allFields.forEach((field) => this._formService.getFormControl(field).setValue(null));
    this._formService.toggleFields(['companyGstRegistration', 'companyGstRegistrationGUID'], true, false);
  }

  onUpdatePrefixSuffix(numberSeries: IVoucherNumberSerialModel) {
    const billNo = this._formService.getFormControl('billNo');
    let invoiceNo = '';
    if (numberSeries.prefixList?.[0]?.name) {
      invoiceNo += numberSeries.prefixList[0].name;
    }
    invoiceNo += billNo.value;
    if (numberSeries.suffixList?.[0]?.name) {
      invoiceNo += numberSeries.suffixList[0].name;
    }
    this._formService.getFormControl('invoiceNo').setValue(invoiceNo);
  }

  onGstRegistrationChange(tEntity: IGstRegistrationModel) {
    this._formService.getFormControl('companyGSTIN').setValue(tEntity?.gstNumber || null);
    this._formService.getFormControl('companyPAN').setValue(tEntity?.gstNumber?.slice(2, 12) || null);

    this.onCompanyGstChange(tEntity?.gstNumber);
  }

  onCompanyGstChange(event: string) {
    const state = this.stateData.find((x) => x.stateCode === event?.slice(0, 2));
    this._formService.bulkUploadForm.controls.companyStateId.setValue(state?.id as number);
  }

  onPreviewInvoice(invoice: IBulkInvoice) {
    this._formService.patchFormValue(invoice);
    if (!this._formService.isFormValid(this._messageService)) {
      this._messageHandlerService.handleWarning('invalid form');
      this._formService.clearForm();
      return;
    }
    this._invoiceService.updateBulkInvoice(this._formService.buildPayload()).subscribe({
      next: ({ statusCode, data }) => {
        if (statusCode !== 200) return;
        this.responseData = data;
        this.invoiceId = data.id;
        this._formService.clearForm();
        this.previewInvoiceType.reset();
        this.responseData?.eInvoiceId ? (this.onPreview(''), (this.previewDisplayEInvoice = true)) : (this.previewDisplay = true);
      },
      error: (err) => this._messageHandlerService.handleError(err)
    });
  }

  onPreview(fileType: string) {
    if (this.invoiceId) {
      this._invoiceService.downloadInvoiceById(this.invoiceId, fileType).subscribe({
        next: (response: any) => {
          this.showFileInIframe(response);
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    }
  }

  private showFileInIframe(response: any) {
    const file = new Blob([response], { type: 'application/pdf' });
    this.fileURL = this.sanitizer.bypassSecurityTrustResourceUrl(URL.createObjectURL(file));
  }

  onCloseInvoicePreview() {
    this.previewInvoiceType.reset();
    this.fileURL = null;
    this.invoiceId = null;
  }

  onCheckboxChange() {
    this.previewDisplayEInvoice = true;
    this.onPreview(this.previewInvoiceType.value);
    this.previewDisplay = false;
  }

  filter() {
    this.filterDialog = true;
    this.appConfig.filterForm = this._fb.group({
      searchInvoiceNumber: [this.appConfig.filterForm.value.searchInvoiceNumber || null],
      searchInvoiceDateFrom: [this.appConfig.filterForm.value.searchInvoiceDateFrom || null],
      searchInvoiceDateTo: [this.appConfig.filterForm.value.searchInvoiceDateTo || null],
      invoiceDate: [this.appConfig.filterForm.value.invoiceDate || null],
      searchFromBaseTotal: [this.appConfig.filterForm.value.searchFromBaseTotal || null],
      searchToBaseTotal: [this.appConfig.filterForm.value.searchToBaseTotal || null],
      searchFromSubTotal: [this.appConfig.filterForm.value.searchFromSubTotal || null],
      searchToSubTotal: [this.appConfig.filterForm.value.searchToSubTotal || null],
      searchPartyName: [this.appConfig.filterForm.value.searchPartyName || null]
    });
  }

  patchDate() {
    const invoiceDate = this.appConfig.filterForm.controls['invoiceDate'].value;
    this.appConfig.filterForm.patchValue({
      searchInvoiceDateFrom: invoiceDate?.[0] ? moment(invoiceDate[0]).format('YYYY-MM-DD HH:mm:ss') : null,
      searchInvoiceDateTo: invoiceDate?.[1] ? moment(invoiceDate[1]).format('YYYY-MM-DD HH:mm:ss') : null
    });
  }

  getFormControls(controlName: string): FormControl {
    return this.appConfig.filterForm.get(controlName) as FormControl;
  }
  onFilterFormSubmit() {
    const formData = {
      ...this.appConfig.filterForm.value,
      searchInvoiceFromDate: this.appConfig.filterForm.value.searchInvoiceDateFrom
        ? moment(this.appConfig.filterForm.value.searchInvoiceDateFrom).format('YYYY-MM-DD HH:mm:ss')
        : null,
      searchInvoiceToDate: this.appConfig.filterForm.value.searchInvoiceDateTo ? moment(this.appConfig.filterForm.value.searchInvoiceDateTo).format('YYYY-MM-DD HH:mm:ss') : null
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
    this.getInvoiceInboxData();
  }

  handleBulkUpdate() {
    this.bulkUpdateDialog = false;
    this.selectedRows = [];
    this.getInvoiceInboxData();
  }

  downloadMultiple() {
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
    this.previewInvoiceType.reset();
    this.selectInvoiceMode = true;
  }

  onInvoiceChange() {
    this.downloadInvoiceZip(this.previewInvoiceType.value);
    this.selectInvoiceMode = false;
  }

  downloadInvoiceZip(fileType: string) {
    if (this.selectedRows.length) {
      const invoices = this.selectedRows.map((x) => ({ id: x.id, name: x.partyName, invoiceNumber: x.invoiceNo }));

      from(invoices)
        .pipe(
          mergeMap(
            ({ id, name, invoiceNumber }) =>
              this._invoiceService.downloadInvoiceById(id, fileType).pipe(
                map((response) => ({
                  id,
                  name: `${name}.pdf`,
                  invoiceNumber,
                  blob: response
                })),
                catchError((error) => {
                  this._messageHandlerService.handleError(error);
                  return of(null);
                })
              ),
            5
          ),
          toArray()
        )
        .subscribe({
          next: (results) => {
            const files = results.filter((x) => x !== null);
            this._zipService.downloadZipFromBlobs(files, 'invoiceDocuments.zip');
          },
          error: (error) => this._messageHandlerService.handleError(error)
        });
    }
  }

  convertInvoiceIntoSale(invoice: IBulkInvoice) {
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

  goToSaleInvoice(invoice: IBulkInvoice) {
    if (invoice.saleId) {
      this._router.navigate([`/sales/sales-transaction/${invoice.saleId}`]);
    }
  }
}

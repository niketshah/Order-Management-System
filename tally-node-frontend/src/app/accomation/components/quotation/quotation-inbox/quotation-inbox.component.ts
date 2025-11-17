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
import { DatePipe } from '@angular/common';
import { ECommentType, EQuotationStatus, IResponsePayload } from '../../../../shared/models/common.model';
import { ChatDialogComponent } from '../../common/chat-dialog/chat-dialog.component';
import { forkJoin, Observable, Subject } from 'rxjs';
import { ChatConfig } from '../../../../shared/services/shared.service';
import { EConfigTableName, IConfigureListModel } from '../../../../shared/models/configure.model';
import { ConfirmationService, MessageService } from 'primeng/api';
import { CompanyService } from '../../../services/company.service';
import { ActivatedRoute, Router } from '@angular/router';
import { ConfigureService } from '../../../services/configure.service';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { Store } from '@ngrx/store';
import { PermissionService } from '../../../services/permission.service';
import { ExportDataService } from '../../../../shared/services/export-data.service';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../../shared/models/permission.model';
import saveAs from 'file-saver';
import { InputTextModule } from 'primeng/inputtext';
import { TooltipModule } from 'primeng/tooltip';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { StatusComponent } from '../../../../shared/components/status/status.component';
import { ZipService } from '../../../../shared/services/zip.service';
import moment from 'moment';
import { FirebaseUtilityService } from '../../../../shared/utilities/firebase.utility.service';
import { EFirebaseAnalyticEvent } from '../../../../shared/models/firebase.model';
import { SearchComponent } from '../../../../shared/components/search/search.component';
import { CommonService } from '../../../services/common.service';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { QuotationService } from '../../../services/quotation.service';
import { IQuotations } from '../../../../shared/models/quotation.model';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';
import { ILookupMasterDataModel } from '../../../../shared/models/lookupMasterData.model';
import { QuotationSetupPopupComponent } from '../quotation-setup-popup/quotation-setup-popup.component';
import { previewBlob } from '../../../../shared/utilities/general';
import { FormatDecimalPipe } from '../../../../shared/pipes/format-decimal.pipe';

@Component({
  selector: 'app-quotation-inbox',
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
    ReactiveFormsModule,
    ChatDialogComponent,
    ButtonComponent,
    StatusComponent,
    SearchComponent,
    FormsModule,
    ToggleSwitchModule,
    InputSelectComponent,
    QuotationSetupPopupComponent,
    FormatDecimalPipe
  ],
  templateUrl: './quotation-inbox.component.html',
  styleUrl: './quotation-inbox.component.scss',
  providers: [QuotationService]
})
export class QuotationInboxComponent {
  private readonly destroy$ = new Subject<void>();

  _store = inject(Store);
  _router = inject(Router);
  _fb = inject(FormBuilder);
  _quotationService = inject(QuotationService);
  _commonService = inject(CommonService);
  _messageService = inject(MessageService);
  _companyService = inject(CompanyService);
  _activatedRoute = inject(ActivatedRoute);
  _configureService = inject(ConfigureService);
  _permissionService = inject(PermissionService);
  _exportDataService = inject(ExportDataService);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);
  _zipService = inject(ZipService);
  _firebaseUtilityService = inject(FirebaseUtilityService);
  _confirmationService = inject(ConfirmationService);

  @ViewChild('op') op!: Popover;
  @ViewChild('dt') dt!: Table;

  appConfig = new AppConfig(this._fb);
  buttonType = EButtonType;

  listData: IQuotations[] = [];
  filteredData: IQuotations[] = [];
  selectedRows: IQuotations[] = [];
  processStatusData: ILookupMasterDataModel[] = Object.values(EQuotationStatus).map((e, i) => ({
    actualValue: e,
    displayName: e,
    displayOrder: i + 1,
    displayValue: e,
    type: null as any
  }));
  filterDialog: boolean = false;
  isFilterApplied: boolean = false;
  configureDialog: boolean = false;
  isQuotationSetupDialog: boolean = false;
  first: number = 0;

  popUpInfo: { selectedQuotation: IQuotations | null; popupType: 'info' | 'error' | null } = {
    selectedQuotation: null,
    popupType: null
  };

  previewDisplay: boolean = false;

  chatConfig: ChatConfig = {
    display: false,
    entityName: '',
    id: '',
    type: ''
  };

  tableName: EConfigTableName = EConfigTableName.QUOTATION_INBOX;

  configureList = [
    { name: 'Sub Total', value: 'subTotal' },
    { name: 'GST', value: 'gstSubTotal' }
  ];

  constructor() {
    this._firebaseUtilityService.logCustomEvents(EFirebaseAnalyticEvent.QUOTATION_INBOX_LIST);
    this.fetchPermission();
    this.getTableConfigAndInboxData();
  }

  ngOnInit(): void {}

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionAddOrUpload = this._permissionService.hasPermission(permissions.permissions, 'Quotation Inbox', 'Add');
    this.appConfig.permissionEdit = this._permissionService.hasPermission(permissions.permissions, 'Quotation Inbox', 'Edit');
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permissions.permissions, 'Quotation Inbox', 'Enable');
    this.appConfig.permissionDelete = this._permissionService.hasPermission(permissions.permissions, 'Quotation Inbox', 'Delete');
    this.appConfig.permissionDownload = this._permissionService.hasPermission(permissions.permissions, 'Quotation Inbox', 'Download');
  }

  getTableConfigAndInboxData() {
    const userId = this._localStorageService.getUserId();
    let params = `?tableName=${this.tableName}&userId=${userId}`;
    this._configureService.getTableConfig(params).subscribe({
      next: (res) => {
        if (res.data) {
          this.applySelections(res.data);
        } else {
          this.getQuotationInboxData();
        }
      }
    });
  }

  getQuotationInboxData() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;
    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    if (this.appConfig.filterPage.filterSearch) params += `&${this.appConfig.filterPage.filterSearch}`;

    if (this.appConfig.filterPage.exportData) params += `&exportData=true&exportFileType=${this.appConfig.filterPage.exportFileType}`;

    this._quotationService.getQuotationInboxData(params).subscribe({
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
    this.appConfig.filterPage.filterSearch = `searchPartyName=${event?.trim()?.toLowerCase() || ''}`;
    this.getQuotationInboxData();
  }

  exportData(type: 'csv' | 'xlsx') {
    const keys: string[] = ['quotationNo', 'quotationDate', 'partyName', 'baseTotal', 'subTotal', 'CGST', 'SGST', 'IGST', 'grandTotal', 'processStatus', 'displayName'];
    const keyName: string[] = ['Quotation No', 'Quotation Date', 'Party Name', 'Base Total', 'Sub Total', 'CGST', 'SGST', 'IGST', 'Grand Total', 'Process Status', 'Created By'];
    const fileName = 'Quotation Inbox';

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
      searchQuotationFromDate: this.appConfig.filterForm.value.searchQuotationFromDate
        ? moment(this.appConfig.filterForm.value.searchQuotationFromDate).format('YYYY-MM-DD HH:mm:ss')
        : null,
      searchQuotationToDate: this.appConfig.filterForm.value.searchQuotationToDate
        ? moment(this.appConfig.filterForm.value.searchQuotationToDate).format('YYYY-MM-DD HH:mm:ss')
        : null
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
    this.getQuotationInboxData();
  }
  filter() {
    this.filterDialog = true;
    this.appConfig.filterForm = this._fb.group({
      searchQuotationNumber: [this.appConfig.filterForm.value.searchQuotationNumber || ''],
      searchQuotationFromDate: [this.appConfig.filterForm.value.searchQuotationFromDate || ''],
      searchQuotationToDate: [this.appConfig.filterForm.value.searchQuotationToDate || ''],
      searchPartyName: [this.appConfig.filterForm.value.searchPartyName || ''],
      searchFromBaseTotal: [this.appConfig.filterForm.value.searchFromBaseTotal || null],
      searchToBaseTotal: [this.appConfig.filterForm.value.searchToBaseTotal || null],
      searchFromSubTotal: [this.appConfig.filterForm.value.searchFromSubTotal || null],
      searchToSubTotal: [this.appConfig.filterForm.value.searchToSubTotal || null],
      processStatus: [this.appConfig.filterForm.value.processStatus || null]
    });
  }

  fieldContainsValue(value: string): boolean {
    return this.appConfig.filterPage.fields.some((field) => field.value === value);
  }
  onPageChange(event: TablePageEvent) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getQuotationInboxData();
  }
  onSort(event: { field: string; order: number }) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';

    this.getQuotationInboxData();
  }

  onDocumentData(quotation: IQuotations) {
    this._router.navigate([`/quotation/quotation-transaction/${quotation.id}`]);
  }

  addQuotationManually() {
    this._router.navigate(['/quotation/quotation-transaction']);
  }

  getFormControls(controlName: string): FormControl {
    return this.appConfig.filterForm.get(controlName) as FormControl;
  }
  applySelections(selectedData: IConfigureListModel[]) {
    this.appConfig.filterPage.fields = selectedData;
    this.getQuotationInboxData();
  }

  // chat dialog open
  chat(item: IQuotations) {
    this.chatConfig = {
      display: true,
      entityName: 'originalQuotationId',
      id: item.originalQuotationId,
      type: ECommentType.QUOTATION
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

    this._quotationService.deleteQuotation(body).subscribe({
      next: (response) => {
        this.calculateAndGetInboxData(this.selectedRows);
        this._messageHandlerService.handleSuccess(response.message);
        this.selectedRows = [];
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  download(response: IResponsePayload<IQuotations[]>) {
    this.appConfig.filterPage.exportData = false;
    const blob = new Blob([JSON.stringify(response.data)], {
      type: 'application/octet-stream'
    });
    if (this.appConfig.filterPage.exportFileType === 'csv') {
      saveAs(blob, 'quotation_data.csv');
    } else {
      saveAs(blob, 'quotation_data.xlsx');
    }
  }

  showPopover(event: MouseEvent | KeyboardEvent, quotation: IQuotations, popupType: 'info' | 'error') {
    if (this.popUpInfo?.popupType === popupType && this.popUpInfo?.selectedQuotation?.id === quotation.id) {
      this.op.hide();
      this.popUpInfo.popupType = null;
      this.popUpInfo.selectedQuotation = null;
    } else {
      this.popUpInfo.popupType = popupType;
      this.popUpInfo.selectedQuotation = quotation;
      this.op.show(event);

      if (this.op.container) {
        this.op.align();
      }
    }
  }

  hidePopover() {
    this.op.hide();
  }

  cloneQuotation(quotation: IQuotations) {
    if (!quotation?.id) return;
    this._confirmationService.confirm({
      message: `Are you sure you want to clone this quotation?`,
      header: 'Confirmation',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this._quotationService.cloneQuotation(quotation.id).subscribe({
          next: (res) => {
            this._messageHandlerService.handleSuccess(res.message);
            this.getQuotationInboxData();
          },
          error: (err) => {
            this._messageHandlerService.handleError(err);
          }
        });
      },
      reject: () => {}
    });
  }

  calculateAndGetInboxData(recordsToUpdate: IQuotations[]) {
    const remainingRecords = this.appConfig.filterPage.totalRecords - recordsToUpdate.length;
    const totalPages = Math.ceil(remainingRecords / this.appConfig.filterPage.limit) || 1;
    const newPage = this.appConfig.filterPage.page > totalPages ? totalPages : this.appConfig.filterPage.page;
    const newFirst = (newPage - 1) * this.appConfig.filterPage.limit;

    this.first = newFirst;
    this.appConfig.filterPage.page = newPage;

    this.getQuotationInboxData();
  }

  convertQuotationToInvoice(quotation: IQuotations) {
    this._confirmationService.confirm({
      message: `Are you sure you want to convert this quotation to invoice?`,
      header: 'Confirmation',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this._quotationService.convertQuotationToInvoice(quotation.id).subscribe({
          next: (response) => {
            this._messageHandlerService.handleSuccess(response.message);
            this.getQuotationInboxData();
          },
          error: (err) => {
            this._messageHandlerService.handleError(err);
          }
        });
      },
      reject: () => {}
    });
  }

  goToInvoice(quotation: IQuotations) {
    if (quotation.invoiceId) {
      this._router.navigate([`/invoice/invoice-transaction/${quotation.invoiceId}`]);
    }
  }

  previewQuotation(quotation: IQuotations) {
    if (quotation.id) {
      this._quotationService.downloadQuotation(quotation.id).subscribe({
        next: (response) => {
          previewBlob(response);
          this.getQuotationInboxData();
        },
        error: (err) => {
          this._messageHandlerService.handleError(err);
        }
      });
    }
  }

  multipleDownload() {
    if (this.selectedRows.length === 0) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, select at least one record' } });
      return;
    }

    const observables: Observable<Blob>[] = [];
    this.selectedRows.forEach((e) => {
      observables.push(this._quotationService.downloadQuotation(e.id));
    });
    forkJoin(observables).subscribe({
      next: (response) => {
        const files = response.map((x, i) => ({
          blob: x,
          name: '.pdf',
          id: this.selectedRows[i]?.id,
          invoiceNumber: this.selectedRows[i]?.quotationNo
        }));
        this._zipService.downloadZipFromBlobs(files, 'quotations');
      },
      error: (err) => {
        this._messageHandlerService.handleError(err);
      }
    });
  }

  multipleConvertQuotationToInvoice() {
    if (this.selectedRows.length === 0) {
      this._messageHandlerService.handleError({ error: { message: 'Kindly, select at least one record' } });
      return;
    }

    if (this.selectedRows.some((e) => !!e.invoiceId)) {
      this._messageHandlerService.handleError({
        error: {
          message: 'Kindly, select only quotations that are NOT already converted to Invoice.'
        }
      });
      return;
    }

    const conversions: Observable<IResponsePayload<undefined>>[] = this.selectedRows.map((q) => this._quotationService.convertQuotationToInvoice(q.id));

    forkJoin(conversions).subscribe({
      next: (responses) => {
        this._messageHandlerService.handleSuccess('Selected quotations converted to Invoice successfully.');
        this.getQuotationInboxData();
        this.selectedRows = [];
      },
      error: (err) => {
        this._messageHandlerService.handleError(err);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

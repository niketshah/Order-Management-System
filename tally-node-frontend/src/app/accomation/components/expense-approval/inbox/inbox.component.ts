import { Component, Inject, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { FormBuilder, FormControl, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Store } from '@ngrx/store';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../../shared/models/permission.model';
import { PermissionService } from '../../../services/permission.service';
import { ECommentType, EEventRefName, EExpenseApprovalProcessStatus, EInvoiceStatus, ERoleModules, ERoleOperations, ModalData } from '../../../../shared/models/common.model';
import { ToolbarModule } from 'primeng/toolbar';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { SearchComponent } from '../../../../shared/components/search/search.component';
import { Router } from '@angular/router';
import { ICreateExpenseApprovalForm, IExpenseApprovals } from '../../../../shared/models/expenseApproval.model';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { ExpenseApprovalService } from '../../../services/expense-approval.service';
import { saveAs } from 'file-saver';
import { ZipService } from '../../../../shared/services/zip.service';
import moment from 'moment';
import { Table, TableModule, TablePageEvent } from 'primeng/table';
import { DatePipe } from '@angular/common';
import { FormatDecimalPipe } from '../../../../shared/pipes/format-decimal.pipe';
import { StatusComponent } from '../../../../shared/components/status/status.component';
import { ShowAfterPipe } from '../../../../shared/pipes/show-after.pipe';
import { AccomationOcrService } from '../../../services/accomation-ocr.service';
import { Popover, PopoverModule } from 'primeng/popover';
import { ChatConfig } from '../../../../shared/services/shared.service';
import { DialogModule } from 'primeng/dialog';
import { UploadInvoiceComponent } from '../../common/upload-invoice/upload-invoice.component';
import { ExpenseApprovalTransactionComponent } from '../expense-approval-transaction/expense-approval-transaction.component';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { ChatDialogComponent } from '../../common/chat-dialog/chat-dialog.component';
import { CategoryService } from '../../../services/category.service';
import { ICategory } from '../../../../shared/models/category.model';
import { TableInputComponent } from '../../../../shared/components/table-input/table-input.component';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';
import { TextareaModule } from 'primeng/textarea';
import { ConfigureService } from '../../../services/configure.service';
import { EConfigTableName, IConfigureListModel } from '../../../../shared/models/configure.model';
import { ConfigureDialogComponent } from '../../../../shared/components/configure-dialog/configure-dialog.component';
import { ListAccountDataModel } from '../../../../shared/models/accountant.model';
import { ManageUsersService } from '../../../services/manage-users.service';
import { SessionStorageService } from '../../../../shared/services/session-storage.service';
import { SessionStorageKey } from '../../../../shared/constant/sessionStorageKey.constant';
import { EventListButtonComponent } from '../../../../shared/components/event-list-button/event-list-button.component';

@Component({
  selector: 'app-inbox',
  imports: [
    ToolbarModule,
    ReactiveFormsModule,
    ButtonComponent,
    TableModule,
    DatePipe,
    FormatDecimalPipe,
    StatusComponent,
    ShowAfterPipe,
    PopoverModule,
    DialogModule,
    UploadInvoiceComponent,
    ExpenseApprovalTransactionComponent,
    InputComponent,
    ChatDialogComponent,
    TableInputComponent,
    InputSelectComponent,
    TextareaModule,
    FormsModule,
    ConfigureDialogComponent,
    EventListButtonComponent
  ],
  templateUrl: './inbox.component.html',
  styleUrl: './inbox.component.scss'
})
export class InboxComponent implements OnInit {
  @ViewChild('op') op!: Popover;
  @ViewChild('dt') dt!: Table;

  _fb = inject(FormBuilder);
  _store = inject(Store);
  _router = inject(Router);
  _zipService = inject(ZipService);
  _sanitizer = inject(DomSanitizer);
  _categoryServices = inject(CategoryService);
  _configureService = inject(ConfigureService);
  _permissionService = inject(PermissionService);
  _manageUserService = inject(ManageUsersService);
  _localStorageService = inject(LocalStorageService);
  _accomationOcrService = inject(AccomationOcrService);
  _sessionStorageService = inject(SessionStorageService);
  _messageHandlerService = inject(MessageHandlerService);
  _expenseApprovalService = inject(ExpenseApprovalService);

  appConfig = new AppConfig(this._fb);
  buttonType = EButtonType;

  filterDialog: boolean = false;
  isEditColumn: boolean = false;
  previewDisplay: boolean = false;
  isFilterApplied: boolean = false;
  configureDialog: boolean = false;
  showUploadDialog: boolean = false;

  editedRow: IExpenseApprovals | null = null;
  expenseApprovalProcessStatus = EExpenseApprovalProcessStatus;

  categories: ICategory[] = [];
  listData: IExpenseApprovals[] = [];
  filteredData: IExpenseApprovals[] = [];
  selectedRows: IExpenseApprovals[] = [];

  remarks!: string;
  imageUrl!: string;
  first: number = 0;
  pdfUrl!: SafeResourceUrl;
  previewType!: 'image' | 'pdf' | '';
  tableName = EConfigTableName;

  popUpInfo: { selectedExpenseApproval: IExpenseApprovals | null; popupType: 'info' | 'error' | 'approvedBy' | null } = {
    selectedExpenseApproval: null,
    popupType: null
  };

  expenseApprovalForm = this._fb.group<ICreateExpenseApprovalForm>({
    id: this._fb.control(null),
    categoryId: this._fb.control(null, Validators.required),
    invoiceDate: this._fb.control(null, Validators.required),
    partyName: this._fb.control(null, Validators.required),
    invoiceAmount: this._fb.control(0, Validators.required),
    file: this._fb.control(null)
  });

  chatConfig: ChatConfig = {
    display: false,
    entityName: '',
    id: '',
    type: ''
  };

  modalData: ModalData<IExpenseApprovals> = {
    showModal: false,
    mode: 'add',
    editInfo: undefined,
    modalHeader: 'Add Expense'
  };

  modalRemarks: ModalData<{ expense: IExpenseApprovals; status: EExpenseApprovalProcessStatus }> = {
    showModal: false,
    mode: 'add',
    editInfo: undefined,
    modalHeader: 'Remarks'
  };
  expenseApprovalUsers: ListAccountDataModel[] = [];
  categoryData: ICategory[] = [];

  eventRefName = EEventRefName;

  categoryFilterData: { name: string; value: string }[] = [
    { name: 'Assign Category', value: 'assignCategory' },
    { name: 'Non Assign Category', value: 'nonAssignCategory' },
    { name: 'Pending Approvals', value: 'pendingApprovals' },
    { name: 'Approved Approvals', value: 'approvedApprovals' },
    { name: 'Rejected Approvals', value: 'rejectedApprovals' }
  ];

  configureList = [
    { name: 'Category', value: 'category' },
    { name: 'Approve / Reject', value: 'approveRejectBy' },
    { name: 'Pending Approval', value: 'pendingApproval' },
    { name: 'Status', value: 'status' },
    { name: 'Chat', value: 'chat' }
  ];

  ngOnInit(): void {
    this.loadMaster();
    this.loadCategory();
    this.fetchPermission();
    this.loadApproverUser();
    this.initTableFilterForm();
    this.fetchConfigureSetting();
    this.getExpenseApprovalData();
  }

  initTableFilterForm() {
    this.appConfig.filterForm = this._fb.group({
      categoryFilters: [this.appConfig.filterForm.value.categoryFilters],
      categoryIds: [this.appConfig.filterForm.value.categoryIds],
      approverIds: [this.appConfig.filterForm.value.approverIds],
      searchPartyName: [this.appConfig.filterForm.value.searchPartyName],
      searchInvoiceNumber: [this.appConfig.filterForm.value.searchInvoiceNumber || ''],
      searchInvoiceFromDate: [this.appConfig.filterForm.value.searchInvoiceFromDate || ''],
      searchInvoiceToDate: [this.appConfig.filterForm.value.searchInvoiceToDate || ''],
      searchFromInvoiceAmount: [this.appConfig.filterForm.value.searchFromInvoiceAmount ?? null],
      searchToInvoiceAmount: [this.appConfig.filterForm.value.searchToInvoiceAmount ?? null]
    });
  }

  configureFilter() {
    const categoryId = this._sessionStorageService.getItem(SessionStorageKey.EXPENSE_CATEGORY_ID);
    const expenseStatus = this._sessionStorageService.getItem(SessionStorageKey.EXPENSE_APPROVAL_INVOICE_STATUS);
    if (categoryId && expenseStatus) {
      this.appConfig.filterForm.get('categoryFilters')?.setValue([expenseStatus]);
      this.appConfig.filterForm.get('categoryIds')?.setValue([categoryId]);

      this.onFilterFormSubmit();
      setTimeout(() => {
        this._sessionStorageService.clear();
      }, 300);
    }
  }

  fetchConfigureSetting() {
    const userId = this._localStorageService.getUserId();
    let params = `?tableName=${EConfigTableName.EXPENSE_APPROVAL_INBOX}&userId=${userId}`;
    this._configureService.getTableConfig(params).subscribe({
      next: (res) => {
        if (res.data) {
          this.applySelections(res.data);
        }
      }
    });
  }

  applySelections(selectedData: IConfigureListModel[]) {
    this.appConfig.filterPage.fields = selectedData;
    this.getExpenseApprovalData();
  }

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  loadMaster() {
    this._categoryServices.getMasterCategories().subscribe({
      next: ({ data }) => {
        this.categories = data;
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  loadCategory() {
    this._categoryServices.getAllCategories('').subscribe({
      next: ({ data }) => {
        this.categoryData = data;
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  loadApproverUser() {
    this._manageUserService.getApproverUsers().subscribe({
      next: ({ data }) => {
        this.expenseApprovalUsers = data;
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionAddOrUpload = this._permissionService.hasPermission(permissions.permissions, ERoleModules.EXPENSE_APPROVAL_INBOX, ERoleOperations.ADD);
    this.appConfig.permissionEdit = this._permissionService.hasPermission(permissions.permissions, ERoleModules.EXPENSE_APPROVAL_INBOX, ERoleOperations.EDIT);
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permissions.permissions, ERoleModules.EXPENSE_APPROVAL_INBOX, ERoleOperations.ENABLE);
    this.appConfig.permissionDelete = this._permissionService.hasPermission(permissions.permissions, ERoleModules.EXPENSE_APPROVAL_INBOX, ERoleOperations.DELETE);
    this.appConfig.permissionApprove = this._permissionService.hasPermission(permissions.permissions, ERoleModules.EXPENSE_APPROVAL_INBOX, ERoleOperations.APPROVE);
  }

  getControlName(name: keyof ICreateExpenseApprovalForm): FormControl {
    return this.expenseApprovalForm.get(name) as FormControl;
  }

  uploadInvoice() {
    this.showUploadDialog = true;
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

    this._expenseApprovalService.deleteExpenseApproval(body).subscribe({
      next: (response) => {
        this.calculateAndGetInboxData(this.selectedRows);
        this._messageHandlerService.handleSuccess(response.message);
        this.selectedRows = [];
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  calculateAndGetInboxData(recordsToUpdate: IExpenseApprovals[]) {
    const remainingRecords = this.appConfig.filterPage.totalRecords - recordsToUpdate.length;
    const totalPages = Math.ceil(remainingRecords / this.appConfig.filterPage.limit) || 1;
    const newPage = this.appConfig.filterPage.page > totalPages ? totalPages : this.appConfig.filterPage.page;
    const newFirst = (newPage - 1) * this.appConfig.filterPage.limit;

    this.first = newFirst;
    this.appConfig.filterPage.page = newPage;

    this.getExpenseApprovalData();
  }

  getExpenseApprovalData() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;
    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    if (this.appConfig.filterPage.filterSearch) params += `&${this.appConfig.filterPage.filterSearch}`;

    if (this.appConfig.filterPage.exportData) params += `&exportData=true&exportFileType=${this.appConfig.filterPage.exportFileType}`;
    this._expenseApprovalService.getExpenseApprovalData(params).subscribe({
      next: (response) => {
        if (params.includes('exportData=true')) {
          this.download(response);
        } else {
          this.appConfig.filterPage.exportData = false;
          this.listData = response.data;
          this.filteredData = [...this.listData];
          this.appConfig.filterPage.totalRecords = response.totalCount;
          this.configureFilter();
        }
      },
      error: (error) => {
        this.appConfig.filterPage.exportData = false;
        this._messageHandlerService.handleError(error);
      }
    });
  }

  download(response: any) {
    this.appConfig.filterPage.exportData = false;
    const blob = new Blob([response], {
      type: 'application/octet-stream'
    });
    if (this.appConfig.filterPage.exportFileType === 'csv') {
      saveAs(blob, 'expense-approval-data.csv');
    } else {
      saveAs(blob, 'expense-approval-data.xlsx');
    }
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
    const files = this.selectedRows.map((x) => ({ url: x.S3BucketFileLocation, name: x.originalFileName, id: x.id, invoiceNumber: '' }));
    this._zipService.downloadZipFromUrls(files, 'expenseApproval.zip');
  }

  onFilterFormSubmit() {
    const formData = {
      ...this.appConfig.filterForm.value,
      searchInvoiceFromDate: this.appConfig.filterForm.value.searchInvoiceFromDate
        ? moment(this.appConfig.filterForm.value.searchInvoiceFromDate).format('YYYY-MM-DD HH:mm:ss')
        : null,
      searchInvoiceToDate: this.appConfig.filterForm.value.searchInvoiceToDate ? moment(this.appConfig.filterForm.value.searchInvoiceToDate).format('YYYY-MM-DD HH:mm:ss') : null
    };
    const queryParts: string[] = [];
    Object.keys(formData).forEach((key) => {
      const value = formData[key];

      if (value === null || value === '' || value === undefined) return;

      //  If array → add multiple query params for each value
      if (Array.isArray(value)) {
        value.forEach((v) => {
          if (v !== null && v !== '' && v !== undefined) {
            queryParts.push(`${encodeURIComponent(key)}=${encodeURIComponent(v)}`);
          }
        });
      } else {
        //  Simple key=value pair
        queryParts.push(`${encodeURIComponent(key)}=${encodeURIComponent(value)}`);
      }
    });

    const result = queryParts.join('&');
    this.appConfig.filterPage.filterSearch = result;
    this.isFilterApplied = result.length > 0;

    this.filterDialog = false;
    this.appConfig.filterPage.page = 1;
    this.appConfig.filterPage.limit = 10;
    this.dt?.reset();
    this.getExpenseApprovalData();
  }

  filter() {
    this.filterDialog = true;

    this.initTableFilterForm();
  }

  onPageChange(event: TablePageEvent) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getExpenseApprovalData();
  }

  onSort(event: { field: string; order: number }) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';

    this.getExpenseApprovalData();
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

  onJobSync(jobId: number) {
    if (jobId) {
      this._accomationOcrService.accomationOcrJobProcessManually({ jobId }).subscribe({
        next: (response) => {
          this._messageHandlerService.handleSuccess(response.message);
          this.getExpenseApprovalData();
          this.selectedRows = [];
        },
        error: (error) => this._messageHandlerService.handleError(error)
      });
    }
  }

  showPopover(event: MouseEvent | KeyboardEvent, expense: IExpenseApprovals, popupType: 'info' | 'error' | 'approvedBy') {
    if (this.popUpInfo?.popupType === popupType && this.popUpInfo?.selectedExpenseApproval?.id === expense.id) {
      this.op.hide();
      this.popUpInfo.popupType = null;
      this.popUpInfo.selectedExpenseApproval = null;
    } else {
      this.popUpInfo.popupType = popupType;
      this.popUpInfo.selectedExpenseApproval = expense;
      this.op.show(event);

      if (this.op.container) {
        this.op.align();
      }
    }
  }

  onUploadInvoiceSubmit(isFileUploaded: boolean) {
    this.showUploadDialog = false;
    if (isFileUploaded) {
      this.getExpenseApprovalData();
    }
  }

  addInvoiceManually(): void {
    this.modalData = {
      showModal: true,
      mode: 'add',
      editInfo: undefined,
      modalHeader: 'Add Expense'
    };
  }

  onclose() {
    this.modalData = {
      showModal: false,
      mode: 'add',
      editInfo: undefined,
      modalHeader: undefined
    };
    this.getExpenseApprovalData();
  }

  getFormControls(controlName: string): FormControl {
    return this.appConfig.filterForm.get(controlName) as FormControl;
  }

  // chat dialog open
  chat(item: IExpenseApprovals) {
    this.chatConfig = {
      display: true,
      entityName: 'expenseApprovalId',
      id: item.id,
      type: ECommentType.EXPENSE_APPROVAL
    };
  }

  onDialogClosed(flag: boolean) {
    this.chatConfig.display = flag;
  }

  onRowEditInit(expense: IExpenseApprovals) {
    if (this.isEditColumn) {
      this._messageHandlerService.handleError({
        error: { message: 'You have unsaved changes. Please save the edited transaction before proceeding.' }
      });
      return;
    }
    this.expenseApprovalForm.patchValue({
      ...expense,
      invoiceDate: expense.invoiceDate && expense.invoiceDate !== '0000-00-00' ? new Date(expense.invoiceDate) : null,
      invoiceAmount: Number(expense.invoiceAmount) ?? 0
    });
    this.isEditColumn = true;
    this.editedRow = expense;
  }

  onRowEditCancel(row: IExpenseApprovals) {
    this.expenseApprovalForm.reset();
    this.isEditColumn = false;
    this.dt.cancelRowEdit(row);
    this.getExpenseApprovalData();
  }

  onRowEditSave() {
    if (!this.expenseApprovalForm.invalid) {
      let payload = this.expenseApprovalForm.getRawValue();
      this._expenseApprovalService.updateExpense(payload).subscribe({
        next: ({ message, data }) => {
          this._messageHandlerService.handleSuccess(message);
          this.onRowEditCancel(this.editedRow!);
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    }
  }

  statusChange(expense: IExpenseApprovals, status: EExpenseApprovalProcessStatus) {
    this.remarks = '';
    this.modalRemarks.showModal = true;
    this.modalRemarks.editInfo = { expense, status };
  }

  onCancelRemarks() {
    this.remarks = '';
    this.modalRemarks = {
      showModal: false,
      mode: 'add',
      editInfo: undefined,
      modalHeader: 'Remarks'
    };
  }

  onSubmitRemarks() {
    if (this.modalRemarks.editInfo && this.remarks.trim()) {
      const { expense, status } = this.modalRemarks.editInfo;
      let payload = {
        status,
        companyId: Number(this._localStorageService.getCompanyId()),
        remarks: this.remarks.trim()
      };
      this._expenseApprovalService.updateStatus(expense.id, payload).subscribe({
        next: ({ message, data }) => {
          this._messageHandlerService.handleSuccess(message);
          this.onCancelRemarks();
          this.getExpenseApprovalData();
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    }
  }

  applyFilter() {
    this.appConfig.filterPage.page = 1;
    this.appConfig.filterPage.limit = 500;
    this.dt?.reset();
    this.getExpenseApprovalData();
  }

  fieldContainsValue(value: string): boolean {
    return this.appConfig.filterPage.fields.some((field) => field.value === value);
  }

  configure() {
    this.appConfig.configureForm = this._fb.group({});
    this.configureDialog = true;
  }

  getFilterFormControls(controlName: string): FormControl {
    return this.appConfig.filterForm.get(controlName) as FormControl;
  }
}

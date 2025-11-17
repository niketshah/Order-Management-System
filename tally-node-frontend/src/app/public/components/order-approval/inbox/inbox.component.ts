import { DatePipe } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DialogModule } from 'primeng/dialog';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { Table, TableModule, TablePageEvent } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { TooltipModule } from 'primeng/tooltip';
import { Popover, PopoverModule } from 'primeng/popover';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { ToggleSwitchModule } from 'primeng/toggleswitch';
import { SearchComponent } from '../../../../shared/components/search/search.component';
import { FormatDecimalPipe } from '../../../../shared/pipes/format-decimal.pipe';
import { Subject } from 'rxjs';
import { Store } from '@ngrx/store';
import { ActivatedRoute, Router } from '@angular/router';
import { OrderApprovalService } from '../../../services/order-approval.service';
import { MessageService } from 'primeng/api';
import { CompanyService } from '../../../../accomation/services/company.service';
import { CommonService } from '../../../../accomation/services/common.service';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { EButtonType } from '../../../../shared/models/button.model';
import { IOrderApprovals } from '../../../models/order-approval.model';
import { IPermissionStore } from '../../../../shared/models/permission.model';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { CommonConstant } from '../../../../shared/constant/common.constant';
import { PermissionService } from '../../../../accomation/services/permission.service';
import { ERoleModules, ERoleOperations } from '../../../../shared/models/common.model';
import { StatusComponent } from '../../../../shared/components/status/status.component';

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
    TooltipModule,
    PopoverModule,
    ButtonComponent,
    FormsModule,
    ToggleSwitchModule,
    SearchComponent,
    FormatDecimalPipe,
    StatusComponent
  ],
  templateUrl: './inbox.component.html',
  styleUrl: './inbox.component.scss'
})
export class InboxComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();

  _store = inject(Store);
  _router = inject(Router);
  _fb = inject(FormBuilder);
  _orderApprovalService = inject(OrderApprovalService);
  _messageService = inject(MessageService);
  _companyService = inject(CompanyService);
  _commonService = inject(CommonService);
  _activatedRoute = inject(ActivatedRoute);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);
  _permissionService = inject(PermissionService);

  @ViewChild('op') op!: Popover;
  @ViewChild('dt') dt!: Table;

  appConfig = new AppConfig(this._fb);
  buttonType = EButtonType;

  listData: IOrderApprovals[] = [];
  selectedRows: IOrderApprovals[] = [];

  filterDialog: boolean = false;
  permissionToBulkUpload: boolean = false;
  tallyConnected: boolean = false;
  previewDisplay: boolean = false;
  isFilterApplied: boolean = false;
  configureDialog: boolean = false;
  showUploadDialog: boolean = false;
  showProcessDialog: boolean = false;

  first: number = 0;
  popUpInfo: { selectedOrderApproval: IOrderApprovals | null; popupType: 'info' | 'error' | null } = {
    selectedOrderApproval: null,
    popupType: null
  };

  constructor() {}

  ngOnInit(): void {
    this.fetchPermission();
    this.getOrderApprovalInboxData();
  }

  fetchPermission() {
    if (this._localStorageService.getAppName() === CommonConstant.APP_NAME.PUBLIC_ORDER_APPROVAL) {
      this.appConfig.permissionAddOrUpload = true;
      this.appConfig.permissionEdit = true;
      this.appConfig.permissionEnable = true;
      this.appConfig.permissionDelete = true;
      this.appConfig.permissionApprove = false;
    } else {
      this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
        this.checkPermissions(permissions);
      });
    }
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionAddOrUpload = this._permissionService.hasPermissionInList(permissions.permissions, new Set([ERoleModules.ORDER_APPROVAL_INBOX]), ERoleOperations.ADD);
    this.appConfig.permissionEdit = this._permissionService.hasPermissionInList(permissions.permissions, new Set([ERoleModules.ORDER_APPROVAL_INBOX]), ERoleOperations.EDIT);
    this.appConfig.permissionEnable = this._permissionService.hasPermissionInList(permissions.permissions, new Set([ERoleModules.ORDER_APPROVAL_INBOX]), ERoleOperations.ENABLE);
    this.appConfig.permissionDelete = this._permissionService.hasPermissionInList(permissions.permissions, new Set([ERoleModules.ORDER_APPROVAL_INBOX]), ERoleOperations.DELETE);
    this.appConfig.permissionApprove = this._permissionService.hasPermissionInList(permissions.permissions, new Set([ERoleModules.ORDER_APPROVAL_INBOX]), ERoleOperations.APPROVE);
  }

  getOrderApprovalInboxData() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;
    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    if (this.appConfig.filterPage.filterSearch) params += `&${this.appConfig.filterPage.filterSearch}`;
    const partyLedgerGUID = this._localStorageService.getPartyGUID();
    if (partyLedgerGUID) {
      params += `&partyLedgerGUID=${partyLedgerGUID}`;
    }

    if (this.appConfig.filterPage.exportData) params += `&exportData=true&exportFileType=${this.appConfig.filterPage.exportFileType}`;

    this._orderApprovalService.getOrderApprovalInboxData(params).subscribe({
      next: (response) => {
        if (params.includes('exportData=true')) {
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

  recentHistory() {}

  filterGlobal(event: string): void {
    this.appConfig.filterPage.filterSearch = `&searchPartyName=${event?.trim()?.toLowerCase() || ''}`;
    this.getOrderApprovalInboxData();
  }

  onFilterFormSubmit() {
    const formData = {
      ...this.appConfig.filterForm.value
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
    this.getOrderApprovalInboxData();
  }

  filter() {
    this.filterDialog = true;

    this.appConfig.filterForm = this._fb.group({
      searchPartyName: [this.appConfig.filterForm.value.searchPartyName || ''],
      searchFromBaseTotal: [this.appConfig.filterForm.value.searchFromBaseTotal || null],
      searchToBaseTotal: [this.appConfig.filterForm.value.searchToBaseTotal || null]
    });
  }

  fieldContainsValue(value: string): boolean {
    return this.appConfig.filterPage.fields.some((field) => field.value === value);
  }
  onPageChange(event: TablePageEvent) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getOrderApprovalInboxData();
  }
  onSort(event: { field: string; order: number }) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';

    this.getOrderApprovalInboxData();
  }

  onDocumentData(expense: IOrderApprovals) {
    this._router.navigate([`/public/order-approval/order-approval-transaction/${expense.id}`]);
  }

  addInvoiceManually() {
    this._router.navigate(['/public/order-approval/order-approval-transaction']);
  }

  getFormControls(controlName: string): FormControl {
    return this.appConfig.filterForm.get(controlName) as FormControl;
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

    this._orderApprovalService.deleteOrderApproval(body).subscribe({
      next: (response) => {
        this.calculateAndGetInboxData(this.selectedRows);
        this._messageHandlerService.handleSuccess(response.message);
        this.selectedRows = [];
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  showPopover(event: MouseEvent | KeyboardEvent, expense: IOrderApprovals, popupType: 'info' | 'error') {
    if (this.popUpInfo?.popupType === popupType && this.popUpInfo?.selectedOrderApproval?.id === expense.id) {
      this.op.hide();
      this.popUpInfo.popupType = null;
      this.popUpInfo.selectedOrderApproval = null;
    } else {
      this.popUpInfo.popupType = popupType;
      this.popUpInfo.selectedOrderApproval = expense;
      this.op.show(event);

      if (this.op.container) {
        this.op.align();
      }
    }
  }

  hidePopover() {
    this.op.hide();
  }

  calculateAndGetInboxData(recordsToUpdate: IOrderApprovals[]) {
    const remainingRecords = this.appConfig.filterPage.totalRecords - recordsToUpdate.length;
    const totalPages = Math.ceil(remainingRecords / this.appConfig.filterPage.limit) || 1;
    const newPage = this.appConfig.filterPage.page > totalPages ? totalPages : this.appConfig.filterPage.page;
    const newFirst = (newPage - 1) * this.appConfig.filterPage.limit;

    this.first = newFirst;
    this.appConfig.filterPage.page = newPage;

    this.getOrderApprovalInboxData();
  }

  approveInvoice() {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormControl } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { Table, TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { ExportService } from '../../../../shared/services/export.service';
import { BankService } from '../../../services/bank.service';
import { IconField } from 'primeng/iconfield';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputIconModule } from 'primeng/inputicon';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { IPermissionStore } from '../../../../shared/models/permission.model';
import { Store } from '@ngrx/store';
import { PermissionService } from '../../../services/permission.service';
import { BankUploadHistoryComponent } from './bank-upload-history/bank-upload-history.component';
import { LinkBankComponent } from './link-bank/link-bank.component';
import { IEditBankMain, IListBankMain } from '../../../../shared/models/bank.model';
import { TooltipModule } from 'primeng/tooltip';
import { UploadStatementComponent } from './upload-statement/upload-statement.component';
import { ExportDataService } from '../../../../shared/services/export-data.service';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { IPageChange, IPageSort } from '../../../../shared/models/common.model';
import { AddLedgerComponent } from '../../common/add-ledger/add-ledger.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { ELedgerType, ILedger } from '../../../../shared/models/ledger.model';
import { Subscription } from 'rxjs';
import { LedgerMapperService } from '../../../services/ledger-mapper.service';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';

@Component({
  selector: 'app-manage-bank',
  imports: [
    CommonModule,
    TableModule,
    SelectModule,
    InputTextModule,
    DialogModule,
    ToolbarModule,
    ReactiveFormsModule,
    IconField,
    FloatLabelModule,
    InputIconModule,
    BankUploadHistoryComponent,
    LinkBankComponent,
    TooltipModule,
    UploadStatementComponent,
    AddLedgerComponent,
    ButtonComponent,
    InputSelectComponent
  ],
  templateUrl: './manage-bank.component.html',
  styleUrl: './manage-bank.component.scss'
})
export class ManageBankComponent implements OnInit {
  subscriptions: Subscription[] = [];

  @ViewChild('dt') dt!: Table;

  fb = inject(FormBuilder);
  _exportService = inject(ExportService);
  _bankService = inject(BankService);
  _messageService = inject(MessageService);
  _permissionService = inject(PermissionService);
  _exportDataService = inject(ExportDataService);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);
  _store = inject(Store);
  _ledgerMapper = inject(LedgerMapperService);

  appConfig = new AppConfig(this.fb);
  buttonType = EButtonType;
  deleteBank!: IListBankMain;
  listBankData: IListBankMain[] = [];
  selectedData: IListBankMain[] = [];
  filteredData: IListBankMain[] = [];
  bankLedgerData: ILedger[] = [];

  addDialog: boolean = false;
  filterDialog: boolean = false;
  uploadHistory: boolean = false;
  deleteBankDialog: boolean = false;
  showAddLedgerDialog: boolean = false;
  uploadStatementDialog: boolean = false;

  bankId!: number;
  uploadStatementBankId!: number | null;
  editData: IEditBankMain = {
    isEdit: false,
    editInfo: null
  };

  ngOnInit() {
    this.getBankData();
    this.fetchPermission();
    this.fetchBankLedger();
  }

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  fetchBankLedger() {
    this.subscriptions.push(
      this._ledgerMapper.getBankLedgers$().subscribe((res) => {
        this.bankLedgerData = res[ELedgerType.BANK_LEDGER];
      })
    );
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionAddOrUpload = this._permissionService.hasPermission(permissions.permissions, 'Manage Bank', 'Add');
    this.appConfig.permissionEdit = this._permissionService.hasPermission(permissions.permissions, 'Manage Bank', 'Edit');
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permissions.permissions, 'Manage Bank', 'Enable');
    this.appConfig.permissionDelete = this._permissionService.hasPermission(permissions.permissions, 'Manage Bank', 'Delete');
    this.appConfig.permissionDelete = this._permissionService.hasPermission(permissions.permissions, 'Manage Bank', 'Upload');
  }

  getBankData() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;
    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    if (this.appConfig.filterPage.fields && +this.appConfig.filterPage.fields.length > 0) {
      this.appConfig.filterPage.fields.map((e) => {
        params += `&fields[]=${e.value}`;
      });
    }

    if (this.appConfig.filterPage.filterSearch) params += `&${this.appConfig.filterPage.filterSearch}`;

    this._bankService.getBank(params).subscribe({
      next: (response: any) => {
        this.appConfig.filterPage.exportData = false;
        this.listBankData = response.data;
        this.filteredData = [...this.listBankData];
        this.appConfig.filterPage.totalRecords = response.totalCount;
      },
      error: (error) => {
        this.appConfig.filterPage.exportData = false;
        this._messageHandlerService.handleError(error);
      }
    });
  }

  fieldContainsValue(value: string): boolean {
    return this.appConfig.filterPage.fields.some((field) => field.value === value);
  }

  linkBank(isEdit: boolean = false) {
    if (!isEdit) {
      this.editData = { isEdit: false, editInfo: null };
    }
    this.addDialog = true;
  }

  uploadStatement(item: number | null) {
    this.uploadStatementBankId = item;
    this.uploadStatementDialog = true;
  }

  exportData(type: 'csv' | 'xlsx') {
    const keys: string[] = ['bankName', 'accountName', 'accountNumber', 'bankLedger', 'createdBy'];
    const keyName: string[] = ['Bank Name', 'Account Name', 'Account Number', 'Bank Ledger', 'Created By'];
    const fileName = 'Bank';

    this._exportDataService.exportToCsvOrXlsx(
      this.filteredData.map((e) => ({ ...e, bankName: e.bank?.displayName, createdBy: e.createdByUser?.displayName })),
      keys,
      keyName,
      fileName,
      type
    );
  }

  filterGlobal(event: Event) {
    const input = event.target as HTMLInputElement;
    const value = input.value.toLowerCase();

    this.filteredData = this.listBankData.filter((item) => {
      // Search through all relevant fields in the item
      return (
        (item.bank.displayName && item.bank.displayName.toLowerCase().includes(value)) ||
        (item.accountName && item.accountName.toLowerCase().includes(value)) ||
        (item.accountNumber && item.accountNumber.toLowerCase().includes(value)) ||
        (item.bankLedger && item.bankLedger.toLowerCase().includes(value))
      );
    });
  }

  filter() {
    this.filterDialog = true;

    this.appConfig.filterForm = this.fb.group({
      searchBank: [this.appConfig.filterForm.value.searchBank || ''],
      searchBankLedgerGUID: [this.appConfig.filterForm.value.searchBankLedgerGUID || null]
    });
  }

  getFilterBankForm(controlName: string): FormControl {
    return this.appConfig.filterForm.get(controlName)! as FormControl;
  }

  onFilterFormSubmit() {
    let result = Object.keys(this.appConfig.filterForm.value)
      .filter((key) => {
        const value = this.appConfig.filterForm.value[key];
        return value !== null && value !== '';
      })
      .map((key) => `${key}=${encodeURIComponent(this.appConfig.filterForm.value[key])}`)
      .join('&');

    this.appConfig.filterPage.filterSearch = result;
    this.filterDialog = false;
    this.appConfig.filterPage.page = 1;
    this.appConfig.filterPage.limit = 10;
    this.dt?.reset();
    this.getBankData();
  }

  onFilterClear() {
    this.selectedData = [];
  }

  editBank(bank: IListBankMain) {
    this.editData.isEdit = true;
    this.editData.editInfo = bank;
    this.linkBank(true);
  }

  onDeleteBank(bank: IListBankMain) {
    this.deleteBankDialog = true;
    this.deleteBank = bank;
  }

  confirmDelete() {
    this.deleteBankDialog = false;
    this._bankService.deleteBankMain(this.deleteBank.id).subscribe({
      next: (response: any) => {
        this._messageHandlerService.handleSuccess(response.message);
        this.getBankData();
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  onUploadHistory(id: number) {
    this.bankId = id;
    this.uploadHistory = true;
  }

  onUploadHistoryDialogSubmit(index: number) {
    if (index === -1) {
      this.uploadHistory = false;
    }
  }

  onPageChange(event: IPageChange) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getBankData();
  }

  onSort(event: IPageSort) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';
    this.getBankData();
  }

  onAddBankDialogClosed(event: string) {
    this.editData.isEdit = false;
    this.addDialog = false;
    if (event === 'saveAndClosed') {
      this.getBankData();
    }
  }

  onCloseLedgerDialog() {
    this.showAddLedgerDialog = false;
  }

  downloadSample() {
    const link = document.createElement('a');
    link.href = 'assets/accomation/sample_excel_format.xlsx';
    link.download = 'sample_excel_format.xlsx';
    link.click();
    link.remove();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

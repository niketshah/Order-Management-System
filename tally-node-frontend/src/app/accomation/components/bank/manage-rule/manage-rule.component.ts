import { Component, ViewChild, inject } from '@angular/core';
import { IPermissionStore } from '../../../../shared/models/permission.model';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormControl } from '@angular/forms';
import { Store } from '@ngrx/store';
import { MessageService } from 'primeng/api';
import { DialogModule } from 'primeng/dialog';
import { FloatLabelModule } from 'primeng/floatlabel';
import { IconField } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { Table, TableModule } from 'primeng/table';
import { ToolbarModule } from 'primeng/toolbar';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { BankService } from '../../../services/bank.service';
import { PermissionService } from '../../../services/permission.service';
import { IEditRuleForm, IListBankRule } from '../../../../shared/models/bank.model';
import { AddRuleComponent } from './add-rule/add-rule.component';
import { TooltipModule } from 'primeng/tooltip';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { ConfigureService } from '../../../services/configure.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { IPageChange, IPageSort } from '../../../../shared/models/common.model';
import { ReceivedData } from '../../../../shared/models/bussiness.model';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { AddLedgerComponent } from '../../common/add-ledger/add-ledger.component';
import moment from 'moment';

@Component({
  selector: 'app-manage-rule',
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
    AddRuleComponent,
    TooltipModule,
    InputComponent,
    ButtonComponent,
    AddLedgerComponent
  ],
  templateUrl: './manage-rule.component.html',
  styleUrl: './manage-rule.component.scss'
})
export class ManageRuleComponent {
  @ViewChild('dt') dt!: Table;

  _fb = inject(FormBuilder);
  _store = inject(Store);
  _bankService = inject(BankService);
  _messageService = inject(MessageService);
  _permissionService = inject(PermissionService);
  _localStorageService = inject(LocalStorageService);
  _configureService = inject(ConfigureService);
  _messageHandlerService = inject(MessageHandlerService);
  appConfig = new AppConfig(this._fb);

  editData: ReceivedData<IEditRuleForm> = {
    isEdit: false,
    editInfo: null
  };
  buttonType = EButtonType;
  listBankRuleData: IListBankRule[] = [];
  selectedData: IListBankRule[] = [];
  filteredData: IListBankRule[] = [];

  addDialog: boolean = false;
  filterDialog: boolean = false;
  configureDialog: boolean = false;
  deleteBankRuleDialog: boolean = false;
  showPartyLedgerDialog: boolean = false;
  deleteBankRule!: IListBankRule;

  configureList = [
    { name: 'Account Name', value: 'accountName' },
    { name: 'Date Range', value: 'dateRange' },
    { name: 'Description', value: 'description' },
    { name: 'Payment Mode', value: 'paymentMode' },
    { name: 'Type', value: 'type' },
    { name: 'Amount', value: 'amount' },
    { name: 'Party Ledger', value: 'partyLedger' }
  ];

  ngOnInit() {
    this.getBankRuleData();
    this.fetchPermission();
  }

  fetchPermission() {
    this._store.select(selectPermissions).subscribe((permissions: IPermissionStore) => {
      this.checkPermissions(permissions);
    });
  }

  checkPermissions(permissions: IPermissionStore) {
    this.appConfig.permissionAddOrUpload = this._permissionService.hasPermission(permissions.permissions, 'Manage Rule', 'Add');
    this.appConfig.permissionEdit = this._permissionService.hasPermission(permissions.permissions, 'Manage Rule', 'Edit');
    this.appConfig.permissionEnable = this._permissionService.hasPermission(permissions.permissions, 'Manage Rule', 'Enable');
    this.appConfig.permissionDelete = this._permissionService.hasPermission(permissions.permissions, 'Manage Rule', 'Delete');
  }

  getBankRuleData() {
    let params = `?page=${this.appConfig.filterPage.page}&limit=${this.appConfig.filterPage.limit}`;
    if (this.appConfig.filterPage.sortBy && this.appConfig.filterPage.sortOrder)
      params += `&sortBy=${this.appConfig.filterPage.sortBy}&sortOrder=${this.appConfig.filterPage.sortOrder}`;

    if (this.appConfig.filterPage.fields && +this.appConfig.filterPage.fields.length > 0) {
      this.appConfig.filterPage.fields.map((e) => {
        params += `&fields[]=${e.value}`;
      });
    }

    if (this.appConfig.filterPage.filterSearch) params += `&${this.appConfig.filterPage.filterSearch}`;

    this._bankService.getRule(params).subscribe({
      next: (response: any) => {
        this.listBankRuleData = response.data;
        this.filteredData = [...this.listBankRuleData];
        this.appConfig.filterPage.totalRecords = response.totalCount;
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  fieldContainsValue(value: string): boolean {
    return this.appConfig.filterPage.fields.some((field) => field.value === value);
  }

  addRule() {
    this.editData.isEdit = false;
    this.editData.editInfo = null;
    this.addDialog = true;
  }

  filterGlobal(event: Event) {
    const input = event.target as HTMLInputElement;
    const value = input.value.toLowerCase();

    this.filteredData = this.listBankRuleData.filter((item) => {
      return (
        (item.accountNumber && item.accountNumber.some((account) => account.toLowerCase().includes(value))) ||
        (item.description && item.description.toLowerCase().includes(value)) ||
        (item.paymentMode && item.paymentMode.some((mode) => mode.toLowerCase().includes(value))) ||
        (item.type && item.type.some((type) => type.toLowerCase().includes(value))) ||
        (item.partyLedger && item.partyLedger && item.partyLedger.toLowerCase().includes(value)) ||
        (item.fromAmount !== undefined && item.fromAmount?.toString().includes(value)) ||
        (item.toAmount !== undefined && item.toAmount?.toString().includes(value))
      );
    });
  }

  configure() {
    this.appConfig.configureForm = this._fb.group({});
    this.configureDialog = true;
  }

  filter() {
    this.filterDialog = true;
    this.appConfig.filterForm = this._fb.group({
      searchAccountNumber: [this.appConfig.filterForm.value.searchAccountNumber || ''],
      searchFromDate: [this.appConfig.filterForm.value.searchFromDate || ''],
      searchToDate: [this.appConfig.filterForm.value.searchToDate || ''],
      searchDescription: [this.appConfig.filterForm.value.searchDescription || ''],
      searchPaymentMode: [this.appConfig.filterForm.value.searchPaymentMode || ''],
      searchType: [this.appConfig.filterForm.value.searchType || ''],
      searchFromAmount: [this.appConfig.filterForm.value.searchFromAmount || ''],
      searchToAmount: [this.appConfig.filterForm.value.searchToAmount || ''],
      searchPartyLedger: [this.appConfig.filterForm.value.searchPartyLedger || '']
    });
  }

  getFormControls(controlName: string): FormControl {
    return this.appConfig.filterForm.get(controlName) as FormControl;
  }

  onFilterFormSubmit() {
    const fromData = {
      ...this.appConfig.filterForm.value,
      searchFromDate: this.appConfig.filterForm.value.searchFromDate ? moment(this.appConfig.filterForm.value.searchFromDate).format('YYYY-MM-DD HH:mm:ss') : null,
      searchToDate: this.appConfig.filterForm.value.searchToDate ? moment(this.appConfig.filterForm.value.searchToDate).format('YYYY-MM-DD HH:mm:ss') : null
    };

    let result = Object.keys(fromData)
      .filter((key) => {
        const value = fromData[key];
        return value !== null && value !== '';
      })
      .map((key) => `${key}=${encodeURIComponent(fromData[key])}`)
      .join('&');

    this.appConfig.filterPage.filterSearch = result;
    this.filterDialog = false;
    this.appConfig.filterPage.page = 1;
    this.appConfig.filterPage.limit = 10;
    this.dt?.reset();
    this.getBankRuleData();
  }

  onFilterClear() {
    this.selectedData = [];
  }

  editRule(rule: any) {
    this.editData.isEdit = true;
    this.editData.editInfo = rule;
    this.addDialog = true;
  }

  onDeleteRule(rule: IListBankRule) {
    this.deleteBankRuleDialog = true;
    this.deleteBankRule = rule;
  }

  confirmDelete() {
    this._bankService.deleteRule(this.deleteBankRule.id).subscribe({
      next: (response: any) => {
        this.getBankRuleData();
        this.deleteBankRuleDialog = false;
        this._messageHandlerService.handleSuccess(response.message);
      },
      error: (error) => this._messageHandlerService.handleError(error)
    });
  }

  closeDeleteDialog() {
    this.deleteBankRuleDialog = false;
  }

  onSubmit(index: number) {
    if (index === -1) {
      this.editData.isEdit = false;
      this.getBankRuleData();
    }
  }

  onPageChange(event: IPageChange) {
    const pageIndex = event.first / event.rows;
    this.appConfig.filterPage.page = pageIndex + 1;
    this.appConfig.filterPage.limit = event.rows;
    this.getBankRuleData();
  }

  onSort(event: IPageSort) {
    this.appConfig.filterPage.sortBy = event.field;
    this.appConfig.filterPage.sortOrder = event.order == 1 ? 'ASC' : 'DESC';
    this.getBankRuleData();
  }

  onDialogClosed(event: string) {
    if (event === 'close') {
      this.addDialog = false;
      this.getBankRuleData();
    }
  }

  onCloseDialog() {
    this.showPartyLedgerDialog = false;
  }
}

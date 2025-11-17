import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { PanelModule } from 'primeng/panel';
import { TagModule } from 'primeng/tag';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { ConfigureTransactionTableComponent } from '../../../common/configure-transaction-table/configure-transaction-table.component';
import { AppConfig } from '../../../../../shared/models/appConfig.model';
import { IConfigureListModel } from '../../../../../shared/models/configure.model';
import { TableInputComponent } from '../../../../../shared/components/table-input/table-input.component';
import { ExpenseFormService } from '../../../../services/expense-form.service';
import { ToolbarModule } from 'primeng/toolbar';
import { LedgerSelectComponent } from '../../../../../shared/components/ledger-select/ledger-select.component';
import { AsyncPipe } from '@angular/common';
import { MasterDataService } from '../../../../../shared/services/master-data.service';
import { Store } from '@ngrx/store';
import { selectMasterData } from '../../../../../state/master-data/master-data.selector';
import { EMasterDataType } from '../../../../../shared/models/masterData.model';
import { IStockItemLedgerDataModel } from '../../../../../shared/models/tallyMasterData.model';
import { selectLookupMasterData } from '../../../../../state/lookup-master-data/lookup-master-data.selector';
import { LookupMasterDataService } from '../../../../../shared/services/lookup-master-data.service';
import { ELookupMasterDataType, ILookupMasterDataModel } from '../../../../../shared/models/lookupMasterData.model';
import { DialogModule } from 'primeng/dialog';
import { LocalStorageService } from '../../../../../shared/services/localstorage.service';
import { ConfigureService } from '../../../../services/configure.service';
import { Subscription } from 'rxjs';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { ELedgerType, ILedger } from '../../../../../shared/models/ledger.model';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';
import { MessageModule } from 'primeng/message';
import { ConfirmationService } from 'primeng/api';
import { truncateText } from '../../../../../shared/utilities/general';
import { EItemFieldName } from '../../../../../shared/models/expense.model';
import { FormatDecimalPipe } from '../../../../../shared/pipes/format-decimal.pipe';
import { StockLedgerSelectComponent } from '../../../../../shared/components/stock-ledger-select/stock-ledger-select.component';
import { IItemStockData } from '../../../../../shared/models/stockLedger.model';

@Component({
  selector: 'app-expense-item-details',
  imports: [
    ReactiveFormsModule,
    DialogModule,
    PanelModule,
    TagModule,
    MessageModule,
    TableModule,
    TooltipModule,
    ConfigureTransactionTableComponent,
    TableInputComponent,
    ToolbarModule,
    LedgerSelectComponent,
    AsyncPipe,
    ButtonComponent,
    FormatDecimalPipe,
    StockLedgerSelectComponent
  ],
  templateUrl: './expense-item-details.component.html',
  styleUrls: ['./expense-item-details.component.scss']
})
export class ExpenseItemDetailsComponent implements OnInit, OnDestroy {
  subscriptions: Subscription[] = [];

  _store = inject(Store);
  _fb = inject(FormBuilder);
  _formService = inject(ExpenseFormService);
  _ledgerMapper = inject(LedgerMapperService);
  _configureService = inject(ConfigureService);
  _masterDataService = inject(MasterDataService);
  _localStorageService = inject(LocalStorageService);
  _confirmationService = inject(ConfirmationService);
  _lookupMasterDataService = inject(LookupMasterDataService);
  appConfig = new AppConfig(this._fb);

  purchaseLedgerData: ILedger[] = [];
  taxabilityType: ILookupMasterDataModel[] = [];
  stockItemLedgerData: IStockItemLedgerDataModel[] = [];

  configureDialog: boolean = false;
  showApplyLedgerDialog: boolean = false;

  itemData: IItemStockData | null = null;

  configureList: IConfigureListModel[] = [
    { name: 'CGST', value: 'CGST' },
    { name: 'SGST ', value: 'SGST' },
    { name: 'IGST', value: 'IGST' },
    { name: 'Total Amount', value: 'total' }
  ];

  buttonType = EButtonType;
  itemFieldName = EItemFieldName;
  fieldName!: EItemFieldName;
  tableName: string = 'PurchaseExpenseDetails';

  ngOnInit(): void {
    this.updateConfigureFields();
    this.subscriptions.push(
      this._store.select(selectMasterData).subscribe((masterData) => {
        this.stockItemLedgerData = this._masterDataService.getMasterData(masterData, EMasterDataType.STOCK_ITEMS);
      })
    );
    this.subscriptions.push(
      this._store.select(selectLookupMasterData).subscribe((masterData) => {
        this.taxabilityType = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.TAXABILITY_TYPE);
      })
    );
    this.subscriptions.push(
      this._ledgerMapper.getLedgers$([ELedgerType.PURCHASE_LEDGER]).subscribe((res) => {
        this.purchaseLedgerData = res[ELedgerType.PURCHASE_LEDGER];
      })
    );

    this.fetchConfigureSetting();
  }

  get expenseItems() {
    return this._formService.expenseDetailsForm;
  }

  addNewItem() {
    this._formService.addExpenseDetails();
  }

  removeItem(index: number) {
    this._formService.removeExpenseDetails(index);
  }

  moveToAdditionalItem(index: number) {
    this._confirmationService.confirm({
      message: `Are you sure you want to move item <b>${truncateText(this.expenseItems.at(index).get('purchaseExpenseName')?.value)}</b> into additional item!`,
      header: 'Confirmation',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this._formService.moveExpenseItemToAdditionalItem(index);
      },
      reject: () => {}
    });
  }
  //  configure
  configure() {
    this.configureDialog = true;
  }

  applySelections(selectedData: IConfigureListModel[]) {
    this.appConfig.filterPage.fields = selectedData;
  }

  closeConfigure() {
    this.configureDialog = false;
  }

  fieldContainsValue(value: string): boolean {
    return this.appConfig.filterPage.fields.some((field) => field.value === value);
  }

  updateConfigureFields() {
    if (this._formService.isJournalExpenseType) {
      this.addConfigureFields();
    } else {
      this.removeConfigureFields();
    }
  }
  private addConfigureFields() {
    const newFields = [
      { name: 'RCM Applicable', value: 'isRcmApplicable' },
      { name: 'ITC Eligible', value: 'isItcInEligible' },
      { name: 'Taxability Type', value: 'taxabilityType' }
    ];
    newFields.forEach((field) => {
      if (!this.configureList.find((f) => f.value === field.value)) {
        this.configureList.push(field);
      }
    });
  }

  private removeConfigureFields() {
    const fieldValuesToRemove = ['isRcmApplicable', 'isItcInEligible', 'taxabilityType'];
    this.configureList = this.configureList.filter((field) => !fieldValuesToRemove.includes(field.value));
  }

  applyAllDialog(field: EItemFieldName) {
    this.showApplyLedgerDialog = true;
    this.fieldName = field;
  }

  confirmApplyLedger() {
    this._formService.applyLedgerToAll('expenseDetails', this.fieldName);
    this.showApplyLedgerDialog = false;
  }

  fetchConfigureSetting() {
    const companyId = this._localStorageService.getCompanyId();
    let params = `?tableName=${this.tableName}&companyId=${companyId}`;
    this._configureService.getTableConfig(params).subscribe({
      next: (res) => {
        if (res.data) {
          this.applySelections(res.data);
        }
      }
    });
  }

  onStockItemLedgerChange(item: IStockItemLedgerDataModel, index: number) {
    this.expenseItems.at(index).get('stockItemUnit')?.setValue(item?.stockUnit);
  }

  stockItemData(i: number) {
    const item = this.expenseItems.at(i);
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

  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

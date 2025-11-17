import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ControlContainer, FormBuilder, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { PanelModule } from 'primeng/panel';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToolbarModule } from 'primeng/toolbar';
import { TooltipModule } from 'primeng/tooltip';
import { LedgerSelectComponent } from '../../../../../shared/components/ledger-select/ledger-select.component';
import { TableInputComponent } from '../../../../../shared/components/table-input/table-input.component';
import { ConfigureTransactionTableComponent } from '../../../common/configure-transaction-table/configure-transaction-table.component';
import { DialogModule } from 'primeng/dialog';
import { SalesFormService } from '../../../../services/sales-form.service';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { AppConfig } from '../../../../../shared/models/appConfig.model';
import { IConfigureListModel } from '../../../../../shared/models/configure.model';
import { ILedger, ELedgerType } from '../../../../../shared/models/ledger.model';
import { ILookupMasterDataModel, ELookupMasterDataType } from '../../../../../shared/models/lookupMasterData.model';
import { EMasterDataType } from '../../../../../shared/models/masterData.model';
import { IStockItemLedgerDataModel } from '../../../../../shared/models/tallyMasterData.model';
import { LocalStorageService } from '../../../../../shared/services/localstorage.service';
import { LookupMasterDataService } from '../../../../../shared/services/lookup-master-data.service';
import { MasterDataService } from '../../../../../shared/services/master-data.service';
import { selectLookupMasterData } from '../../../../../state/lookup-master-data/lookup-master-data.selector';
import { selectMasterData } from '../../../../../state/master-data/master-data.selector';
import { ConfigureService } from '../../../../services/configure.service';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';
import { MessageModule } from 'primeng/message';
import { ConfirmationService } from 'primeng/api';
import { truncateText } from '../../../../../shared/utilities/general';
import { EItemFieldName } from '../../../../../shared/models/sales.model';
import { FormatDecimalPipe } from '../../../../../shared/pipes/format-decimal.pipe';
import { StockLedgerSelectComponent } from '../../../../../shared/components/stock-ledger-select/stock-ledger-select.component';
import { IItemStockData } from '../../../../../shared/models/stockLedger.model';

@Component({
  selector: 'app-sales-item-details',
  imports: [
    PanelModule,
    ToolbarModule,
    TableModule,
    TagModule,
    ButtonModule,
    TooltipModule,
    ReactiveFormsModule,
    AsyncPipe,
    MessageModule,
    LedgerSelectComponent,
    TableInputComponent,
    ConfigureTransactionTableComponent,
    DialogModule,
    ButtonComponent,
    FormatDecimalPipe,
    StockLedgerSelectComponent
  ],
  templateUrl: './sales-item-details.component.html',
  styleUrl: './sales-item-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class SalesItemDetailsComponent {
  subscriptions: Subscription[] = [];

  _store = inject(Store);
  _fb = inject(FormBuilder);
  _formService = inject(SalesFormService);
  _ledgerMapper = inject(LedgerMapperService);
  _configureService = inject(ConfigureService);
  _masterDataService = inject(MasterDataService);
  _localStorageService = inject(LocalStorageService);
  _confirmationService = inject(ConfirmationService);
  _lookupMasterDataService = inject(LookupMasterDataService);

  appConfig = new AppConfig(this._fb);

  salesLedger: ILedger[] = [];
  taxabilityType: ILookupMasterDataModel[] = [];
  stockItemLedgerData: IStockItemLedgerDataModel[] = [];

  configureDialog: boolean = false;
  showApplyLedgerDialog: boolean = false;

  configureList: IConfigureListModel[] = [
    { name: 'CGST', value: 'CGST' },
    { name: 'SGST ', value: 'SGST' },
    { name: 'IGST', value: 'IGST' },
    { name: 'Total Amount', value: 'total' }
  ];

  tableName: string = 'SalesDetails';
  buttonType = EButtonType;
  itemFieldName = EItemFieldName;
  fieldName!: EItemFieldName;

  itemData!: IItemStockData | {};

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
      this._ledgerMapper.getLedgers$([ELedgerType.SALES_LEDGER]).subscribe((res) => {
        this.salesLedger = res[ELedgerType.SALES_LEDGER];
      })
    );

    this.fetchConfigureSetting();
  }

  get salesItems() {
    return this._formService.salesDetailsForm;
  }

  addNewItem() {
    this._formService.addSalesDetails();
  }

  removeItem(index: number) {
    this._formService.removeSalesDetails(index);
  }

  moveToAdditionalItem(index: number) {
    this._confirmationService.confirm({
      message: `Are you sure you want to move item <b>${truncateText(this.salesItems.at(index).get('saleName')?.value)}</b> into additional item!`,
      header: 'Confirmation',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this._formService.moveSalesItemToAdditionalItem(index);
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
    if (this._formService.isJournalSalesType) {
      this.addConfigureFields();
    } else {
      this.removeConfigureFields();
    }
  }
  private addConfigureFields() {
    const newFields = [
      { name: 'RCM Applicable', value: 'isRcmApplicable' },
      { name: 'Taxability Type', value: 'taxabilityType' }
    ];
    newFields.forEach((field) => {
      if (!this.configureList.find((f) => f.value === field.value)) {
        this.configureList.push(field);
      }
    });
  }

  private removeConfigureFields() {
    const fieldValuesToRemove = ['isRcmApplicable', 'taxabilityType'];
    this.configureList = this.configureList.filter((field) => !fieldValuesToRemove.includes(field.value));
  }

  applyAllDialog(field: EItemFieldName) {
    this.showApplyLedgerDialog = true;
    this.fieldName = field;
  }

  confirmApplyLedger() {
    this._formService.applyLedgerToAll('salesDetails', this.fieldName);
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
    this.salesItems.at(index).get('stockItemUnit')?.setValue(item?.stockUnit);
  }

  stockItemData(i: number) {
    const item = this.salesItems.at(i);
    const { saleName, hsnSacCode, CGSTRate, SGSTRate, IGSTRate, isRcmApplicable, taxabilityType } = item.value;

    this.itemData = {
      ...this.itemData,
      stockName: saleName,
      hsnCode: hsnSacCode,
      gstRate: CGSTRate && SGSTRate ? CGSTRate + SGSTRate : IGSTRate,
      rcmApplicable: isRcmApplicable,
      taxabilityType
    };
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

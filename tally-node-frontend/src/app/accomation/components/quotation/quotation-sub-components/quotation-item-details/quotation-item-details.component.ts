import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { ControlContainer, FormBuilder, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { PanelModule } from 'primeng/panel';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ToolbarModule } from 'primeng/toolbar';
import { TooltipModule } from 'primeng/tooltip';
import { TableInputComponent } from '../../../../../shared/components/table-input/table-input.component';
import { ConfigureTransactionTableComponent } from '../../../common/configure-transaction-table/configure-transaction-table.component';
import { DialogModule } from 'primeng/dialog';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { AppConfig } from '../../../../../shared/models/appConfig.model';
import { EConfigTableName, IConfigureListModel } from '../../../../../shared/models/configure.model';
import { ILedger, ELedgerType } from '../../../../../shared/models/ledger.model';
import { EMasterDataType } from '../../../../../shared/models/masterData.model';
import { IStockItemLedgerDataModel } from '../../../../../shared/models/tallyMasterData.model';
import { LocalStorageService } from '../../../../../shared/services/localstorage.service';
import { LookupMasterDataService } from '../../../../../shared/services/lookup-master-data.service';
import { MasterDataService } from '../../../../../shared/services/master-data.service';
import { selectMasterData } from '../../../../../state/master-data/master-data.selector';
import { ConfigureService } from '../../../../services/configure.service';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';
import { MessageModule } from 'primeng/message';
import { ConfirmationService } from 'primeng/api';
import { truncateText } from '../../../../../shared/utilities/general';
import { QuotationFormService } from '../../../../services/quotation-form.service';
import { InputSearchComponent } from '../../../common/input-search/input-search.component';
import { FormatDecimalPipe } from '../../../../../shared/pipes/format-decimal.pipe';

@Component({
  selector: 'app-quotation-item-details',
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
    TableInputComponent,
    ConfigureTransactionTableComponent,
    DialogModule,
    ButtonComponent,
    InputSearchComponent,
    FormatDecimalPipe
  ],
  templateUrl: './quotation-item-details.component.html',
  styleUrl: './quotation-item-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class QuotationItemDetailsComponent {
  subscriptions: Subscription[] = [];

  _store = inject(Store);
  _fb = inject(FormBuilder);
  _formService = inject(QuotationFormService);
  _ledgerMapper = inject(LedgerMapperService);
  _configureService = inject(ConfigureService);
  _masterDataService = inject(MasterDataService);
  _localStorageService = inject(LocalStorageService);
  _confirmationService = inject(ConfirmationService);
  _lookupMasterDataService = inject(LookupMasterDataService);

  appConfig = new AppConfig(this._fb);

  quotationLedger: ILedger[] = [];
  stockItemLedgerData: IStockItemLedgerDataModel[] = [];

  configureDialog: boolean = false;

  configureList: IConfigureListModel[] = [
    { name: 'GST', value: 'GST' },
    { name: 'Total Amount', value: 'total' }
  ];

  tableName: EConfigTableName = EConfigTableName.QUOTATION_ITEM_DETAILS;
  buttonType = EButtonType;

  ngOnInit(): void {
    this.subscriptions.push(
      this._store.select(selectMasterData).subscribe((masterData) => {
        this.stockItemLedgerData = this._masterDataService.getMasterData(masterData, EMasterDataType.STOCK_ITEMS);
      })
    );
    this.subscriptions.push(
      this._ledgerMapper.getLedgers$([ELedgerType.QUOTATION_LEDGER]).subscribe((res) => {
        this.quotationLedger = res[ELedgerType.QUOTATION_LEDGER];
      })
    );

    this.fetchConfigureSetting();
  }

  get quotationItems() {
    return this._formService.quotationItemDetailsForm;
  }

  addNewItem() {
    this._formService.addQuotationItemDetails();
  }

  removeItem(index: number) {
    this._formService.removeQuotationItemDetails(index);
  }

  moveToAdditionalItem(index: number) {
    this._confirmationService.confirm({
      message: `Are you sure you want to move item <b>${truncateText(this.quotationItems.at(index).get('itemName')?.value)}</b> into additional item!`,
      header: 'Confirmation',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this._formService.moveQuotationItemToAdditionalItem(index);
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
    this.quotationItems.at(index).get('stockItemUnit')?.setValue(item?.stockUnit);
  }

  onItemNameSelected(index: number, tEntity: IStockItemLedgerDataModel) {
    this.quotationItems
      .at(index)
      .get('itemName')
      ?.setValue(tEntity?.stockItem || null);
    this.quotationItems
      .at(index)
      .get('itemNameGUID')
      ?.setValue(tEntity?.guid || null);
    this.quotationItems
      .at(index)
      .get('stockItemUnit')
      ?.setValue(tEntity?.stockUnit || null);
  }

  onServiceLedgerSelected(index: number, tEntity: ILedger) {
    this.quotationItems
      .at(index)
      .get('itemName')
      ?.setValue(tEntity?.mailingName || tEntity?.ledger || null);
    this.quotationItems
      .at(index)
      .get('itemNameGUID')
      ?.setValue(tEntity?.guid || null);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

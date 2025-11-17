import { Component, inject } from '@angular/core';
import { ControlContainer, FormBuilder, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';
import { PanelModule } from 'primeng/panel';
import { TableModule } from 'primeng/table';
import { TableInputComponent } from '../../../../../shared/components/table-input/table-input.component';
import { DialogModule } from 'primeng/dialog';
import { ToolbarModule } from 'primeng/toolbar';
import { ConfigureTransactionTableComponent } from '../../../common/configure-transaction-table/configure-transaction-table.component';
import { ILedgerDataModel, IStockItemLedgerDataModel } from '../../../../../shared/models/tallyMasterData.model';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { AppConfig } from '../../../../../shared/models/appConfig.model';
import { EConfigTableName, IConfigureListModel } from '../../../../../shared/models/configure.model';
import { ELedgerType, ILedger } from '../../../../../shared/models/ledger.model';
import { LocalStorageService } from '../../../../../shared/services/localstorage.service';
import { MasterDataService } from '../../../../../shared/services/master-data.service';
import { ConfigureService } from '../../../../services/configure.service';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { TagModule } from 'primeng/tag';
import { AsyncPipe } from '@angular/common';
import { TooltipModule } from 'primeng/tooltip';
import { EButtonType } from '../../../../../shared/models/button.model';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { MessageModule } from 'primeng/message';
import { QuotationFormService } from '../../../../services/quotation-form.service';
import { InputSearchComponent } from '../../../common/input-search/input-search.component';
import { selectMasterData } from '../../../../../state/master-data/master-data.selector';
import { EMasterDataType } from '../../../../../shared/models/masterData.model';
import { FormatDecimalPipe } from '../../../../../shared/pipes/format-decimal.pipe';

@Component({
  selector: 'app-quotation-additional-details',
  imports: [
    PanelModule,
    TableModule,
    ReactiveFormsModule,
    TooltipModule,
    TagModule,
    AsyncPipe,
    MessageModule,
    DialogModule,
    ToolbarModule,
    TableInputComponent,
    ConfigureTransactionTableComponent,
    ButtonComponent,
    InputSearchComponent,
    FormatDecimalPipe
  ],
  templateUrl: './quotation-additional-details.component.html',
  styleUrl: './quotation-additional-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class QuotationAdditionalDetailsComponent {
  _fb = inject(FormBuilder);
  _formService = inject(QuotationFormService);
  _masterDataService = inject(MasterDataService);
  _store = inject(Store);
  _configureService = inject(ConfigureService);
  _localStorageService = inject(LocalStorageService);
  _ledgerMapper = inject(LedgerMapperService);
  addLedgerData: ILedgerDataModel[] = [];
  stockItemLedgerData: IStockItemLedgerDataModel[] = [];
  configureDialog: boolean = false;
  subscriptions: Subscription[] = [];
  configureList: IConfigureListModel[] = [
    { name: 'GST', value: 'GST' },
    { name: 'Total Amount', value: 'totalAmount' }
  ];
  buttonType = EButtonType;
  appConfig = new AppConfig(this._fb);
  tableName: EConfigTableName = EConfigTableName.QUOTATION_ADD_ITEM_DETAILS;

  ngOnInit() {
    this.subscriptions.push(
      this._ledgerMapper.getLedgers$([ELedgerType.QUOTATION_LEDGER]).subscribe((res) => {
        this.addLedgerData = res[ELedgerType.QUOTATION_LEDGER];
      })
    );

    this.subscriptions.push(
      this._store.select(selectMasterData).subscribe((masterData) => {
        this.stockItemLedgerData = this._masterDataService.getMasterData(masterData, EMasterDataType.STOCK_ITEMS);
      })
    );
    this.removeItem(0);
    this.fetchConfigureSetting();
  }

  get additionalItems() {
    return this._formService.quotationAdditionalDetailsForm;
  }

  removeItem(index: number): void {
    this._formService.removeQuotationAdditionalDetails(index);
  }

  // add new items
  addNewItem() {
    this._formService.addQuotationAdditionalDetails();
  }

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

  onServiceLedgerSelected(index: number, tEntity: ILedger) {
    this.additionalItems
      .at(index)
      .get('additionalItemName')
      ?.setValue(tEntity?.mailingName || tEntity?.ledger || null);
    this.additionalItems
      .at(index)
      .get('additionalItemNameGUID')
      ?.setValue(tEntity?.guid || null);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

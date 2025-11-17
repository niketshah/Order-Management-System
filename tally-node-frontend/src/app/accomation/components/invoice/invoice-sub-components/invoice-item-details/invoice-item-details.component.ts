import { Component, inject } from '@angular/core';
import { ControlContainer, FormBuilder, FormGroupDirective } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TableInputComponent } from '../../../../../shared/components/table-input/table-input.component';
import { LedgerSelectComponent } from '../../../../../shared/components/ledger-select/ledger-select.component';
import { ReactiveFormsModule } from '@angular/forms';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';
import { Subscription } from 'rxjs';
import { IConfigureListModel } from '../../../../../shared/models/configure.model';
import { IStockItemLedgerDataModel } from '../../../../../shared/models/tallyMasterData.model';
import { AppConfig } from '../../../../../shared/models/appConfig.model';
import { PanelModule } from 'primeng/panel';
import { InvoiceFormService } from '../../../../services/invoice-form.service';
import { selectMasterData } from '../../../../../state/master-data/master-data.selector';
import { MasterDataService } from '../../../../../shared/services/master-data.service';
import { Store } from '@ngrx/store';
import { EMasterDataType } from '../../../../../shared/models/masterData.model';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { ToolbarModule } from 'primeng/toolbar';
import { AsyncPipe } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ConfigureTransactionTableComponent } from '../../../common/configure-transaction-table/configure-transaction-table.component';
import { ConfirmationService } from 'primeng/api';
import { ConfigureService } from '../../../../services/configure.service';
import { LocalStorageService } from '../../../../../shared/services/localstorage.service';
import { MessageModule } from 'primeng/message';
import { EItemFieldName } from '../../../../../shared/models/invoice.model';
import { LookupMasterDataService } from '../../../../../shared/services/lookup-master-data.service';
import { InputSearchComponent } from '../../../common/input-search/input-search.component';
import { ELedgerType, ILedger } from '../../../../../shared/models/ledger.model';
import { FormatDecimalPipe } from '../../../../../shared/pipes/format-decimal.pipe';
import { MessageHandlerService } from '../../../../../shared/services/message-handler.service';
@Component({
  selector: 'app-invoice-item-details',
  imports: [
    TableModule,
    ButtonModule,
    TagModule,
    ReactiveFormsModule,
    PanelModule,
    ButtonComponent,
    TableInputComponent,
    ToolbarModule,
    DialogModule,
    ConfigureTransactionTableComponent,
    AsyncPipe,
    MessageModule,
    InputSearchComponent,
    FormatDecimalPipe
  ],
  templateUrl: './invoice-item-details.component.html',
  styleUrl: './invoice-item-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class InvoiceItemDetailsComponent {
  subscriptions: Subscription[] = [];

  _store = inject(Store);
  _fb = inject(FormBuilder);
  _formService = inject(InvoiceFormService);
  _ledgerMapper = inject(LedgerMapperService);
  _configureService = inject(ConfigureService);
  _masterDataService = inject(MasterDataService);
  _localStorageService = inject(LocalStorageService);
  _confirmationService = inject(ConfirmationService);
  _lookupMasterDataService = inject(LookupMasterDataService);
  _messageHandlerService = inject(MessageHandlerService);

  appConfig = new AppConfig(this._fb);

  invoiceLedger: ILedger[] = [];
  stockItemLedgerData: IStockItemLedgerDataModel[] = [];

  configureDialog: boolean = false;
  DeleteRowDialog = false;
  deleteRowIndex: number | null = null;

  configureList: IConfigureListModel[] = [
    { name: 'CGST', value: 'CGST' },
    { name: 'SGST ', value: 'SGST' },
    { name: 'IGST', value: 'IGST' },
    { name: 'Total Amount', value: 'total' }
  ];

  tableName: string = 'InvoiceItemDetails';
  buttonType = EButtonType;
  itemFieldName = EItemFieldName;
  fieldName!: EItemFieldName;

  ngOnInit(): void {
    this.subscriptions.push(
      this._store.select(selectMasterData).subscribe((masterData) => {
        this.stockItemLedgerData = this._masterDataService.getMasterData(masterData, EMasterDataType.STOCK_ITEMS);
      })
    );

    this.subscriptions.push(
      this._ledgerMapper.getLedgers$([ELedgerType.INVOICE_LEDGER]).subscribe((res) => {
        this.invoiceLedger = res[ELedgerType.INVOICE_LEDGER];
      })
    );
    this.fetchConfigureSetting();
  }

  get invoiceItems() {
    return this._formService.invoiceItemDetailForm;
  }

  addNewItem() {
    this._formService.addInvoiceItemDetails();
  }

  removeItem(index: number) {
    this.deleteRowIndex = index;
    this.DeleteRowDialog = true;
  }
  confirmRemoveItem() {
    if (this.deleteRowIndex !== null) {
      this._formService.removeInvoiceItemDetails(this.deleteRowIndex);
      this._messageHandlerService.handleSuccess('Line item removed successfully.');
      this.deleteRowIndex = null;
    }
    this.DeleteRowDialog = false;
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

  onItemNameSelected(index: number, tEntity: IStockItemLedgerDataModel) {
    this.invoiceItems
      .at(index)
      .get('itemName')
      ?.setValue(tEntity?.stockItem || null);
    this.invoiceItems
      .at(index)
      .get('itemNameGUID')
      ?.setValue(tEntity?.guid || null);
    this.invoiceItems
      .at(index)
      .get('stockItemUnit')
      ?.setValue(tEntity?.stockUnit || null);
  }

  onServiceLedgerSelected(index: number, tEntity: ILedger) {
    this.invoiceItems
      .at(index)
      .get('itemName')
      ?.setValue(tEntity?.mailingName || tEntity?.ledger || null);
    this.invoiceItems
      .at(index)
      .get('itemNameGUID')
      ?.setValue(tEntity?.guid || null);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

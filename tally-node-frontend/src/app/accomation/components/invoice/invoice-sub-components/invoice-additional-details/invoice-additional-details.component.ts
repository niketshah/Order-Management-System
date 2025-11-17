import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { PanelModule } from 'primeng/panel';
import { FormBuilder, FormArray, FormsModule, FormGroupDirective, ControlContainer } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InvoiceFormService } from '../../../../services/invoice-form.service';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';
import { TableInputComponent } from '../../../../../shared/components/table-input/table-input.component';
import { TableModule } from 'primeng/table';
import { AppConfig } from '../../../../../shared/models/appConfig.model';
import { ILedgerDataModel, IStockItemLedgerDataModel } from '../../../../../shared/models/tallyMasterData.model';
import { TagModule } from 'primeng/tag';
import { ToolbarModule } from 'primeng/toolbar';
import { ConfigureTransactionTableComponent } from '../../../common/configure-transaction-table/configure-transaction-table.component';
import { IConfigureListModel } from '../../../../../shared/models/configure.model';
import { DialogModule } from 'primeng/dialog';
import { ConfigureService } from '../../../../services/configure.service';
import { LocalStorageService } from '../../../../../shared/services/localstorage.service';
import { Subscription } from 'rxjs';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { ELedgerType, ILedger } from '../../../../../shared/models/ledger.model';
import { MasterDataService } from '../../../../../shared/services/master-data.service';
import { Store } from '@ngrx/store';
import { MessageModule } from 'primeng/message';
import { InputSearchComponent } from '../../../common/input-search/input-search.component';
import { selectMasterData } from '../../../../../state/master-data/master-data.selector';
import { EMasterDataType } from '../../../../../shared/models/masterData.model';
import { FormatDecimalPipe } from '../../../../../shared/pipes/format-decimal.pipe';
import { MessageHandlerService } from '../../../../../shared/services/message-handler.service';

@Component({
  selector: 'app-invoice-additional-details',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    PanelModule,
    ButtonComponent,
    TableInputComponent,
    TableModule,
    TagModule,
    ToolbarModule,
    ConfigureTransactionTableComponent,
    DialogModule,
    MessageModule,
    InputSearchComponent,
    FormatDecimalPipe
  ],
  templateUrl: './invoice-additional-details.component.html',
  styleUrl: './invoice-additional-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class InvoiceAdditionalDetailsComponent {
  _fb = inject(FormBuilder);
  _formService = inject(InvoiceFormService);
  _masterDataService = inject(MasterDataService);
  _store = inject(Store);
  _configureService = inject(ConfigureService);
  _localStorageService = inject(LocalStorageService);
  _ledgerMapper = inject(LedgerMapperService);
  _messageHandlerService = inject(MessageHandlerService);

  stockItemLedgerData: IStockItemLedgerDataModel[] = [];
  addLedgerData: ILedgerDataModel[] = [];
  configureDialog: boolean = false;
  DeleteRowDialog = false;
  deleteRowIndex: number | null = null;
  subscriptions: Subscription[] = [];
  configureList: IConfigureListModel[] = [
    { name: 'CGST', value: 'CGST' },
    { name: 'SGST', value: 'SGST' },
    { name: 'IGST', value: 'IGST' },
    { name: 'Total Amount', value: 'totalAmount' }
  ];
  buttonType = EButtonType;
  appConfig = new AppConfig(this._fb);
  showAddLedgerDialog: boolean = false;
  tableName: string = 'InvoiceAdditionalItemDetails';

  ngOnInit() {
    this.subscriptions.push(
      this._ledgerMapper.getLedgers$([ELedgerType.INVOICE_LEDGER]).subscribe((res) => {
        this.addLedgerData = res[ELedgerType.INVOICE_LEDGER];
      })
    );

    this.subscriptions.push(
      this._store.select(selectMasterData).subscribe((masterData) => {
        this.stockItemLedgerData = this._masterDataService.getMasterData(masterData, EMasterDataType.STOCK_ITEMS);
      })
    );

    this.fetchConfigureSetting();
  }

  get additionalItems() {
    return this._formService.invoiceAdditionalDetailsForm;
  }

  removeItem(index: number) {
    this.deleteRowIndex = index;
    this.DeleteRowDialog = true;
  }

  confirmRemoveItem() {
    if (this.deleteRowIndex !== null) {
      this._formService.removeInvoiceAdditionalDetails(this.deleteRowIndex);
      this._messageHandlerService.handleSuccess('Line item removed successfully.');
      this.deleteRowIndex = null;
    }
    this.DeleteRowDialog = false;
  }

  // add new items
  addNewItem() {
    this._formService.addInvoiceAdditionalDetails();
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

  onCloseDialog() {
    this.showAddLedgerDialog = false;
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
      .get('ledgerName')
      ?.setValue(tEntity?.mailingName || tEntity?.ledger || null);
    this.additionalItems
      .at(index)
      .get('ledgerNameGUID')
      ?.setValue(tEntity?.guid || null);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

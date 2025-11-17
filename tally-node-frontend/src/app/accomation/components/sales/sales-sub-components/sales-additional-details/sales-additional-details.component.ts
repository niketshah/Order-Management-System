import { Component, inject } from '@angular/core';
import { ControlContainer, FormBuilder, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';
import { PanelModule } from 'primeng/panel';
import { TableModule } from 'primeng/table';
import { TableInputComponent } from '../../../../../shared/components/table-input/table-input.component';
import { LedgerSelectComponent } from '../../../../../shared/components/ledger-select/ledger-select.component';
import { DialogModule } from 'primeng/dialog';
import { ToolbarModule } from 'primeng/toolbar';
import { ConfigureTransactionTableComponent } from '../../../common/configure-transaction-table/configure-transaction-table.component';
import { ILedgerDataModel } from '../../../../../shared/models/tallyMasterData.model';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { AppConfig } from '../../../../../shared/models/appConfig.model';
import { IConfigureListModel } from '../../../../../shared/models/configure.model';
import { ELedgerType } from '../../../../../shared/models/ledger.model';
import { LocalStorageService } from '../../../../../shared/services/localstorage.service';
import { MasterDataService } from '../../../../../shared/services/master-data.service';
import { ConfigureService } from '../../../../services/configure.service';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { SalesFormService } from '../../../../services/sales-form.service';
import { TagModule } from 'primeng/tag';
import { AsyncPipe } from '@angular/common';
import { TooltipModule } from 'primeng/tooltip';
import { EButtonType } from '../../../../../shared/models/button.model';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { MessageModule } from 'primeng/message';
import { EItemFieldName } from '../../../../../shared/models/sales.model';
import { FormatDecimalPipe } from '../../../../../shared/pipes/format-decimal.pipe';

@Component({
  selector: 'app-sales-additional-details',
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
    LedgerSelectComponent,
    ConfigureTransactionTableComponent,
    ButtonComponent,
    FormatDecimalPipe
  ],
  templateUrl: './sales-additional-details.component.html',
  styleUrl: './sales-additional-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class SalesAdditionalDetailsComponent {
  _fb = inject(FormBuilder);
  _formService = inject(SalesFormService);
  _masterDataService = inject(MasterDataService);
  _store = inject(Store);
  _configureService = inject(ConfigureService);
  _localStorageService = inject(LocalStorageService);
  _ledgerMapper = inject(LedgerMapperService);
  addLedgerData: ILedgerDataModel[] = [];
  configureDialog: boolean = false;
  subscriptions: Subscription[] = [];
  configureList: IConfigureListModel[] = [
    { name: 'CGST', value: 'CGST' },
    { name: 'SGST', value: 'SGST' },
    { name: 'IGST', value: 'IGST' },
    { name: 'Total Amount', value: 'totalAmount' }
  ];
  buttonType = EButtonType;
  showApplyLedgerDialog: boolean = false;
  appConfig = new AppConfig(this._fb);
  showAddLedgerDialog: boolean = false;
  tableName: string = 'SalesAdditionalItemDetails';

  ngOnInit() {
    this.subscriptions.push(
      this._ledgerMapper.getLedgers$([ELedgerType.ADD_LEDGER_SALES]).subscribe((res) => {
        this.addLedgerData = res[ELedgerType.ADD_LEDGER_SALES];
      })
    );

    this.fetchConfigureSetting();
  }

  get additionalItems() {
    return this._formService.salesAdditionalDetailsForm;
  }

  removeItem(index: number): void {
    this._formService.removeSalesAdditionalDetails(index);
  }

  // add new items
  addNewItem() {
    this._formService.addSalesAdditionalDetails();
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

  confirmApplyLedger() {
    this._formService.applyLedgerToAll('salesAddItemDetails', EItemFieldName.ADDITIONAL_LEDGER);
    this.showApplyLedgerDialog = false;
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
  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

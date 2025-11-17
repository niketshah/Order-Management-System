import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { PanelModule } from 'primeng/panel';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { ConfigureTransactionTableComponent } from '../../../common/configure-transaction-table/configure-transaction-table.component';
import { TableInputComponent } from '../../../../../shared/components/table-input/table-input.component';
import { IConfigureListModel } from '../../../../../shared/models/configure.model';
import { ControlContainer, FormBuilder, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';
import { AppConfig } from '../../../../../shared/models/appConfig.model';
import { ExpenseFormService } from '../../../../services/expense-form.service';
import { ToolbarModule } from 'primeng/toolbar';
import { LedgerSelectComponent } from '../../../../../shared/components/ledger-select/ledger-select.component';
import { ILedgerDataModel } from '../../../../../shared/models/tallyMasterData.model';
import { MasterDataService } from '../../../../../shared/services/master-data.service';
import { Store } from '@ngrx/store';
import { DialogModule } from 'primeng/dialog';
import { ConfigureService } from '../../../../services/configure.service';
import { LocalStorageService } from '../../../../../shared/services/localstorage.service';
import { AsyncPipe } from '@angular/common';
import { Subscription } from 'rxjs';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { ELedgerType } from '../../../../../shared/models/ledger.model';
import { TagModule } from 'primeng/tag';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../../shared/models/button.model';
import { MessageModule } from 'primeng/message';
import { EItemFieldName } from '../../../../../shared/models/expense.model';
import { FormatDecimalPipe } from '../../../../../shared/pipes/format-decimal.pipe';

@Component({
  selector: 'app-expense-additional-details',
  imports: [
    PanelModule,
    TableModule,
    TooltipModule,
    TagModule,
    MessageModule,
    AsyncPipe,
    ConfigureTransactionTableComponent,
    TableInputComponent,
    ReactiveFormsModule,
    ToolbarModule,
    LedgerSelectComponent,
    DialogModule,
    ButtonComponent,
    FormatDecimalPipe
  ],
  templateUrl: './expense-additional-details.component.html',
  styleUrl: './expense-additional-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class ExpenseAdditionalDetailsComponent implements OnInit, OnDestroy {
  _formService = inject(ExpenseFormService);
  _masterDataService = inject(MasterDataService);
  _store = inject(Store);
  _configureService = inject(ConfigureService);
  _localStorageService = inject(LocalStorageService);
  _ledgerMapper = inject(LedgerMapperService);
  _fb = inject(FormBuilder);
  purchaseLedgerData: ILedgerDataModel[] = [];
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
  tableName: string = 'AdditionalItemDetails';

  ngOnInit() {
    this.subscriptions.push(
      this._ledgerMapper.getLedgers$([ELedgerType.ADD_LEDGER_EXPENSE]).subscribe((res) => {
        this.purchaseLedgerData = res[ELedgerType.ADD_LEDGER_EXPENSE];
      })
    );
    this.fetchConfigureSetting();
  }

  get additionalItems() {
    return this._formService.expenseAdditionalDetailsForm;
  }

  removeItem(index: number): void {
    this._formService.removeExpenseAdditionalDetails(index);
  }
  addNewItem() {
    this._formService.addExpenseAdditionalDetails();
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
    this._formService.applyLedgerToAll('expenseAddItemDetails', EItemFieldName.ADDITIONAL_LEDGER);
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

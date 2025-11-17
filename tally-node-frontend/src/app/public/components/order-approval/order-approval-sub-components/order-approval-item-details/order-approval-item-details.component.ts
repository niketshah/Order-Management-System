import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { IStockItemLedgerDataModel } from '../../../../../shared/models/tallyMasterData.model';
import { Subscription } from 'rxjs';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { OrderApprovalFormService } from '../../../../services/order-approval-form.service';
import { AppConfig } from '../../../../../shared/models/appConfig.model';
import { MasterDataService } from '../../../../../shared/services/master-data.service';
import { LocalStorageService } from '../../../../../shared/services/localstorage.service';
import { ConfirmationService } from 'primeng/api';
import { IConfigureListModel } from '../../../../../shared/models/configure.model';
import { EButtonType } from '../../../../../shared/models/button.model';
import { DialogModule } from 'primeng/dialog';
import { PanelModule } from 'primeng/panel';
import { TagModule } from 'primeng/tag';
import { MessageModule } from 'primeng/message';
import { TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { TableInputComponent } from '../../../../../shared/components/table-input/table-input.component';
import { ToolbarModule } from 'primeng/toolbar';
import { AsyncPipe } from '@angular/common';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';
import { FormatDecimalPipe } from '../../../../../shared/pipes/format-decimal.pipe';
import { OrderStockMasterService } from '../../../../../accomation/services/order-stock-master.service';
import { IOrderStockMasters } from '../../../../../shared/models/order-stock-master.model';

@Component({
  selector: 'app-order-approval-item-details',
  imports: [
    ReactiveFormsModule,
    DialogModule,
    PanelModule,
    TagModule,
    MessageModule,
    TableModule,
    TooltipModule,
    TableInputComponent,
    ToolbarModule,
    AsyncPipe,
    ButtonComponent,
    FormatDecimalPipe
  ],
  templateUrl: './order-approval-item-details.component.html',
  styleUrl: './order-approval-item-details.component.scss'
})
export class OrderApprovalItemDetailsComponent implements OnInit, OnDestroy {
  subscriptions: Subscription[] = [];

  _fb = inject(FormBuilder);
  _formService = inject(OrderApprovalFormService);
  _masterDataService = inject(MasterDataService);
  _localStorageService = inject(LocalStorageService);
  _confirmationService = inject(ConfirmationService);
  _orderStockMasterService = inject(OrderStockMasterService);
  appConfig = new AppConfig(this._fb);

  stockItemLedgerData: IOrderStockMasters[] = [];

  buttonType = EButtonType;

  ngOnInit(): void {
    this._orderStockMasterService.getAllOrderStockMaster('').subscribe({
      next: (res) => {
        this.stockItemLedgerData = res.data;
      }
    });
  }

  get orderApprovalItems() {
    return this._formService.orderApprovalItemDetailsForm;
  }

  addNewItem() {
    this._formService.addOrderApprovalItemDetails();
  }

  removeItem(index: number) {
    this._formService.removeExpenseDetails(index);
  }

  applySelections(selectedData: IConfigureListModel[]) {
    this.appConfig.filterPage.fields = selectedData;
  }

  onStockItemLedgerChange(item: IStockItemLedgerDataModel, index: number) {
    this.orderApprovalItems.at(index).get('stockItemUnit')?.setValue(item?.stockUnit);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

import { Component, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { Subject, Subscription, takeUntil } from 'rxjs';
import { MasterDataService } from '../../../shared/services/master-data.service';
import { selectMasterData } from '../../../state/master-data/master-data.selector';
import { IStockItemLedgerDataModel } from '../../../shared/models/tallyMasterData.model';
import { EMasterDataType } from '../../../shared/models/masterData.model';
import { ToolbarModule } from 'primeng/toolbar';
import { SearchComponent } from '../../../shared/components/search/search.component';
import { DataView } from 'primeng/dataview';
import { NgClass } from '@angular/common';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { InputNumberModule } from 'primeng/inputnumber';
import { FormsModule } from '@angular/forms';
import { FloatLabelModule } from 'primeng/floatlabel';
import { ButtonComponent } from '../../../shared/components/button/button.component';
import { EButtonType } from '../../../shared/models/button.model';
import { MessageHandlerService } from '../../../shared/services/message-handler.service';
import { OrderApprovalService } from '../../services/order-approval.service';
import { IOrderApproval, IOrderApprovalItemDetails } from '../../models/order-approval.model';
import { toFixedNumber } from '../../../shared/utilities/general';
import { LocalStorageService } from '../../../shared/services/localstorage.service';
import { ILedger } from '../../../shared/models/ledger.model';
import { IOrderStockMasters } from '../../../shared/models/order-stock-master.model';
import { OrderStockMasterService } from '../../../accomation/services/order-stock-master.service';

@Component({
  selector: 'app-stock-list',
  imports: [ToolbarModule, SearchComponent, DataView, NgClass, TagModule, ButtonModule, InputNumberModule, FormsModule, FloatLabelModule, ButtonComponent],
  templateUrl: './stock-list.component.html',
  styleUrl: './stock-list.component.scss'
})
export class StockListComponent {
  subscriptions: Subscription[] = [];
  destroy$ = new Subject<void>();

  _store = inject(Store);
  _masterDataService = inject(MasterDataService);
  _messageHandlerService = inject(MessageHandlerService);
  _orderApprovalService = inject(OrderApprovalService);
  _localStorageService = inject(LocalStorageService);
  _orderStockMasterService = inject(OrderStockMasterService);

  filteredData: IOrderStockMasters[] = [];
  stockItemLedgerData: IOrderStockMasters[] = [];
  ledgers: ILedger[] = [];

  buttonType = EButtonType;

  ngOnInit(): void {
    this.fetchStockItems();
    this.fetchPartyLedgers();
  }

  fetchStockItems() {
    this._orderStockMasterService.getAllOrderStockMaster('').subscribe({
      next: (res) => {
        this.stockItemLedgerData = res.data?.filter((e) => e.rate) || [];
        this.filteredData = JSON.parse(JSON.stringify([...this.stockItemLedgerData]));
      }
    });
  }

  fetchPartyLedgers() {
    this._store.select(selectMasterData).subscribe((masterData) => {
      const ledgerWithGroup = this._masterDataService.getMasterData(masterData, EMasterDataType.LEDGERS);

      if (!ledgerWithGroup) {
        return;
      }
      this.ledgers = [];
      Object.keys(ledgerWithGroup).forEach((groupName) => {
        if (ledgerWithGroup[groupName].length) {
          this.ledgers.push(...ledgerWithGroup[groupName]);
        }
      });
      this.ledgers.sort((a, b) => a.ledger?.localeCompare(b.ledger));
    });
  }

  filterGlobal(event: string) {
    this.filteredData = this.stockItemLedgerData.filter((item) => {
      return item.name.toLowerCase().includes(event);
    });
  }

  onBuyBtnClick() {
    const itemWithQty = this.filteredData.filter((e) => !!e.qty);
    if (!itemWithQty.length) {
      return this._messageHandlerService.handleError({ error: { message: 'Minimum 1 item is required with qty' } });
    }
    const partyLedgerGUID = this._localStorageService.getPartyGUID();
    const partyLedger = this.ledgers?.find((e) => e.guid === partyLedgerGUID);
    if (!partyLedger) {
      return this._messageHandlerService.handleError({ error: { message: 'Party ledger not found! please contact administrator' } });
    }
    const value: IOrderApproval = {
      baseTotal: 0,
      grandTotal: 0,
      isRoundOfCleared: false,
      itemBaseTotal: 0,
      partyLedger: partyLedger.ledger,
      partyLedgerGUID: partyLedger.guid,
      roundOfAmount: 0,
      orderApprovalItemDetails: []
    };
    itemWithQty.forEach((item) => {
      let amount = item.rate ?? 0;
      if (item.qty && item.rate) {
        amount = toFixedNumber(item.qty * item.rate);
      }
      const obj: IOrderApprovalItemDetails = {
        amount,
        description: '',
        discount: 0,
        itemName: item.name,
        quantity: item.qty,
        rate: item.rate,
        orderStockMasterId: item.id,
        stockItemUnit: item.unit
      };

      value.itemBaseTotal += toFixedNumber(amount);
      value.baseTotal += toFixedNumber(amount);
      value.orderApprovalItemDetails.push(obj);
    });

    value.grandTotal = toFixedNumber(Math.round(value.itemBaseTotal));
    value.roundOfAmount = toFixedNumber(value.grandTotal - value.itemBaseTotal);
    this._orderApprovalService.addOrderApproval(value).subscribe({
      next: (res) => {
        if (res.statusCode == 200) {
          this._messageHandlerService.handleSuccess(res.message);
          this.filteredData = JSON.parse(JSON.stringify([...this.stockItemLedgerData]));
        }
      },
      error: (err) => {
        this._messageHandlerService.handleError(err);
      }
    });
  }
}

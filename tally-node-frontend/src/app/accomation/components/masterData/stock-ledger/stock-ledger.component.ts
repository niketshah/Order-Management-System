import { Component, inject, OnInit } from '@angular/core';
import { IStockItemLedgerDataModel } from '../../../../shared/models/tallyMasterData.model';
import { EMasterDataType } from '../../../../shared/models/masterData.model';
import { MasterDataService } from '../../../../shared/services/master-data.service';
import { Store } from '@ngrx/store';
import { selectMasterData } from '../../../../state/master-data/master-data.selector';
import { Subject, Subscription, takeUntil } from 'rxjs';
import { TableComponent } from '../../common/table/table.component';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { FormBuilder, FormsModule } from '@angular/forms';
import { ETableFieldType, ITableColumn } from '../../../../shared/models/common.model';
import { ToolbarModule } from 'primeng/toolbar';
import { SearchComponent } from '../../../../shared/components/search/search.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { DialogModule } from 'primeng/dialog';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { CheckboxModule } from 'primeng/checkbox';
import { loadMasterData } from '../../../../state/master-data/master-data.action';

@Component({
  selector: 'app-stock-ledger',
  imports: [TableComponent, ToolbarModule, SearchComponent, DialogModule, ButtonComponent, FormsModule, CheckboxModule],
  templateUrl: './stock-ledger.component.html',
  styleUrl: './stock-ledger.component.scss'
})
export class StockLedgerComponent implements OnInit {
  subscriptions: Subscription[] = [];
  destroy$ = new Subject<void>();

  _store = inject(Store);
  _fb = inject(FormBuilder);
  _masterDataService = inject(MasterDataService);
  _messageHandler = inject(MessageHandlerService);
  isUnsyncOnly: boolean = false;
  appConfig = new AppConfig(this._fb);

  totalRecords: number = 0;
  filteredData: IStockItemLedgerDataModel[] = [];
  stockItemLedgerData: IStockItemLedgerDataModel[] = [];
  recordToDelete: IStockItemLedgerDataModel | null = null;
  deleteDialog: boolean = false;
  buttonType = EButtonType;

  columns: ITableColumn[] = [
    { field: 'stockItem', header: 'Stock Item', type: ETableFieldType.TEXT },
    { field: 'stockUnit', header: 'Stock Unit', type: ETableFieldType.TEXT },
    { field: 'openingBalance', header: 'Opening Balance', type: ETableFieldType.TEXT },
    { field: 'closingBalance', header: 'Closing Balance', type: ETableFieldType.TEXT },
    { field: 'closingRate', header: 'Closing Rate', type: ETableFieldType.TEXT },
    { field: 'closingValue', header: 'Closing Value', type: ETableFieldType.TEXT },
    {
      field: 'action',
      header: 'Action',
      type: ETableFieldType.ACTION,
      actionButtons: [
        {
          buttonType: EButtonType.DELETE,
          tooltipText: 'Delete Stock Ledger',
          onClick: (data: any) => this.onDelete(data),
          condition: (data: any) => data.isUnSynced == true
        }
      ]
    }
  ];

  onDelete(rowData: IStockItemLedgerDataModel): void {
    this.deleteDialog = true;
    this.recordToDelete = rowData;
  }

  ngOnInit(): void {
    this.fetchStockItems();
  }

  fetchStockItems() {
    this._store
      .select(selectMasterData)
      .pipe(takeUntil(this.destroy$))
      .subscribe((masterData) => {
        this.stockItemLedgerData = this._masterDataService.getMasterData(masterData, EMasterDataType.STOCK_ITEMS) || [];
        this.stockItemLedgerData = [...this.stockItemLedgerData].sort((a, b) => a.stockItem?.localeCompare(b.stockItem));
        this.filteredData = [...this.stockItemLedgerData];
        this.totalRecords = this.stockItemLedgerData.length;
      });
  }

  filter() {
    if (this.isUnsyncOnly) {
      this.filteredData = this.stockItemLedgerData.filter((x) => x.isUnSynced === true);
    } else {
      this.filteredData = [...this.stockItemLedgerData];
    }
  }

  filterGlobal(event: string) {
    this.filteredData = this.stockItemLedgerData.filter((item) => {
      return item.stockItem.toLowerCase().includes(event);
    });
  }
  onConfirmDelete() {
    if (!this.recordToDelete?.id) return;
    this._masterDataService.deleteStock(this.recordToDelete.id).subscribe({
      next: ({ message }) => {
        this._messageHandler.handleSuccess(message);
        this.recordToDelete = null;
        this.deleteDialog = false;
        this.fetchStockItems();
        this._store.dispatch(loadMasterData());
      },
      error: (error) => {
        this._messageHandler.handleError(error);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

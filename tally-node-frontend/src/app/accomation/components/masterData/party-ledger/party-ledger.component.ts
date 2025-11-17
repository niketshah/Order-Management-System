import { Component, inject, OnInit } from '@angular/core';
import { TableComponent } from '../../common/table/table.component';
import { Store } from '@ngrx/store';
import { MasterDataService } from '../../../../shared/services/master-data.service';
import { FormBuilder, FormsModule, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription, Subject } from 'rxjs';
import { AppConfig } from '../../../../shared/models/appConfig.model';
import { ETableFieldType, ITableColumn } from '../../../../shared/models/common.model';
import { EMasterDataType } from '../../../../shared/models/masterData.model';
import { selectMasterData } from '../../../../state/master-data/master-data.selector';
import { ToolbarModule } from 'primeng/toolbar';
import { SearchComponent } from '../../../../shared/components/search/search.component';
import { ILedger } from '../../../../shared/models/ledger.model';
import { EButtonType } from '../../../../shared/models/button.model';
import { DialogModule } from 'primeng/dialog';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { CheckboxModule } from 'primeng/checkbox';
import { loadMasterData } from '../../../../state/master-data/master-data.action';
import { InputComponent } from '../../../../shared/components/input/input.component';
import { LedgerMasterAccessService } from '../../../../public/services/ledger-master-access.service';
import { IGiveLedgerMasterAccess, IGiveLedgerMasterAccessForm } from '../../../../public/models/ledger-master-access.model';

@Component({
  selector: 'app-party-ledger',
  imports: [TableComponent, ToolbarModule, SearchComponent, DialogModule, ButtonComponent, CheckboxModule, FormsModule, ReactiveFormsModule, InputComponent],
  templateUrl: './party-ledger.component.html',
  styleUrl: './party-ledger.component.scss'
})
export class PartyLedgerComponent implements OnInit {
  subscriptions: Subscription[] = [];
  destroy$ = new Subject<void>();

  _store = inject(Store);
  _fb = inject(FormBuilder);
  _masterDataService = inject(MasterDataService);
  _localStorageService = inject(LocalStorageService);
  _messageHandler = inject(MessageHandlerService);
  _ledgerMasterAccessService = inject(LedgerMasterAccessService);

  appConfig = new AppConfig(this._fb);

  rows!: number;
  totalRecords: number = 0;
  filteredData: ILedger[] = [];
  ledgers: ILedger[] = [];
  recordToDelete: ILedger | null = null;
  deleteDialog: boolean = false;
  isSyncOnly: boolean = false;
  buttonType = EButtonType;
  displayAccessDialog: boolean = false;
  selectedLedger: ILedger | null = null;
  ledgerAccessForm: FormGroup<IGiveLedgerMasterAccessForm> = this._fb.group<IGiveLedgerMasterAccessForm>({
    mobileNo: this._fb.control(null, [Validators.required, Validators.pattern('^[0-9]{6,15}$')]),
    guid: this._fb.control(null, Validators.required)
  });

  columns: ITableColumn[] = [
    { field: 'ledger', header: 'Ledger', type: ETableFieldType.TEXT },
    { field: 'topLevelReservedGroup', header: 'Parent Group', type: ETableFieldType.TEXT },
    { field: 'subGroup', header: 'Sub Group', type: ETableFieldType.TEXT },
    { field: 'gstin', header: 'GST Number', type: ETableFieldType.TEXT },
    { field: 'mailingName', header: 'Name', type: ETableFieldType.TEXT },
    { field: 'placeOfSupply', header: 'Place of Supply', type: ETableFieldType.TEXT },
    { field: 'gstRegistrationType', header: 'GST Registration Type', type: ETableFieldType.TEXT },
    { field: 'addressLine1', header: 'Address 1', type: ETableFieldType.TEXT },
    { field: 'addressLine2', header: 'Address 2', type: ETableFieldType.TEXT },
    { field: 'addressLine3', header: 'City', type: ETableFieldType.TEXT },
    {
      field: 'action',
      header: 'Action',
      type: ETableFieldType.ACTION,
      actionButtons: [
        {
          buttonType: EButtonType.DELETE,
          tooltipText: 'Delete Party Ledger',
          onClick: (data: ILedger) => this.onDelete(data),
          condition: (data: ILedger) => !!data.isUnSynced
        },
        {
          buttonType: EButtonType.LINK,
          tooltipText: 'Give Access',
          condition: (ledger: ILedger) => !ledger.isUnSynced,
          onClick: (ledger: ILedger) => {
            this.openAccessDialog(ledger);
          }
        }
      ]
    }
  ];

  onDelete(rowData: ILedger): void {
    this.deleteDialog = true;
    this.recordToDelete = rowData;
  }

  ngOnInit(): void {
    this.rows = this.appConfig.filterPage.limit;
    this.fetchStockItems();
  }
  filter() {
    if (this.isSyncOnly) {
      this.filteredData = this.ledgers.filter((item) => item.isUnSynced);
    } else {
      this.filteredData = [...this.ledgers].sort((a, b) => a.ledger.localeCompare(b.ledger));
    }
  }

  fetchStockItems() {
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
      this.filteredData = [...this.ledgers];
      this.totalRecords = this.filteredData.length;
    });
  }

  filterGlobal(event: string) {
    this.filteredData = this.ledgers.filter((item) => {
      return (
        item.ledger?.toLowerCase().includes(event) ||
        item.topLevelReservedGroup?.toLowerCase().includes(event) ||
        item.subGroup?.toLowerCase().includes(event) ||
        item.gstin?.toLowerCase().includes(event)
      );
    });
  }

  onConfirmDelete() {
    if (!this.recordToDelete?.id) return;
    this._masterDataService.deleteLedger(this.recordToDelete.id).subscribe({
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
  openAccessDialog(ledger: ILedger) {
    this.ledgerAccessForm.reset();
    this.getLedgerAccessFormControlName('guid')?.setValue(ledger.guid);
    this.selectedLedger = ledger;
    this.displayAccessDialog = true;
  }

  closeAccessDialog() {
    this.ledgerAccessForm.reset();
    this.selectedLedger = null;
    this.displayAccessDialog = false;
  }

  onSubmitGiveAccess() {
    if (!this.selectedLedger) return;
    if (this.ledgerAccessForm.valid) {
      const formValue = this.ledgerAccessForm.getRawValue();
      this._ledgerMasterAccessService.giveLedgerMasterAccess(formValue).subscribe({
        next: (res) => {
          this._messageHandler.handleSuccess(res.message);
          this.closeAccessDialog();
        },
        error: (err) => {
          this._messageHandler.handleError(err);
        }
      });
    }
  }

  getLedgerAccessFormControlName(controlName: keyof IGiveLedgerMasterAccess) {
    return this.ledgerAccessForm.controls[controlName];
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

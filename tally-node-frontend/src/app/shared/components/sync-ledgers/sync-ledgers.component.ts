import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { DialogModule } from 'primeng/dialog';
import { StepperModule } from 'primeng/stepper';
import { EButtonType, IButtonConfig } from '../../models/button.model';
import { MessageHandlerService } from '../../services/message-handler.service';
import { ButtonComponent } from '../button/button.component';
import { StockLedgersService } from '../../../accomation/services/stock-ledger.service';
import { IUnSyncStockLedgers } from '../../models/stockLedger.model';
import { SocketConstants } from '../../constant/socket.constant';
import { SocketService } from '../../services/socket.service';
import { Subject, takeUntil } from 'rxjs';
import { Router } from '@angular/router';
import { TallyCompanyService } from '../../services/tally-company.service';
import { LocalStorageService } from '../../services/localstorage.service';
import { MasterDataService } from '../../services/master-data.service';

@Component({
  selector: 'app-sync-ledgers',
  imports: [DialogModule, ButtonComponent, StepperModule, CommonModule],
  templateUrl: './sync-ledgers.component.html',
  styleUrl: './sync-ledgers.component.scss'
})
export class SyncLedgersComponent implements OnInit {
  private readonly destroy$ = new Subject<void>();

  @Input() label!: string;
  @Input() tooltipText!: string;
  @Input({ required: true }) buttonType!: EButtonType;
  @Input({ required: true }) rounded: boolean = false;
  @Input({ required: true }) severity!: IButtonConfig['severity'];
  @Input() text!: boolean;

  @Output() onClickPushToTallyEvent: EventEmitter<any> = new EventEmitter();

  _router = inject(Router);
  _socketService = inject(SocketService);
  _masterDataService = inject(MasterDataService);
  _stockLedgersService = inject(StockLedgersService);
  _tallyCompanyService = inject(TallyCompanyService);
  _localStorageService = inject(LocalStorageService);
  _messageHandlerService = inject(MessageHandlerService);

  unSyncLedgerData: IUnSyncStockLedgers[] = [];

  buttonTypes = EButtonType;
  activeStep: number = -1;
  isDisableProceedBtn: boolean = true;
  syncLedgerDialog: boolean = false;
  existUnSyncStockLedger: boolean = false;
  existUnSyncPartyLedger: boolean = false;
  isSocketLoading: boolean = false;
  stockSyncRequestId: string | null = null;
  ledgerSyncRequestId: string | null = null;
  isEventCalledFromHere: boolean = false;

  ngOnInit(): void {
    this.handleSocketResponse();
  }

  onClickPushToTally() {
    this.isEventCalledFromHere = true;
    this.onClickPushToTallyEvent.emit();
  }

  migrateUnSyncMasterData() {
    this._masterDataService.migrateUnSyncMasterData().subscribe({
      next: (res) => {
        this.setActiveStep();
      },
      error: (err) => {
        this._messageHandlerService.handleError(err);
      }
    });
  }

  pushToTally() {
    this.onClickPushToTallyEvent.emit();
  }

  onClose() {
    this.activeStep = -1;
    this.syncLedgerDialog = false;
    this.isEventCalledFromHere = false;
  }

  syncPendingStock() {
    const mappedTallyCompanyGuid = this._tallyCompanyService.validateAndGetTallyCompany();

    if (mappedTallyCompanyGuid) {
      const companyId = this._localStorageService.getCompanyId();
      const xmlType = SocketConstants.XML_FILE_TYPE.POST_MASTER_DATA;
      this.isSocketLoading = true;
      this._socketService.sendMessage({
        event: SocketConstants.EVENT_TYPE.POST_XML_DATA,
        data: {
          jsonData: {
            xmlType: SocketConstants.XML_FILE_TYPE.POST_COMPANY_STOCK
          },
          mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid,
          xmlType,
          companyId: companyId
        }
      });
    }
  }

  syncPendingLedgers() {
    const mappedTallyCompanyGuid = this._tallyCompanyService.validateAndGetTallyCompany();

    if (mappedTallyCompanyGuid) {
      const companyId = this._localStorageService.getCompanyId();
      const xmlType = SocketConstants.XML_FILE_TYPE.POST_MASTER_DATA;
      this.isSocketLoading = true;
      this._socketService.sendMessage({
        event: SocketConstants.EVENT_TYPE.POST_XML_DATA,
        data: {
          jsonData: {
            xmlType: SocketConstants.XML_FILE_TYPE.POST_COMPANY_LEDGER
          },
          mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid,
          xmlType,
          companyId: companyId
        }
      });
    }
  }

  handleSocketResponse() {
    this._socketService.message$.pipe(takeUntil(this.destroy$)).subscribe((res) => {
      if (!this.isEventCalledFromHere) {
        return;
      }
      if (200 === res.status) {
        switch (res.event) {
          case SocketConstants.EVENT_TYPE.POST_XML_DATA_RESPONSE:
            {
              const { isCreated, errorMsg, xmlType } = res.data;
              if (SocketConstants.XML_FILE_TYPE.POST_MASTER_DATA === xmlType) {
                this.isSocketLoading = false;
                if (isCreated) {
                  if (this.activeStep === 1) {
                    this.existUnSyncStockLedger = false;
                    this.stockSyncRequestId = this._tallyCompanyService.reSyncStockLedgerData();
                  } else if (this.activeStep === 2) {
                    this.existUnSyncPartyLedger = false;
                    this.ledgerSyncRequestId = this._tallyCompanyService.reSyncLedgerData();
                  }
                } else {
                  this._messageHandlerService.handleError({ error: { message: errorMsg } });
                }
              }
            }
            break;
          case SocketConstants.EVENT_TYPE.TALLY_DATA_RECEIVED_FROM_EXC:
            {
              const { xmlType, requestId } = res.data;
              if (SocketConstants.XML_FILE_TYPE.GET_STOCK_ITEMS === xmlType && requestId === this.stockSyncRequestId) {
                this.stockSyncRequestId = null;
                this.migrateUnSyncMasterData();
              } else if (SocketConstants.XML_FILE_TYPE.GET_LEDGERS === xmlType && requestId === this.ledgerSyncRequestId) {
                this.ledgerSyncRequestId = null;
                this.migrateUnSyncMasterData();
              }
            }
            break;
          default:
            break;
        }
      } else if (422 === res.status) {
        const { existUnSyncStockLedger, existUnSyncPartyLedger } = res.data;
        this.existUnSyncStockLedger = existUnSyncStockLedger;
        this.existUnSyncPartyLedger = existUnSyncPartyLedger;
        this.syncLedgerDialog = true;
        this.setActiveStep();
      }
    });
  }

  setActiveStep() {
    if (this.existUnSyncStockLedger) {
      this.activeStep = 1;
    } else if (this.existUnSyncPartyLedger) {
      this.activeStep = 2;
    } else {
      this.isDisableProceedBtn = false;
      this._messageHandlerService.handleSuccess('Sync Master Data successfully !!!!');
      this.activeStep = 3;
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

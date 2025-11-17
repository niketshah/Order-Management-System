import { Component, inject } from '@angular/core';
import { ToolbarModule } from 'primeng/toolbar';
import { SalesHeaderComponent } from '../sales-sub-components/sales-header/sales-header.component';
import { SalesFormWrapperComponent } from '../sales-sub-components/sales-form-wrapper/sales-form-wrapper.component';
import { AddLedgerComponent } from '../../common/add-ledger/add-ledger.component';
import { AddStockLedgerComponent } from '../../common/add-stock-ledger/add-stock-ledger.component';
import { SalesFormService } from '../../../services/sales-form.service';
import { MessageService } from 'primeng/api';
import { TallyCompanyService } from '../../../../shared/services/tally-company.service';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { SocketService } from '../../../../shared/services/socket.service';
import { Router } from '@angular/router';
import { interval, Subject, takeUntil } from 'rxjs';
import { ESalesListType, ESaleType } from '../../../../shared/models/sales.model';
import { SocketConstants } from '../../../../shared/constant/socket.constant';
import { SalesService } from '../../../services/sales.service';
import { TooltipModule } from 'primeng/tooltip';
import { LedgerMapperService } from '../../../services/ledger-mapper.service';
import { environment } from '../../../../../environments/environment';
import { EInvoiceStatus } from '../../../../shared/models/common.model';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { Store } from '@ngrx/store';
import { PermissionService } from '../../../services/permission.service';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { getMissingRequiredFields } from '../../../../shared/utilities/general';
import { SyncLedgersComponent } from '../../../../shared/components/sync-ledgers/sync-ledgers.component';

@Component({
  selector: 'app-add-sale',
  imports: [ToolbarModule, SalesHeaderComponent, SalesFormWrapperComponent, AddLedgerComponent, TooltipModule, AddStockLedgerComponent, ButtonComponent, SyncLedgersComponent],
  templateUrl: './add-sale.component.html',
  styleUrl: './add-sale.component.scss',
  providers: [SalesFormService, LedgerMapperService]
})
export class AddSaleComponent {
  _formService = inject(SalesFormService);
  _messageService = inject(MessageService);
  _messageHandlerService = inject(MessageHandlerService);
  _salesService = inject(SalesService);
  _store = inject(Store);
  _permissionService = inject(PermissionService);
  _tallyCompanyService = inject(TallyCompanyService);
  _localStorageService = inject(LocalStorageService);
  _socketService = inject(SocketService);
  _router = inject(Router);
  buttonType = EButtonType;
  private readonly destroy$ = new Subject<void>();
  showAddLedgerDialog: boolean = false;
  showAddStockLedgerDialog: boolean = false;
  tallyConnected: boolean = false;
  isSocketLoading: boolean = false;
  options = [
    { value: ESaleType.WITHOUT_ITEM, label: 'Without Item' },
    { value: ESaleType.WITH_ITEM, label: 'With Item' },
    { value: ESaleType.JOURNAL, label: 'Journal' }
  ];
  permissions = {
    canApprove: false,
    canPushToReview: false
  };
  ngOnInit() {
    this._formService.setNewForm();
    interval(environment.DEFAULT_TIMEOUT)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.checkFormTallyConnection();
      });
    this._store.select(selectPermissions).subscribe((permissions) => {
      this.permissions.canApprove = this._permissionService.hasPermissionInList(permissions.permissions, new Set(['Sales Inbox', 'Sales Review']), 'Approve');
      this.permissions.canPushToReview = this._permissionService.hasPermissionInList(permissions.permissions, new Set(['Sales Inbox', 'Sales Review']), 'Push to Review');
    });
    this.handleSocketResponse();
  }
  checkFormTallyConnection() {
    this.tallyConnected = this._tallyCompanyService.isTallyConnected();
  }

  onSaveClick() {
    const value = this._formService.buildPayload();
    this._salesService.addSalesWithStatus(value, EInvoiceStatus.SAVED).subscribe({
      next: (res) => {
        this._router.navigate(['/sales/list/' + ESalesListType.INBOX]);
        this._messageHandlerService.handleSuccess(res.message);
      },
      error: (error) => {
        this._messageHandlerService.handleError(error);
      }
    });
  }

  onReviewClick() {
    if (this._formService.isFormValid(this._messageService)) {
      const value = this._formService.buildPayload();
      this._salesService.addSalesWithStatus(value, EInvoiceStatus.UNDER_REVIEW).subscribe({
        next: (res) => {
          this._router.navigate(['/sales/list/' + ESalesListType.REVIEW]);
          this._messageHandlerService.handleSuccess(res.message);
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      this._formService.salesForm.markAsDirty();
      this._formService.salesForm.markAllAsTouched();
      const missingFields = getMissingRequiredFields(this._formService.salesForm);

      if (missingFields.length) {
        this._messageHandlerService.handleError({
          error: { message: `Please fill: ${missingFields.join(', ')}` }
        });
      }
    }
  }

  onPushToTallyClick() {
    if (this._formService.isFormValid(this._messageService)) {
      const value = this._formService.buildPayload();
      this.isSocketLoading = true;
      this._salesService.addSalesWithStatus(value, EInvoiceStatus.APPROVED).subscribe({
        next: (res) => {
          if (res.statusCode == 200) {
            const mappedTallyCompanyGuid = this._tallyCompanyService.validateAndGetTallyCompany();
            if (mappedTallyCompanyGuid) {
              const companyId = this._localStorageService.getCompanyId();
              let xmlType;
              switch (value.saleType) {
                case ESaleType.WITHOUT_ITEM:
                  xmlType = SocketConstants.XML_FILE_TYPE.POST_SALE_WITHOUT_ITEM;
                  break;
                case ESaleType.WITH_ITEM:
                  xmlType = SocketConstants.XML_FILE_TYPE.POST_SALE_WITH_ITEM;
                  break;

                case ESaleType.JOURNAL:
                  xmlType = SocketConstants.XML_FILE_TYPE.POST_SALE_JOURNAL;
                  break;
                default:
                  break;
              }
              if (res.data?.id) {
                this._socketService.sendMessage({
                  event: SocketConstants.EVENT_TYPE.POST_XML_DATA,
                  data: {
                    jsonData: {
                      salesId: res.data.id
                    },
                    mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid,
                    xmlType,
                    companyId: companyId
                  }
                });
              } else {
                this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Sale id not found', life: 3000 });
              }
            } else {
              this._router.navigate(['/sales/list/' + ESalesListType.REVIEW]);
            }
          } else {
            this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Sales creation unsuccessful', life: 3000 });
          }
        },
        error: (error) => {
          this.isSocketLoading = false;
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      this._formService.salesForm.markAsDirty();
      this._formService.salesForm.markAllAsTouched();
    }
  }

  handleSocketResponse() {
    this._socketService.message$.pipe(takeUntil(this.destroy$)).subscribe((res) => {
      if (200 === res.status) {
        switch (res.event) {
          case SocketConstants.EVENT_TYPE.POST_XML_DATA_RESPONSE:
            const { isCreated, errorMsg, xmlType } = res.data;
            if (
              [SocketConstants.XML_FILE_TYPE.POST_SALE_WITHOUT_ITEM, SocketConstants.XML_FILE_TYPE.POST_SALE_WITH_ITEM, SocketConstants.XML_FILE_TYPE.POST_SALE_JOURNAL].includes(
                xmlType
              )
            ) {
              this.isSocketLoading = false;
              if (isCreated) {
                this._messageService.add({
                  severity: 'info',
                  summary: 'Successful',
                  detail: 'Sales approved successfully!',
                  life: 3000
                });
                this._router.navigate(['/sales/list/', ESalesListType.ARCHIVE]);
              } else {
                this._messageService.add({
                  severity: 'error',
                  summary: 'Rejected',
                  detail: errorMsg,
                  life: 3000
                });
                this._router.navigate(['/sales/list/', ESalesListType.REVIEW]);
              }
            }
            break;
          default:
            break;
        }
      }
    });
  }

  onCloseDialog() {
    this.showAddLedgerDialog = false;
  }
  onCloseStockDialog() {
    this.showAddStockLedgerDialog = false;
  }
  onApproveClick() {
    if (!this._formService.salesForm.invalid) {
      const value = this._formService.buildPayload();
      this._salesService.addSalesWithStatus(value, EInvoiceStatus.APPROVED).subscribe({
        next: (res) => {
          if (res.statusCode == 200) {
            this._router.navigate(['/sales/list/' + ESalesListType.REVIEW]);
          } else {
            this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Sales Creation unsuccessful', life: 3000 });
          }
        },
        error: (error) => {
          this._messageService.add({ severity: 'error', summary: 'Error', detail: 'Sales Creation unsuccessful', life: 3000 });
        }
      });
    } else {
      this._formService.salesForm.markAsDirty();
      this._formService.salesForm.markAllAsTouched();
      const missingFields = getMissingRequiredFields(this._formService.salesForm); // <-- call it here

      if (missingFields.length) {
        this._messageHandlerService.handleError({
          error: { message: `Please fill: ${missingFields.join(', ')}` }
        });
      }
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

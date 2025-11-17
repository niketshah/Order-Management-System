import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { ExpenseFormService } from '../../../services/expense-form.service';
import { ReactiveFormsModule } from '@angular/forms';
import { EExpenseType, EInvoiceStatus } from '../../../../shared/models/common.model';
import { ExpenseHeaderComponent } from '../expense-sub-components/expense-header/expense-header.component';
import { ToolbarModule } from 'primeng/toolbar';
import { MessageService } from 'primeng/api';
import { Router } from '@angular/router';
import { ExpenseService } from '../../../services/expense.service';
import { EExpenseListType } from '../../../../shared/models/expense.model';
import { SocketConstants } from '../../../../shared/constant/socket.constant';
import { interval, Subject, takeUntil } from 'rxjs';
import { TallyCompanyService } from '../../../../shared/services/tally-company.service';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { SocketService } from '../../../../shared/services/socket.service';
import { AddLedgerComponent } from '../../common/add-ledger/add-ledger.component';
import { TooltipModule } from 'primeng/tooltip';
import { AddStockLedgerComponent } from '../../common/add-stock-ledger/add-stock-ledger.component';
import { LedgerMapperService } from '../../../services/ledger-mapper.service';
import { ExpenseFormWrapperComponent } from '../expense-sub-components/expense-form-wrapper/expense-form-wrapper.component';
import { environment } from '../../../../../environments/environment';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { Store } from '@ngrx/store';
import { PermissionService } from '../../../services/permission.service';
import { selectPermissions } from '../../../../state/permission/permission.selector';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { getMissingRequiredFields } from '../../../../shared/utilities/general';
import { SyncLedgersComponent } from '../../../../shared/components/sync-ledgers/sync-ledgers.component';

@Component({
  selector: 'app-add-expense',
  imports: [
    ReactiveFormsModule,
    ToolbarModule,
    ExpenseHeaderComponent,
    AddLedgerComponent,
    TooltipModule,
    AddStockLedgerComponent,
    ExpenseFormWrapperComponent,
    ButtonComponent,
    SyncLedgersComponent
  ],
  templateUrl: './add-expense.component.html',
  styleUrl: './add-expense.component.scss',
  providers: [ExpenseFormService, LedgerMapperService]
})
export class AddExpenseComponent implements OnInit, OnDestroy {
  _formService = inject(ExpenseFormService);
  _expenseService = inject(ExpenseService);
  _messageService = inject(MessageService);
  _messageHandlerService = inject(MessageHandlerService);
  _store = inject(Store);
  _permissionService = inject(PermissionService);
  _tallyCompanyService = inject(TallyCompanyService);
  _localStorageService = inject(LocalStorageService);
  _socketService = inject(SocketService);
  _router = inject(Router);
  private readonly destroy$ = new Subject<void>();
  showAddLedgerDialog: boolean = false;
  showAddStockLedgerDialog: boolean = false;
  tallyConnected: boolean = false;
  isSocketLoading: boolean = false;
  buttonType = EButtonType;
  options = [
    { value: EExpenseType.WITHOUT_ITEM, label: 'Without Item Invoice' },
    { value: EExpenseType.WITH_ITEM, label: 'With Item Invoice' },
    { value: EExpenseType.JOURNAL, label: 'Journal' }
  ];
  permissions = {
    canApprove: false,
    canPushToReview: false
  };

  ngOnInit() {
    this._formService.setNewForm();
    this._store.select(selectPermissions).subscribe((permissions) => {
      this.permissions.canApprove = this._permissionService.hasPermissionInList(permissions.permissions, new Set(['Sales Inbox', 'Sales Review']), 'Approve');
      this.permissions.canPushToReview = this._permissionService.hasPermissionInList(permissions.permissions, new Set(['Sales Inbox', 'Sales Review']), 'Push to Review');
    });
    interval(environment.DEFAULT_TIMEOUT)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.checkFormTallyConnection();
      });
    this.handleSocketResponse();
  }
  checkFormTallyConnection() {
    this.tallyConnected = this._tallyCompanyService.isTallyConnected();
  }

  onSaveClick() {
    const value = this._formService.buildExpensePayload();
    this._expenseService.addExpenseWithStatus(value, EInvoiceStatus.SAVED).subscribe({
      next: (res) => {
        if (res.statusCode == 200) {
          this._router.navigate(['/expense/list/' + EExpenseListType.INBOX]);
          this._messageService.add({ severity: 'success', summary: 'Successful', detail: res.message, life: 3000 });
        } else {
          this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Purchase/Expense Creation unsuccessful', life: 3000 });
        }
      },
      error: (err) => {
        this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Purchase/Expense Creation unsuccessful', life: 3000 });
      }
    });
  }

  onReviewClick() {
    if (this._formService.isFormValid(this._messageService)) {
      const value = this._formService.buildExpensePayload();
      this._expenseService.addExpenseWithStatus(value, EInvoiceStatus.UNDER_REVIEW).subscribe({
        next: (res) => {
          if (res.statusCode == 200) {
            this._router.navigate(['/expense/list/' + EExpenseListType.REVIEW]);
            this._messageService.add({ severity: 'success', summary: 'Successful', detail: res.message, life: 3000 });
          } else {
            this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Purchase/Expense Creation unsuccessful', life: 3000 });
          }
        },
        error: (err) => {
          this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Purchase/Expense Creation unsuccessful', life: 3000 });
        }
      });
    } else {
      this._formService.expenseForm.markAsDirty();
      this._formService.expenseForm.markAllAsTouched();
      const missingFields = getMissingRequiredFields(this._formService.expenseForm); // <-- call it here

      if (missingFields.length) {
        this._messageHandlerService.handleError({
          error: { message: `Please fill: ${missingFields.join(', ')}` }
        });
      }
    }
  }

  onPushToTallyClick() {
    if (this._formService.isFormValid(this._messageService)) {
      const value = this._formService.buildExpensePayload();
      this.isSocketLoading = true;
      this._expenseService.addExpenseWithStatus(value, EInvoiceStatus.APPROVED).subscribe({
        next: (res) => {
          if (res.statusCode == 200) {
            const mappedTallyCompanyGuid = this._tallyCompanyService.validateAndGetTallyCompany();
            if (mappedTallyCompanyGuid) {
              const companyId = this._localStorageService.getCompanyId();
              let xmlType;
              switch (value.expenseType) {
                case EExpenseType.WITHOUT_ITEM:
                  xmlType = SocketConstants.XML_FILE_TYPE.POST_EXPENSE_WITHOUT_ITEM;
                  break;
                case EExpenseType.WITH_ITEM:
                  xmlType = SocketConstants.XML_FILE_TYPE.POST_EXPENSE_WITH_ITEM;
                  break;

                case EExpenseType.JOURNAL:
                  xmlType = SocketConstants.XML_FILE_TYPE.POST_EXPENSE_JOURNAL;
                  break;
                default:
                  break;
              }
              if (res.data?.id) {
                this._socketService.sendMessage({
                  event: SocketConstants.EVENT_TYPE.POST_XML_DATA,
                  data: {
                    jsonData: {
                      expenseId: res.data.id
                    },
                    mappedTallyGuid: mappedTallyCompanyGuid.tallyGuid,
                    xmlType,
                    companyId: companyId
                  }
                });
              } else {
                this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Purchase/Expense id not found', life: 3000 });
              }
            } else {
              this._router.navigate(['/expense/list/' + EExpenseListType.REVIEW]);
            }
          } else {
            this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Purchase/Expense Creation unsuccessful', life: 3000 });
          }
        },
        error: (err) => {
          this.isSocketLoading = false;
          this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Purchase/Expense Creation unsuccessful', life: 3000 });
        }
      });
    } else {
      this._formService.expenseForm.markAsDirty();
      this._formService.expenseForm.markAllAsTouched();
    }
  }

  handleSocketResponse() {
    this._socketService.message$.pipe(takeUntil(this.destroy$)).subscribe((res) => {
      if (200 === res.status) {
        switch (res.event) {
          case SocketConstants.EVENT_TYPE.POST_XML_DATA_RESPONSE:
            const { isCreated, errorMsg, xmlType } = res.data;
            if (
              [
                SocketConstants.XML_FILE_TYPE.POST_EXPENSE_WITHOUT_ITEM,
                SocketConstants.XML_FILE_TYPE.POST_EXPENSE_WITH_ITEM,
                SocketConstants.XML_FILE_TYPE.POST_EXPENSE_JOURNAL
              ].includes(xmlType)
            ) {
              this.isSocketLoading = false;
              if (isCreated) {
                this._messageService.add({
                  severity: 'info',
                  summary: 'Successful',
                  detail: 'Purchase/Expense approved successfully!',
                  life: 3000
                });
                this._router.navigate(['/expense/list/', EExpenseListType.ARCHIVE]);
              } else {
                this._messageService.add({
                  severity: 'error',
                  summary: 'Rejected',
                  detail: errorMsg,
                  life: 3000
                });
                this._router.navigate(['/expense/list/', EExpenseListType.REVIEW]);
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
    if (!this._formService.expenseForm.invalid) {
      const value = this._formService.buildExpensePayload();
      this._expenseService.addExpenseWithStatus(value, EInvoiceStatus.APPROVED).subscribe({
        next: (res) => {
          if (res.statusCode == 200) {
            this._router.navigate(['/expense/list/' + EExpenseListType.REVIEW]);
          } else {
            this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Purchase/Expense Creation unsuccessful', life: 3000 });
          }
        },
        error: (err) => {
          this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Purchase/Expense Creation unsuccessful', life: 3000 });
        }
      });
    } else {
      this._formService.expenseForm.markAsDirty();
      this._formService.expenseForm.markAllAsTouched();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

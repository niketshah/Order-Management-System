import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { OrderApprovalFormService } from '../../../services/order-approval-form.service';
import { ReactiveFormsModule } from '@angular/forms';
import { ToolbarModule } from 'primeng/toolbar';
import { OrderApprovalHeaderComponent } from '../order-approval-sub-components/order-approval-header/order-approval-header.component';
import { TooltipModule } from 'primeng/tooltip';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { OrderApprovalFormWrapperComponent } from '../order-approval-sub-components/order-approval-form-wrapper/order-approval-form-wrapper.component';
import { OrderApprovalService } from '../../../services/order-approval.service';
import { MessageService } from 'primeng/api';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { EButtonType } from '../../../../shared/models/button.model';
import { LedgerMapperService } from '../../../../accomation/services/ledger-mapper.service';

@Component({
  selector: 'app-add-order-approval',
  imports: [ReactiveFormsModule, ToolbarModule, OrderApprovalHeaderComponent, TooltipModule, OrderApprovalFormWrapperComponent, ButtonComponent],
  templateUrl: './add-order-approval.component.html',
  styleUrl: './add-order-approval.component.scss',
  providers: [OrderApprovalFormService, LedgerMapperService]
})
export class AddOrderApprovalComponent implements OnInit, OnDestroy {
  _formService = inject(OrderApprovalFormService);
  _orderApprovalService = inject(OrderApprovalService);
  _messageService = inject(MessageService);
  _messageHandlerService = inject(MessageHandlerService);
  _router = inject(Router);
  private readonly destroy$ = new Subject<void>();
  buttonType = EButtonType;
  permissions = {
    canApprove: false
  };

  ngOnInit() {
    this._formService.setNewForm();
  }

  onSaveClick() {
    const value = this._formService.buildOrderApprovalPayload();
    this._orderApprovalService.addOrderApproval(value).subscribe({
      next: (res) => {
        if (res.statusCode == 200) {
          this._router.navigate(['public/order-approval/list']);
          this._messageService.add({ severity: 'success', summary: 'Successful', detail: res.message, life: 3000 });
        } else {
          this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Order Approval Creation unsuccessful', life: 3000 });
        }
      },
      error: (err) => {
        this._messageService.add({ severity: 'error', summary: 'Rejected', detail: 'Order Approval Creation unsuccessful', life: 3000 });
      }
    });
  }

  onApproveClick() {}

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

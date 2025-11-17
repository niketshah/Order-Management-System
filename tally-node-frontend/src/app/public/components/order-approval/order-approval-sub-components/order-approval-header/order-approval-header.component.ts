import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { OrderApprovalFormService } from '../../../../services/order-approval-form.service';
import { EButtonType } from '../../../../../shared/models/button.model';
import { Subscription } from 'rxjs';
import { IOrderApprovalForm } from '../../../../models/order-approval.model';
import { ToolbarModule } from 'primeng/toolbar';
import { AsyncPipe } from '@angular/common';
import { TagModule } from 'primeng/tag';
import { FormatDecimalPipe } from '../../../../../shared/pipes/format-decimal.pipe';
import { ButtonComponent } from '../../../../../shared/components/button/button.component';

@Component({
  selector: 'app-order-approval-header',
  imports: [ToolbarModule, AsyncPipe, TagModule, FormatDecimalPipe, ButtonComponent],
  templateUrl: './order-approval-header.component.html',
  styleUrl: './order-approval-header.component.scss'
})
export class OrderApprovalHeaderComponent implements OnInit, OnDestroy {
  _formService = inject(OrderApprovalFormService);

  buttonType = EButtonType;

  subscriptions: Subscription[] = [];

  ngOnInit() {}

  getBasicDetailForm(controlName: keyof IOrderApprovalForm) {
    return this._formService.getControls(controlName);
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

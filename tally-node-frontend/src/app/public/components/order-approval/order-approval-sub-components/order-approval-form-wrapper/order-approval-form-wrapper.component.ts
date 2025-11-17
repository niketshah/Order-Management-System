import { Component, inject } from '@angular/core';
import { OrderApprovalFormService } from '../../../../services/order-approval-form.service';
import { ReactiveFormsModule } from '@angular/forms';
import { OrderApprovalItemDetailsComponent } from '../order-approval-item-details/order-approval-item-details.component';
import { OrderApprovalBasicDetailsComponent } from '../order-approval-basic-details/order-approval-basic-details.component';

@Component({
  selector: 'app-order-approval-form-wrapper',
  imports: [ReactiveFormsModule, OrderApprovalItemDetailsComponent, OrderApprovalBasicDetailsComponent],
  templateUrl: './order-approval-form-wrapper.component.html',
  styleUrl: './order-approval-form-wrapper.component.scss'
})
export class OrderApprovalFormWrapperComponent {
  _formService = inject(OrderApprovalFormService);
}

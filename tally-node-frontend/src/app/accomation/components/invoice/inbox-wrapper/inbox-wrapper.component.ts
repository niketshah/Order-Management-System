import { Component, inject } from '@angular/core';
import { CommonService } from '../../../services/common.service';
import { BulkInboxComponent } from '../bulk-inbox/bulk-inbox.component';
import { InvoiceInboxComponent } from '../invoice-inbox/invoice-inbox.component';

@Component({
  selector: 'app-inbox-wrapper',
  imports: [BulkInboxComponent, InvoiceInboxComponent],
  templateUrl: './inbox-wrapper.component.html',
  styleUrl: './inbox-wrapper.component.scss'
})
export class InboxWrapperComponent {
  _commonService = inject(CommonService);
}

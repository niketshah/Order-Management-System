import { Component, inject } from '@angular/core';
import { CommonService } from '../../../services/common.service';
import { InboxComponent } from '../inbox/inbox.component';
import { BulkInboxComponent } from '../bulk-inbox/bulk-inbox.component';

@Component({
  selector: 'app-inbox-wrapper',
  host: { 'data-cmp': 'expense-inbox-wrapper' },
  imports: [InboxComponent, BulkInboxComponent],
  templateUrl: './inbox-wrapper.component.html',
  styleUrl: './inbox-wrapper.component.scss'
})
export class InboxWrapperComponent {
  _commonService = inject(CommonService);
}

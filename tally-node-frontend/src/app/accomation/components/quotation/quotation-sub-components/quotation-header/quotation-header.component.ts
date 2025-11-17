import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { TagModule } from 'primeng/tag';
import { ToolbarModule } from 'primeng/toolbar';
import { Subscription } from 'rxjs';
import { QuotationFormService } from '../../../../services/quotation-form.service';
import { FormatDecimalPipe } from '../../../../../shared/pipes/format-decimal.pipe';

@Component({
  selector: 'app-quotation-header',
  imports: [ToolbarModule, TagModule, AsyncPipe, FormatDecimalPipe],
  templateUrl: './quotation-header.component.html',
  styleUrl: './quotation-header.component.scss'
})
export class QuotationHeaderComponent {
  _formService = inject(QuotationFormService);
  subscriptions: Subscription[] = [];

  ngOnInit() {}
  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

import { AsyncPipe, CommonModule } from '@angular/common';
import { TagModule } from 'primeng/tag';
import { Component, inject } from '@angular/core';
import { ToolbarModule } from 'primeng/toolbar';
import { InvoiceFormService } from '../../../../services/invoice-form.service';
import { Subscription } from 'rxjs';
import { FormatDecimalPipe } from '../../../../../shared/pipes/format-decimal.pipe';
@Component({
  selector: 'app-invoice-header',
  imports: [ToolbarModule, TagModule, CommonModule, AsyncPipe, FormatDecimalPipe],
  templateUrl: './invoice-header.component.html',
  styleUrl: './invoice-header.component.scss'
})
export class InvoiceHeaderComponent {
  _formService = inject(InvoiceFormService);

  subscriptions: Subscription[] = [];

  ngOnInit() {}

  ngOnDestroy(): void {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

import { Component, inject } from '@angular/core';
import { ToolbarModule } from 'primeng/toolbar';
import { InvoiceHeaderComponent } from '../invoice-sub-components/invoice-header/invoice-header.component';
import { InvoiceFormWrapperComponent } from '../invoice-sub-components/invoice-form-wrapper/invoice-form-wrapper.component';
import { AddLedgerComponent } from '../../common/add-ledger/add-ledger.component';
import { TooltipModule } from 'primeng/tooltip';
import { AddStockLedgerComponent } from '../../common/add-stock-ledger/add-stock-ledger.component';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { InvoiceFormService } from '../../../services/invoice-form.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { InvoiceService } from '../../../../shared/services/invoice.service';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import { EButtonType } from '../../../../shared/models/button.model';
import { LedgerMapperService } from '../../../services/ledger-mapper.service';
import { MessageService } from 'primeng/api';
import { markFormGroupTouched } from '../../../../shared/utilities/general';

@Component({
  selector: 'app-add-invoice',
  imports: [ToolbarModule, InvoiceFormWrapperComponent, AddLedgerComponent, TooltipModule, AddStockLedgerComponent, ButtonComponent],
  providers: [InvoiceFormService, LedgerMapperService],
  templateUrl: './add-invoice.component.html',
  styleUrl: './add-invoice.component.scss'
})
export class AddInvoiceComponent {
  _formService = inject(InvoiceFormService);
  _messageHandlerService = inject(MessageHandlerService);
  _messageService = inject(MessageService);
  _invoiceService = inject(InvoiceService);
  _router = inject(Router);
  buttonType = EButtonType;
  showAddLedgerDialog: boolean = false;
  showAddStockLedgerDialog: boolean = false;

  ngOnInit() {
    this._formService.setNewForm();
  }

  onSaveClick() {
    if (this._formService.isFormValid(this._messageService)) {
      const value = this._formService.buildPayload();
      this._invoiceService.createInvoice(value).subscribe({
        next: (res) => {
          Store;
          this._router.navigate(['/invoice/list/']);
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      this._formService.invoiceForm.markAsDirty();
      this._formService.invoiceForm.markAllAsTouched();
      markFormGroupTouched(this._formService.invoiceForm);
    }
  }

  onCloseDialog() {
    this.showAddLedgerDialog = false;
  }

  onCloseStockDialog() {
    this.showAddStockLedgerDialog = false;
  }
}

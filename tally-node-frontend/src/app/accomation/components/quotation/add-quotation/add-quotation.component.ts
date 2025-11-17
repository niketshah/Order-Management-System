import { Component, inject } from '@angular/core';
import { ToolbarModule } from 'primeng/toolbar';
import { MessageService } from 'primeng/api';
import { LocalStorageService } from '../../../../shared/services/localstorage.service';
import { Router } from '@angular/router';
import { Subject } from 'rxjs';
import { TooltipModule } from 'primeng/tooltip';
import { LedgerMapperService } from '../../../services/ledger-mapper.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { Store } from '@ngrx/store';
import { PermissionService } from '../../../services/permission.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { QuotationFormService } from '../../../services/quotation-form.service';
import { QuotationService } from '../../../services/quotation.service';
import { QuotationHeaderComponent } from '../quotation-sub-components/quotation-header/quotation-header.component';
import { QuotationFormWrapperComponent } from '../quotation-sub-components/quotation-form-wrapper/quotation-form-wrapper.component';
import { markFormGroupTouched } from '../../../../shared/utilities/general';

@Component({
  selector: 'app-add-quotation',
  imports: [ToolbarModule, TooltipModule, ButtonComponent, QuotationHeaderComponent, QuotationFormWrapperComponent],
  templateUrl: './add-quotation.component.html',
  styleUrl: './add-quotation.component.scss',
  providers: [QuotationFormService, LedgerMapperService]
})
export class AddQuotationComponent {
  _formService = inject(QuotationFormService);
  _messageService = inject(MessageService);
  _messageHandlerService = inject(MessageHandlerService);
  _quotationService = inject(QuotationService);
  _store = inject(Store);
  _permissionService = inject(PermissionService);
  _localStorageService = inject(LocalStorageService);
  _router = inject(Router);
  buttonType = EButtonType;
  private readonly destroy$ = new Subject<void>();

  ngOnInit() {
    this._formService.setNewForm();
  }

  onSaveClick() {
    if (this._formService.isFormValid(this._messageService)) {
      const value = this._formService.buildPayload();
      this._quotationService.addQuotation(value).subscribe({
        next: (res) => {
          this._router.navigate(['/quotation/list/']);
          this._messageHandlerService.handleSuccess(res.message);
        },
        error: (error) => {
          this._messageHandlerService.handleError(error);
        }
      });
    } else {
      markFormGroupTouched(this._formService.quotationForm);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}

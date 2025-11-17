import { Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { DialogModule } from 'primeng/dialog';
import { TableModule } from 'primeng/table';
import { QuotationSetupFormService } from '../../../services/quotation-setup-form.service';
import { ButtonComponent } from '../../../../shared/components/button/button.component';
import { EButtonType } from '../../../../shared/models/button.model';
import { PanelModule } from 'primeng/panel';
import { ReactiveFormsModule } from '@angular/forms';
import { TableInputComponent } from '../../../../shared/components/table-input/table-input.component';
import { LedgerSelectComponent } from '../../../../shared/components/ledger-select/ledger-select.component';
import { IGstRegistrationModel } from '../../../../shared/models/tallyMasterData.model';
import { InputSelectComponent } from '../../../../shared/components/input-select/input-select.component';
import { IQuotationSetup } from '../../../../shared/models/quotationSetup.model';
import { Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { selectMasterData } from '../../../../state/master-data/master-data.selector';
import { MasterDataService } from '../../../../shared/services/master-data.service';
import { EMasterDataType } from '../../../../shared/models/masterData.model';
import { QuotationSetupService } from '../../../services/quotationSetup.service';
import { MessageHandlerService } from '../../../../shared/services/message-handler.service';
import { markFormGroupTouched } from '../../../../shared/utilities/general';
import { selectLookupMasterData } from '../../../../state/lookup-master-data/lookup-master-data.selector';
import { ELookupMasterDataType, ILookupMasterDataModel } from '../../../../shared/models/lookupMasterData.model';
import { LookupMasterDataService } from '../../../../shared/services/lookup-master-data.service';

@Component({
  selector: 'app-quotation-setup-popup',
  imports: [DialogModule, TableModule, ButtonComponent, PanelModule, ReactiveFormsModule, TableInputComponent, LedgerSelectComponent, InputSelectComponent],
  providers: [QuotationSetupFormService],
  templateUrl: './quotation-setup-popup.component.html',
  styleUrl: './quotation-setup-popup.component.scss'
})
export class QuotationSetupPopupComponent implements OnInit {
  @Output() onClose: EventEmitter<boolean> = new EventEmitter<boolean>();

  _formService = inject(QuotationSetupFormService);
  _store = inject(Store);
  _masterDataService = inject(MasterDataService);
  _quotationSetupService = inject(QuotationSetupService);
  _messageHandlerService = inject(MessageHandlerService);
  _lookupMasterDataService = inject(LookupMasterDataService);

  subscriptions: Subscription[] = [];
  gstRegistrationData: IGstRegistrationModel[] = [];
  templateData: ILookupMasterDataModel[] = [];
  quotationSeriesResetData: ILookupMasterDataModel[] = [];
  isDialogVisible: boolean = true;
  buttonType = EButtonType;

  ngOnInit(): void {
    this.subscriptions.push(
      this._store.select(selectMasterData).subscribe((masterData) => {
        this.gstRegistrationData =
          (this._masterDataService.getMasterData(masterData, EMasterDataType.COMPANY_GST_DETAILS) as IGstRegistrationModel[])?.filter((x) => x.gstNumber) ?? [];
      })
    );
    this.subscriptions.push(
      this._store.select(selectLookupMasterData).subscribe((masterData) => {
        this.templateData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.QUOTATION_TEMPLATE_TYPE);
        this.quotationSeriesResetData = this._lookupMasterDataService.getLookupMasterData(masterData, ELookupMasterDataType.QUOTATION_SERIES_RESET_TYPE);
      })
    );
    this.getQuotationSetup();
  }

  getQuotationSetup() {
    this._quotationSetupService.getQuotationSetup().subscribe({
      next: (res) => {
        if (res.data) {
          this._formService.patchFormValue(res.data);
        } else if (this.gstRegistrationData?.length) {
          this.gstRegistrationData.forEach((e) => {
            this._formService.addQuotationSetupSeries({
              gstRegistration: e.name,
              gstRegistrationGUID: e.guid,
              srNo: 1,
              companyGSTIN: e.gstNumber
            });
          });
        }
      },
      error: (err) => this._messageHandlerService.handleError(err)
    });
  }

  get quotationSetupSeries() {
    return this._formService.quotationSetupSeriesForm;
  }

  getControlName(controlName: keyof IQuotationSetup) {
    return this._formService.getControls(controlName);
  }

  addNewItem() {
    this._formService.addQuotationSetupSeries();
  }

  removeItem(index: number) {
    this._formService.removeQuotationItemDetails(index);
  }

  onGstRegistrationChange(entity: IGstRegistrationModel, index: number) {
    this.quotationSetupSeries.at(index).get('companyGSTIN')?.setValue(entity?.gstNumber);
  }

  onSubmit() {
    if (this._formService.isFormValid()) {
      const formValue = this._formService.quotationSetupForm.getRawValue();
      this._quotationSetupService.createQuotationSetup(formValue).subscribe({
        next: (res) => {
          this._messageHandlerService.handleSuccess(res.message);
          this.onCloseDialog();
        },
        error: (err) => this._messageHandlerService.handleError(err)
      });
    } else {
      markFormGroupTouched(this._formService.quotationSetupForm);
    }
  }

  onCloseDialog(): void {
    this.onClose.emit(false);
  }
}

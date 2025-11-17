import { Component, inject, Input } from '@angular/core';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { MasterDataService } from '../../../../../shared/services/master-data.service';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { ELedgerType, ILedger } from '../../../../../shared/models/ledger.model';
import { IGstRegistrationModel } from '../../../../../shared/models/tallyMasterData.model';
import { selectMasterData } from '../../../../../state/master-data/master-data.selector';
import { EMasterDataType } from '../../../../../shared/models/masterData.model';
import { LedgerSelectComponent } from '../../../../../shared/components/ledger-select/ledger-select.component';
import { InputComponent } from '../../../../../shared/components/input/input.component';
import { PanelModule } from 'primeng/panel';
import { ControlContainer, FormGroupDirective } from '@angular/forms';
import { TooltipModule } from 'primeng/tooltip';
import { TagModule } from 'primeng/tag';
import { IQuotationForm } from '../../../../../shared/models/quotation.model';
import { QuotationFormService } from '../../../../services/quotation-form.service';
import { InputSearchComponent } from '../../../common/input-search/input-search.component';
import { formateAddress } from '../../../../../shared/utilities/general';
import { IQuotationSetupSeries } from '../../../../../shared/models/quotationSetup.model';
import { QuotationSetupService } from '../../../../services/quotationSetup.service';
import { MessageHandlerService } from '../../../../../shared/services/message-handler.service';
import { InputSelectComponent } from '../../../../../shared/components/input-select/input-select.component';
import { QuotationService } from '../../../../services/quotation.service';

@Component({
  selector: 'app-quotation-basic-details',
  imports: [LedgerSelectComponent, InputComponent, TooltipModule, PanelModule, TagModule, InputSearchComponent, InputSelectComponent],
  templateUrl: './quotation-basic-details.component.html',
  styleUrl: './quotation-basic-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class QuotationBasicDetailsComponent {
  @Input() isFullScreen: boolean = false;

  _masterDataService = inject(MasterDataService);
  _ledgerMapper = inject(LedgerMapperService);
  _store = inject(Store);
  _formService = inject(QuotationFormService);
  _quotationSetupService = inject(QuotationSetupService);
  _quotationService = inject(QuotationService);
  _messageHandlerService = inject(MessageHandlerService);

  subscriptions: Subscription[] = [];
  partyLedgerData: ILedger[] = [];
  gstRegistrationData: IGstRegistrationModel[] = [];
  quotationSetupSeries: IQuotationSetupSeries[] = [];

  ngOnInit() {
    this.subscriptions.push(
      this._store.select(selectMasterData).subscribe((masterData) => {
        this.gstRegistrationData =
          (this._masterDataService.getMasterData(masterData, EMasterDataType.COMPANY_GST_DETAILS) as IGstRegistrationModel[])?.filter((x) => x.gstNumber) ?? [];
        this._formService.toggleFields(['gstRegistration', 'gstRegistrationGUID'], this.gstRegistrationData?.length > 0);
        if (this._formService.isEditing) {
          this._formService.quotationForm.get('gstRegistration')?.disable();
          this._formService.quotationForm.get('gstRegistrationGUID')?.disable();
        }
        if (!this._formService.isEditing && this.gstRegistrationData.length == 1) {
          this._formService.patchPartialFormValue({ gstRegistration: this.gstRegistrationData[0].name, gstRegistrationGUID: this.gstRegistrationData[0].guid });
        }
      })
    );
    this.subscriptions.push(
      this._ledgerMapper.getLedgers$([ELedgerType.PARTY_LEDGER, ELedgerType.SALES_LEDGER]).subscribe((res) => {
        this.partyLedgerData = res[ELedgerType.PARTY_LEDGER];
      })
    );
    this.getQuotationSetup();
  }

  getQuotationSetup() {
    this._quotationSetupService.getQuotationSetup().subscribe({
      next: (res) => {
        if (res.data) {
          this.quotationSetupSeries = res.data.series || [];
        }
        if (!this._formService.isEditing) {
          if (this.quotationSetupSeries?.length === 1) {
            this.getBasicDetailForm('seriesName').setValue(this.quotationSetupSeries[0].seriesName);
            this.onQuotationSeriesChange(this.quotationSetupSeries[0].seriesName);
          } else {
            this.getQuotationNo(null);
          }
        }
      },
      error: (err) => this._messageHandlerService.handleError(err)
    });
  }

  getQuotationNo(seriesName: string | null) {
    this._quotationService.getQuotationNoSequence(seriesName).subscribe({
      next: (res) => {
        this.getBasicDetailForm('quotationNo').setValue(res.data.nextQuotationNo);
        this.getBasicDetailForm('prefix').setValue(res.data.prefix || null);
        this.getBasicDetailForm('suffix').setValue(res.data.suffix || null);
      },
      error: (err) => {
        this._messageHandlerService.handleError(err);
      }
    });
  }

  getBasicDetailForm(controlName: keyof IQuotationForm) {
    return this._formService.getControls(controlName);
  }

  onPartyLedgerChange(tEntity: ILedger | undefined) {
    this.getBasicDetailForm('partyName').setValue(tEntity?.mailingName || tEntity?.ledger || null);
    this.getBasicDetailForm('partyGSTIN').setValue(tEntity?.gstin || null);
    this.getBasicDetailForm('partyAddress').setValue(
      formateAddress(tEntity?.addressLine1, tEntity?.addressLine2, tEntity?.addressLine3, tEntity?.addressLine4, tEntity?.addressLine5, tEntity?.state, tEntity?.pinCode)
    );
  }

  onQuotationSeriesChange(seriesName: string) {
    const seriesInfo = seriesName ? this.quotationSetupSeries.find((e) => e.seriesName === seriesName) : null;
    this.getBasicDetailForm('gstRegistration').setValue(seriesInfo?.gstRegistration || null);
    this.getBasicDetailForm('gstRegistrationGUID').setValue(seriesInfo?.gstRegistrationGUID || null);
    this.getQuotationNo(seriesName);
    this._formService.toggleFields(['gstRegistration', 'gstRegistrationGUID'], !seriesInfo?.gstRegistration, false);
  }

  ngOnDestroy() {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

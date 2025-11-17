import { Component, inject } from '@angular/core';
import { PanelModule } from 'primeng/panel';
import { ControlContainer, FormControl, FormGroupDirective, ReactiveFormsModule } from '@angular/forms';
import { InputSelectComponent } from '../../../../../shared/components/input-select/input-select.component';
import { InputComponent } from '../../../../../shared/components/input/input.component';
import { InvoiceFormService } from '../../../../services/invoice-form.service';
import { Subscription } from 'rxjs';
import { IVoucherNumberSerialModel } from '../../../../../shared/models/tallyMasterData.model';
import { IGstRegistrationModel } from '../../../../../shared/models/tallyMasterData.model';
import { IVoucherTypeModel } from '../../../../../shared/models/tallyMasterData.model';
import { InputSearchComponent } from '../../../common/input-search/input-search.component';
import { ToggleSwitchChangeEvent, ToggleSwitchModule } from 'primeng/toggleswitch';
import { CompanyService } from '../../../../services/company.service';
import { MessageHandlerService } from '../../../../../shared/services/message-handler.service';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { StateModel } from '../../../../../shared/models/company.model';
import { ILedger, ELedgerType } from '../../../../../shared/models/ledger.model';
import { IInvoiceForm } from '../../../../../shared/models/invoice.model';
import { LedgerSelectComponent } from '../../../../../shared/components/ledger-select/ledger-select.component';
import { Store } from '@ngrx/store';
import { selectMasterData } from '../../../../../state/master-data/master-data.selector';
import { MasterDataService } from '../../../../../shared/services/master-data.service';
import { EMasterDataType } from '../../../../../shared/models/masterData.model';
import { CheckboxChangeEvent } from 'primeng/checkbox';
import { InvoiceService } from '../../../../../shared/services/invoice.service';
import { InvoiceSetupService } from '../../../../services/invoiceSetup.service';
import { IInvoiceSetupSeries } from '../../../../../shared/models/invoiceSetupModel.model';
@Component({
  selector: 'app-invoice-basic-details',
  imports: [PanelModule, InputSelectComponent, InputComponent, ReactiveFormsModule, InputSearchComponent, ToggleSwitchModule, LedgerSelectComponent],
  templateUrl: './invoice-basic-details.component.html',
  styleUrl: './invoice-basic-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class InvoiceBasicDetails {
  private subscriptions: Subscription[] = [];

  _formService = inject(InvoiceFormService);
  _invoiceService = inject(InvoiceService);
  _invoiceSetupService = inject(InvoiceSetupService);
  _masterDataService = inject(MasterDataService);
  _store = inject(Store);
  _ledgerMapper = inject(LedgerMapperService);
  _companyService = inject(CompanyService);
  _messageHandlerService = inject(MessageHandlerService);

  partyLedgerData: ILedger[] = [];
  gstRegistrationData: IGstRegistrationModel[] = [];
  voucherTypeData: IVoucherTypeModel[] = [];
  stateData: StateModel[] = [];
  voucherNumberSerialData: IVoucherNumberSerialModel[] = [];
  invoiceSetupSeries: IInvoiceSetupSeries[] = [];

  ngOnInit() {
    this.fetchMasterData();
    this.getStateData();
    this.getInvoiceSetup();
  }

  fetchMasterData() {
    this.subscriptions.push(
      this._store.select(selectMasterData).subscribe((masterData) => {
        this.gstRegistrationData =
          (this._masterDataService.getMasterData(masterData, EMasterDataType.COMPANY_GST_DETAILS) as IGstRegistrationModel[])?.filter((x) => x.gstNumber) ?? [];
        if (this.gstRegistrationData.length == 1) {
          this._formService.patchPartialFormValue({ companyGstRegistration: this.gstRegistrationData[0].name, companyGstRegistrationGUID: this.gstRegistrationData[0].guid });
          this.onGstRegistrationChange(this.gstRegistrationData[0]);
        }
      })
    );
    this.subscriptions.push(
      this._ledgerMapper.getVoucherTypesForInvoice$().subscribe((res) => {
        this.voucherTypeData = res;
        const voucherTypeGuid = this.getBasicDetailForm('voucherTypeGUID').value;
        const voucherSerial = this.getBasicDetailForm('voucherNumberSerial').value;
        const voucherNumberSerial = this.voucherTypeData.find((e) => e.guid === voucherTypeGuid);
        if (voucherTypeGuid && voucherNumberSerial) {
          const selectedVoucherType = this.voucherTypeData.find((e) => e.guid === voucherTypeGuid);
          this.onVoucherTypeChange(selectedVoucherType, false, voucherSerial);
        } else if (this.voucherTypeData.length) {
          const defaultVoucherType = this.voucherTypeData[0];
          this.getBasicDetailForm('voucherTypeGUID').setValue(defaultVoucherType.guid || null);
          this.getBasicDetailForm('voucherType').setValue(defaultVoucherType.purchaseVoucherType || null);
          this.onVoucherTypeChange(defaultVoucherType, false, voucherSerial);
        }
      })
    );
    this.subscriptions.push(
      this._ledgerMapper.getInvoicePartyLedgers$().subscribe((res) => {
        this.partyLedgerData = res[ELedgerType.INVOICE_PARTY_LEDGER];
      })
    );
  }
  getInvoiceSetup() {
    this._invoiceSetupService.getInvoiceSetup().subscribe({
      next: (res) => {
        if (res.data) {
          this.invoiceSetupSeries = res.data.series || [];
        }
        if (!this._formService.isEditing) {
          if (this.invoiceSetupSeries?.length === 1) {
            const voucher = this.voucherTypeData.find((v) => v.guid === this.invoiceSetupSeries[0].voucherTypeGUID);
            if (voucher) {
              this.getBasicDetailForm('voucherTypeGUID').setValue(voucher.guid);
              this.getBasicDetailForm('voucherType').setValue(voucher.purchaseVoucherType);
              this.onVoucherTypeChange(voucher, true, this.invoiceSetupSeries[0].voucherSeries);
            }
          }
        }
      },
      error: (err) => this._messageHandlerService.handleError(err)
    });
  }

  getStateData() {
    this._companyService.getGSTStatesData().subscribe({
      next: (response: any) => {
        this.stateData = response.data;
      },
      error: (error: any) => this._messageHandlerService.handleError(error)
    });
  }

  getBasicDetailForm(controlName: keyof IInvoiceForm) {
    return this._formService.getControls(controlName) as FormControl;
  }

  onVoucherTypeChange(tEntity: IVoucherTypeModel | undefined, isChanged: boolean, voucherSerial?: string | null) {
    this.getBasicDetailForm('voucherTypeGUID').setValue(tEntity?.guid || null);
    this.voucherNumberSerialData = tEntity?.voucherNumberSeries ?? [];

    if (this.voucherNumberSerialData?.length === 1) {
      this.getBasicDetailForm('voucherNumberSerial').setValue(this.voucherNumberSerialData[0]?.name || null);
      this.onVoucherNumberSerialChange(this.voucherNumberSerialData[0]?.name || '');
    } else {
      if (voucherSerial && tEntity?.voucherNumberSeries.some((x) => x.name === voucherSerial)) {
        this.getBasicDetailForm('voucherNumberSerial').setValue(voucherSerial);
      } else {
        this.getBasicDetailForm('voucherNumberSerial').setValue(null);
        this.clearBillFromFields();
      }
    }

    if (isChanged && voucherSerial) {
      this.onVoucherNumberSerialChange(voucherSerial);
    }
  }

  onGstRegistrationChange(tEntity: IGstRegistrationModel) {
    this.getBasicDetailForm('companyGSTIN').setValue(tEntity?.gstNumber || null);
    this.getBasicDetailForm('companyPAN').setValue(tEntity?.gstNumber?.slice(2, 12) || null);

    this.onCompanyGstChange(tEntity?.gstNumber);
  }

  onSearchOptionSelected(event: ILedger, type: string) {
    const stateCode = event?.gstin?.slice(0, 2);
    const state = stateCode ? this.stateData.find((e) => e.stateCode == stateCode) : null;

    switch (type) {
      case 'billTo':
        this._formService.invoiceForm.patchValue({
          partyName: event?.mailingName || event?.ledger,
          partyGSTIN: event?.gstin,
          partyContactNo: null,
          partyEmail: null,
          partyAdd1: event?.addressLine1,
          partyAdd2: event?.addressLine2,
          partyCity: null,
          partyPin: event?.pinCode,
          partyStateId: state?.id || null,
          partyPAN: event?.gstin?.slice(2, 12)
        });
        break;
      case 'shipTo':
        this._formService.invoiceForm.patchValue({
          shipToName: event?.mailingName || event?.ledger,
          shipToGSTIN: event?.gstin,
          shipToContactNo: null,
          shipToEmail: null,
          shipToAdd1: event?.addressLine1,
          shipToAdd2: event?.addressLine2,
          shipToCity: null,
          shipToPin: event?.pinCode,
          shipToStateId: state?.id || null,
          shipToPAN: event?.gstin?.slice(2, 12)
        });
        break;
      default:
        break;
    }
  }

  onShipToEnabled(event: ToggleSwitchChangeEvent) {
    this._formService.getControls('isShipToEnabled').setValue(event.checked);
  }

  onShipToSameAsBillTo(event: CheckboxChangeEvent) {
    this._formService.getControls('isShipToSameAsBillTo').setValue(event.checked);
  }

  onVoucherNumberSerialChange(voucherSeries: string) {
    const voucherTypeGUID = this.getBasicDetailForm('voucherTypeGUID').value;
    const originalVoucherSerial = this.getBasicDetailForm('voucherNumberSerialOriginal').value;
    const billNoOriginal = this.getBasicDetailForm('billNoOriginal').value;
    const invoiceNoOriginal = this.getBasicDetailForm('invoiceNoOriginal').value;
    if (!voucherTypeGUID || !voucherSeries) {
      this.clearBillFromFields();
      return;
    }
    const seriesInfo = this.invoiceSetupSeries.find((e) => e.voucherSeries === voucherSeries && e.voucherTypeGUID === voucherTypeGUID);

    const baseFields: (keyof IInvoiceForm)[] = ['companyEmail', 'companyContactNo', 'companyAdd1', 'companyAdd2', 'companyCity', 'companyPin', 'companyPAN', 'companyStateId'];
    const gstFields: (keyof IInvoiceForm)[] = ['companyGstRegistration', 'companyGstRegistrationGUID', 'companyGSTIN'];

    if (seriesInfo) {
      const baseValues = [
        seriesInfo.email || null,
        seriesInfo.phoneNo || null,
        seriesInfo.address1 || null,
        seriesInfo.address2 || null,
        seriesInfo.city || null,
        seriesInfo.pinCode || null,
        (seriesInfo.companyGSTIN || '').slice(2, 12) || null,
        seriesInfo.companyStateId || null
      ];

      baseFields.forEach((field, i) => {
        this.getBasicDetailForm(field).setValue(baseValues[i]);
      });

      if (seriesInfo.gstRegistration) {
        const gstValues = [seriesInfo.gstRegistration || null, seriesInfo.gstRegistrationGUID || null, seriesInfo.companyGSTIN || null];

        gstFields.forEach((field, i) => {
          this.getBasicDetailForm(field).setValue(gstValues[i]);
        });

        this._formService.toggleFields(['companyGstRegistration', 'companyGstRegistrationGUID'], false, false);
      } else {
        gstFields.forEach((field) => this.getBasicDetailForm(field).setValue(null));
        this._formService.toggleFields(['companyGstRegistration', 'companyGstRegistrationGUID'], true, false);
      }
    } else {
      this.clearBillFromFields();
    }
    if (originalVoucherSerial && voucherSeries == originalVoucherSerial && this._formService.isEditing) {
      this.getBasicDetailForm('billNo').setValue(billNoOriginal);
      this.getBasicDetailForm('invoiceNo').setValue(invoiceNoOriginal);
      return;
    }
    if (voucherTypeGUID && voucherSeries) {
      const numberSerial = this.voucherNumberSerialData?.find((e) => e.name === voucherSeries);
      if (numberSerial) {
        this._invoiceService
          .getBillNoSequence({
            voucherNumberSerial: numberSerial.name,
            voucherTypeGUID
          })
          .subscribe({
            next: (res) => {
              const originalVoucherSerial = this.getBasicDetailForm('voucherNumberSerialOriginal').value;
              const voucherSerial = this.getBasicDetailForm('voucherNumberSerial').value;
              if (voucherSerial == originalVoucherSerial) return;
              const nextBillNo = res.data.nextBillNo === 1 ? +numberSerial.beginningNumber || 1 : res.data.nextBillNo;
              this.getBasicDetailForm('billNo').setValue(nextBillNo);
              this.getBasicDetailForm('invoiceNo').setValue(nextBillNo);
              this.onUpdatePrefixSuffix(numberSerial);
            },
            error: (err) => this._messageHandlerService.handleError(err)
          });
      }
    }
  }

  private clearBillFromFields() {
    const allFields: (keyof IInvoiceForm)[] = [
      'companyEmail',
      'companyContactNo',
      'companyAdd1',
      'companyAdd2',
      'companyCity',
      'companyPin',
      'companyPAN',
      'companyGstRegistration',
      'companyGstRegistrationGUID',
      'companyGSTIN'
    ];

    allFields.forEach((field) => this.getBasicDetailForm(field).setValue(null));
    this._formService.toggleFields(['companyGstRegistration', 'companyGstRegistrationGUID'], true, false);
  }

  onUpdatePrefixSuffix(numberSeries: IVoucherNumberSerialModel) {
    const billNo = this.getBasicDetailForm('billNo');
    let invoiceNo = '';
    if (numberSeries.prefixList?.[0]?.name) {
      invoiceNo += numberSeries.prefixList[0].name;
    }
    invoiceNo += billNo.value;
    if (numberSeries.suffixList?.[0]?.name) {
      invoiceNo += numberSeries.suffixList[0].name;
    }
    this.getBasicDetailForm('invoiceNo').setValue(invoiceNo);
  }

  onCompanyGstChange(gstin: string) {
    const valid = /^[0-9A-Z]{15}$/i.test(gstin);
    this.getBasicDetailForm('companyPAN').setValue(valid ? gstin.slice(2, 12) : null, { emitEvent: false });
    this._formService.invoiceForm.controls.companyStateId.setValue(valid ? this.stateData.find((x) => x.stateCode === gstin.slice(0, 2))?.id || null : null);
  }

  onPartyGstChange(gstin: string) {
    const valid = /^[0-9A-Z]{15}$/i.test(gstin);
    this.getBasicDetailForm('partyPAN').setValue(valid ? gstin.slice(2, 12) : null, { emitEvent: false });
    this._formService.invoiceForm.controls.partyStateId.setValue(valid ? this.stateData.find((x) => x.stateCode === gstin.slice(0, 2))?.id || null : null);
  }

  onShipToGstChange(event: string) {
    const state = this.stateData.find((x) => x.stateCode === event?.slice(0, 2));
    this._formService.invoiceForm.controls.shipToStateId.setValue(state?.id as number);
  }

  ngOnDestroy() {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }
}

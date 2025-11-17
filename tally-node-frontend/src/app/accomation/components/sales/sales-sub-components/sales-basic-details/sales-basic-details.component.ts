import { Component, inject, Input } from '@angular/core';
import { LedgerMapperService } from '../../../../services/ledger-mapper.service';
import { MasterDataService } from '../../../../../shared/services/master-data.service';
import { Store } from '@ngrx/store';
import { Subscription } from 'rxjs';
import { ELedgerType, ILedger, IMasterLedgerItemData } from '../../../../../shared/models/ledger.model';
import { ICostCenterDataModel, IGodownModel, IGstRegistrationModel, IVoucherNumberSerialModel, IVoucherTypeModel } from '../../../../../shared/models/tallyMasterData.model';
import { SalesFormService } from '../../../../services/sales-form.service';
import { selectMasterData } from '../../../../../state/master-data/master-data.selector';
import { EMasterDataType } from '../../../../../shared/models/masterData.model';
import { ISaleForm } from '../../../../../shared/models/sales.model';
import { LedgerSelectComponent } from '../../../../../shared/components/ledger-select/ledger-select.component';
import { InputComponent } from '../../../../../shared/components/input/input.component';
import { InputSelectComponent } from '../../../../../shared/components/input-select/input-select.component';
import { PanelModule } from 'primeng/panel';
import { ControlContainer, FormGroupDirective } from '@angular/forms';
import { TooltipModule } from 'primeng/tooltip';
import { TagModule } from 'primeng/tag';
import { EInvoiceSource } from '../../../../../shared/models/common.model';
import { LedgerMasterSelectComponent } from '../../../../../shared/components/ledger-master-select/ledger-master-select.component';
import { findMatching } from '../../../../../shared/utils/common.utils';
import { LocalStorageService } from '../../../../../shared/services/localstorage.service';

@Component({
  selector: 'app-sales-basic-details',
  imports: [LedgerSelectComponent, InputComponent, InputSelectComponent, TooltipModule, PanelModule, TagModule, LedgerMasterSelectComponent],
  templateUrl: './sales-basic-details.component.html',
  styleUrl: './sales-basic-details.component.scss',
  viewProviders: [{ provide: ControlContainer, useExisting: FormGroupDirective }]
})
export class SalesBasicDetailsComponent {
  @Input() isFullScreen: boolean = false;

  _masterDataService = inject(MasterDataService);
  _ledgerMapper = inject(LedgerMapperService);
  _store = inject(Store);
  _formService = inject(SalesFormService);
  _localStorageService = inject(LocalStorageService);
  isSapOrganization = !!this._localStorageService.isSapOrganization();

  EInvoiceSource = EInvoiceSource;
  subscriptions: Subscription[] = [];
  salesLedger: ILedger[] = [];
  partyLedgerData: ILedger[] = [];
  costCenterData: ICostCenterDataModel[] = [];
  gstRegistrationData: IGstRegistrationModel[] = [];
  allVoucherTypeData: IVoucherTypeModel[] = [];
  voucherTypeData: IVoucherTypeModel[] = [];
  voucherNumberSerialData: IVoucherNumberSerialModel[] = [];
  godownData: IGodownModel[] = [];

  itemData: IMasterLedgerItemData | null = null;

  ngOnInit() {
    this.subscriptions.push(
      this._store.select(selectMasterData).subscribe((masterData) => {
        this.costCenterData = this._masterDataService.getMasterData(masterData, EMasterDataType.COST_CENTERS);
        this.godownData = this._masterDataService.getMasterData(masterData, EMasterDataType.GODOWNS);
        this.gstRegistrationData =
          (this._masterDataService.getMasterData(masterData, EMasterDataType.COMPANY_GST_DETAILS) as IGstRegistrationModel[])?.filter((x) => x.gstNumber) ?? [];
        this.allVoucherTypeData = this._masterDataService.getMasterData(masterData, EMasterDataType.VOUCHER_TYPE);
        this._formService.toggleFields(['costCenter', 'costCenterGUID'], this.costCenterData?.length > 0);
        this._formService.toggleFields(['gstRegistration', 'gstRegistrationGUID'], this.gstRegistrationData?.length > 0);
        this._formService.toggleFields(['voucherNumberSerial'], this.gstRegistrationData?.length >= 1);
        if (this.gstRegistrationData.length == 1) {
          this._formService.patchPartialFormValue({ gstRegistration: this.gstRegistrationData[0].name, gstRegistrationGUID: this.gstRegistrationData[0].guid });
          this.onGstRegistrationChange(this.gstRegistrationData[0]);
        }
      })
    );
    this.subscriptions.push(
      this._ledgerMapper.getVoucherTypesForSales$().subscribe((res) => {
        this.voucherTypeData = res;
        const voucherTypeGuid = this.getBasicDetailForm('voucherTypeGUID').value;
        const voucherSerial = this.getBasicDetailForm('voucherNumberSerial').value;
        const voucherNumberSerial = this.voucherTypeData.find((e) => e.guid === voucherTypeGuid);
        if (voucherTypeGuid && voucherNumberSerial) {
          this.onVoucherTypeChange(voucherNumberSerial, voucherSerial);
        } else if (this.voucherTypeData.length) {
          this.getBasicDetailForm('voucherTypeGUID').setValue(this.voucherTypeData[0].guid || null);
          this.getBasicDetailForm('voucherType').setValue(this.voucherTypeData[0].purchaseVoucherType || null);
          this.onVoucherTypeChange(this.voucherTypeData[0], voucherSerial);
        }
      })
    );
    this.subscriptions.push(
      this._ledgerMapper.getLedgers$([ELedgerType.PARTY_LEDGER, ELedgerType.SALES_LEDGER]).subscribe((res) => {
        this.partyLedgerData = res[ELedgerType.PARTY_LEDGER];
        this.salesLedger = res[ELedgerType.SALES_LEDGER];
        const ocrValue = this._formService.salesForm.controls.partyGSTINFromOCR.value;
        const partyGUID = this._formService.salesForm.controls.partyLedgerGUID.value;
        const ledger = this.partyLedgerData?.find((x) => x.gstin === ocrValue) || null;
        if (ocrValue && ledger && !partyGUID) {
          this._formService.patchPartialFormValue({ partyLedger: ledger.ledger, partyLedgerGUID: ledger.guid });
          this.onPartyLedgerChange(ledger);
        } else if (ocrValue && !partyGUID) {
          const matched = findMatching(this.partyLedgerData, ocrValue, 'gstin');
          if (matched) {
            this._formService.patchPartialFormValue({ partyLedger: matched.ledger, partyLedgerGUID: matched.guid });
            this.onPartyLedgerChange(matched);
          }
        }
      })
    );
  }

  getBasicDetailForm(controlName: keyof ISaleForm) {
    return this._formService.getControls(controlName);
  }

  onGstRegistrationChange(tEntity: IGstRegistrationModel) {
    this.getBasicDetailForm('gstRegistrationNumber').setValue(tEntity?.gstNumber || null);
    this.getBasicDetailForm('gstRegistrationState').setValue(tEntity?.state || null);
    this.getBasicDetailForm('companyGstRegistrationType').setValue(tEntity?.registrationType || null);
  }

  onVoucherTypeChange(tEntity: IVoucherTypeModel | undefined, voucherSerial?: string | null) {
    this.voucherNumberSerialData = tEntity?.voucherNumberSeries ?? [];
    if (this.voucherNumberSerialData?.length === 1) {
      this.getBasicDetailForm('voucherNumberSerial').setValue(this.voucherNumberSerialData[0]?.name || null);
      this.onVoucherNumberSerialChange(this.voucherNumberSerialData[0]);
    } else {
      if (voucherSerial && tEntity?.voucherNumberSeries.some((x) => x.name === voucherSerial)) {
        this.getBasicDetailForm('voucherNumberSerial').setValue(voucherSerial);
        const voucherSerialSeries = tEntity?.voucherNumberSeries.find((x) => x.name === voucherSerial);
        this.onVoucherNumberSerialChange(voucherSerialSeries);
      } else {
        this.getBasicDetailForm('voucherNumberSerial').setValue(null);
        this.onVoucherNumberSerialChange(null);
      }
    }
  }

  onVoucherNumberSerialChange(event: IVoucherNumberSerialModel | undefined | null) {
    if (event) {
      this.getBasicDetailForm('voucherNumberingMethod').setValue(this.voucherNumberSerialData[0]?.numberingMethod || null);
    } else {
      this.getBasicDetailForm('voucherNumberingMethod').setValue(null);
    }
  }

  onPartyLedgerChange(tEntity: ILedger | undefined) {
    this.getBasicDetailForm('partyMailingAddress').setValue(tEntity?.mailingName || null);
    this.getBasicDetailForm('partyAddressLine1').setValue(tEntity?.addressLine1 || null);
    this.getBasicDetailForm('partyAddressLine2').setValue(tEntity?.addressLine2 || null);
    this.getBasicDetailForm('partyAddressLine3').setValue(tEntity?.addressLine3 || null);
    this.getBasicDetailForm('partyAddressLine4').setValue(tEntity?.addressLine4 || null);
    this.getBasicDetailForm('partyAddressLine5').setValue(tEntity?.addressLine5 || null);
    this.getBasicDetailForm('state').setValue(tEntity?.state || null);
    this.getBasicDetailForm('partyPinCode').setValue(tEntity?.pinCode || null);
    this.getBasicDetailForm('partyCountry').setValue(tEntity?.country || null);
    this.getBasicDetailForm('partyGstRegistrationType').setValue(tEntity?.gstRegistrationType || null);
    this.getBasicDetailForm('partyGSTIN').setValue(tEntity?.gstin || null);
    this.getBasicDetailForm('gstRegistrationPOS').setValue(tEntity?.placeOfSupply || null);
    this.getBasicDetailForm('partyPOS').setValue(tEntity?.placeOfSupply || null);
  }

  onInvoiceNumberChange() {
    this.getBasicDetailForm('voucherNumber').setValue(this.getBasicDetailForm('invoiceNo').value || null);
  }

  ledgerMasterData() {
    this.itemData = {
      gstIn: this.getBasicDetailForm('partyGSTINFromOCR')?.value,
      ledgerName: this.getBasicDetailForm('partyName')?.value
    };
  }

  ngOnDestroy() {
    this.subscriptions.forEach((subs) => subs.unsubscribe());
  }
}

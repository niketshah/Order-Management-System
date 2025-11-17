import { inject, Injectable } from '@angular/core';
import { FormBuilder, FormArray, FormGroup, Validators } from '@angular/forms';
import { ESapMasterDataType, IEditSapMasterDataForm, ISapMasterData } from '../../shared/models/sapMasterData.model';

@Injectable({
  providedIn: 'root'
})
export class BranchMappingService {
  _fb = inject(FormBuilder);

  editMultipleForm = this._fb.group<IEditSapMasterDataForm>({
    id: this._fb.control(null),
    type: this._fb.control(ESapMasterDataType.BRANCH),
    branchName: this._fb.control({ value: null, disabled: true }),
    invoicePrefix: this._fb.control(null),
    gstRegistration: this._fb.control(null),
    gstRegistrationGUID: this._fb.control(null),
    saleVoucherType: this._fb.control(null),
    saleVoucherTypeGUID: this._fb.control(null),
    internalSaleLedger: this._fb.control(null),
    internalSaleLedgerGUID: this._fb.control(null),
    externalSaleLedger: this._fb.control(null),
    externalSaleLedgerGUID: this._fb.control(null),
    CGSTLedger: this._fb.control(null),
    CGSTLedgerGUID: this._fb.control(null),
    SGSTLedger: this._fb.control(null),
    SGSTLedgerGUID: this._fb.control(null),
    IGSTLedger: this._fb.control(null),
    IGSTLedgerGUID: this._fb.control(null),
    godown: this._fb.control(null),
    godownGUID: this._fb.control(null),
    freightDiscountLedger: this._fb.control(null),
    freightDiscountLedgerGUID: this._fb.control(null),
    launchDiscountLedger: this._fb.control(null),
    launchDiscountLedgerGUID: this._fb.control(null),
    roundOfLedger: this._fb.control(null),
    roundOfLedgerGUID: this._fb.control(null)
  });

  branchMappingForm: FormArray<FormGroup<IEditSapMasterDataForm>> = this._fb.array<FormGroup<IEditSapMasterDataForm>>([]);

  addSapMasterData(sap: ISapMasterData | null) {
    const itemGroup: FormGroup<IEditSapMasterDataForm> = this._fb.group<IEditSapMasterDataForm>({
      id: this._fb.control(null),
      type: this._fb.control(ESapMasterDataType.BRANCH),
      branchName: this._fb.control({ value: null, disabled: true }, Validators.required),
      invoicePrefix: this._fb.control(null, Validators.required),
      gstRegistration: this._fb.control(null, Validators.required),
      gstRegistrationGUID: this._fb.control(null, Validators.required),
      saleVoucherType: this._fb.control(null, Validators.required),
      saleVoucherTypeGUID: this._fb.control(null, Validators.required),
      internalSaleLedger: this._fb.control(null, Validators.required),
      internalSaleLedgerGUID: this._fb.control(null, Validators.required),
      externalSaleLedger: this._fb.control(null, Validators.required),
      externalSaleLedgerGUID: this._fb.control(null, Validators.required),
      CGSTLedger: this._fb.control(null, Validators.required),
      CGSTLedgerGUID: this._fb.control(null, Validators.required),
      SGSTLedger: this._fb.control(null, Validators.required),
      SGSTLedgerGUID: this._fb.control(null, Validators.required),
      IGSTLedger: this._fb.control(null, Validators.required),
      IGSTLedgerGUID: this._fb.control(null, Validators.required),
      godown: this._fb.control(null, Validators.required),
      godownGUID: this._fb.control(null, Validators.required),
      freightDiscountLedger: this._fb.control(null, Validators.required),
      freightDiscountLedgerGUID: this._fb.control(null, Validators.required),
      launchDiscountLedger: this._fb.control(null, Validators.required),
      launchDiscountLedgerGUID: this._fb.control(null, Validators.required),
      roundOfLedger: this._fb.control(null, Validators.required),
      roundOfLedgerGUID: this._fb.control(null, Validators.required)
    });
    if (sap) {
      itemGroup.patchValue({ ...sap });
    }
    this.branchMappingForm.push(itemGroup);
  }

  patchFormValue(sap: ISapMasterData[]) {
    this.branchMappingForm.clear();
    sap.forEach((data) => {
      this.addSapMasterData(data);
    });
  }
}

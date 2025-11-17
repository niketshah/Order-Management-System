import { inject, Injectable } from '@angular/core';
import { FormArray, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { IBankTransaction, IBankTransactionForm } from '../../shared/models/bank.model';
import moment from 'moment';
import { IGstRegistrationModel, ILedgerDataModel, IVoucherTypeModel } from '../../shared/models/tallyMasterData.model';
import { ILedger } from '../../shared/models/ledger.model';

@Injectable({
  providedIn: 'root'
})
export class BankInboxFormService {
  constructor() {}

  fb = inject(FormBuilder);

  bankInboxForm: FormArray<FormGroup<IBankTransactionForm>> = this.fb.array<FormGroup<IBankTransactionForm>>([]);

  addBankInboxItem(transaction: IBankTransaction | null) {
    const itemGroup: FormGroup<IBankTransactionForm> = this.fb.group<IBankTransactionForm>({
      id: this.fb.control(transaction?.id || null),
      srNo: this.fb.control(transaction?.srNo || null),
      date: this.fb.control(transaction?.date || null),
      description: this.fb.control(transaction?.description || null, Validators.maxLength(251)),
      paymentMode: this.fb.control(transaction?.paymentMode || null),
      chequeNumber: this.fb.control(transaction?.chequeNumber || null),
      type: this.fb.control(transaction?.type || null),
      amount: this.fb.control(transaction?.amount || null),
      partyLedger: this.fb.control(transaction?.partyLedger || null),
      partyLedgerGUID: this.fb.control(transaction?.partyLedgerGUID || null),
      gstRegistration: this.fb.control(transaction?.gstRegistration || null),
      companyGstRegistrationType: this.fb.control(transaction?.companyGstRegistrationType || null),
      gstRegistrationGUID: this.fb.control(transaction?.gstRegistrationGUID || null),
      gstRegistrationNumber: this.fb.control(transaction?.gstRegistrationNumber || null),
      gstRegistrationState: this.fb.control(transaction?.gstRegistrationState || null),
      voucherType: this.fb.control(transaction?.voucherType || null),
      voucherTypeGUID: this.fb.control(transaction?.voucherTypeGUID || null),
      voucherSeries: this.fb.control(transaction?.voucherSeries || null),
      voucherNumberingMethod: this.fb.control(transaction?.voucherNumberingMethod || null),
      costCenter: this.fb.control(transaction?.costCenter || null),
      costCenterGUID: this.fb.control(transaction?.costCenterGUID || null),
      processStatus: this.fb.control(transaction?.processStatus || null),
      errorMsg: this.fb.control(transaction?.errorMsg || null),
      totalBankSetOff: this.fb.control(transaction?.totalBankSetOff || 0),
      totalBankSplitEntry: this.fb.control(transaction?.totalBankSplitEntry || 0),
      isDuplicate: this.fb.control(transaction?.isDuplicate || false)
    });
    this.bankInboxForm.push(itemGroup);
  }

  patchFormValue(
    transactions: IBankTransaction[],
    gstRegistrations: IGstRegistrationModel[],
    allVoucherTypes: IVoucherTypeModel[],
    partyLedgerData: ILedger[],
    contrPartyLedgerData: ILedgerDataModel[]
  ) {
    const voucherTypeMap = new Map(['CONTRA', 'RECEIPT', 'PAYMENT'].map((type) => [type, allVoucherTypes.find((v) => v.parent.toLowerCase() === type.toLowerCase())]));

    this.bankInboxForm.clear();

    transactions.forEach((transaction, index) => {
      transaction.srNo = transaction.srNo ?? index + 1;
      if (transaction.date) {
        transaction.date = moment(transaction.date, 'YYYY-MM-DD HH:mm:ss').toDate();
      }
      if (!transaction.gstRegistrationGUID && !transaction.gstRegistrationNumber && gstRegistrations.length === 1) {
        Object.assign(transaction, {
          gstRegistration: gstRegistrations[0].name,
          gstRegistrationGUID: gstRegistrations[0].guid,
          gstRegistrationNumber: gstRegistrations[0].gstNumber,
          gstRegistrationState: gstRegistrations[0].state
        });
      }
      if (!transaction.voucherTypeGUID && !transaction.voucherType) {
        const voucher = voucherTypeMap.get(transaction.type ?? '');
        if (voucher) {
          Object.assign(transaction, {
            voucherType: voucher.purchaseVoucherType,
            voucherTypeGUID: voucher.guid,
            voucherSeries: voucher.voucherNumberSeries?.length === 1 ? voucher.voucherNumberSeries[0].name : undefined
          });
        }
      }
      if (transaction.partyLedgerGUID) {
        if ('CONTRA' === transaction.type && Array.isArray(contrPartyLedgerData) && -1 === contrPartyLedgerData.findIndex((e) => e.guid === transaction.partyLedgerGUID)) {
          transaction.partyLedgerGUID = null;
          transaction.partyLedger = null;
        } else if (
          ('RECEIPT' === transaction.type || 'PAYMENT' === transaction.type) &&
          Array.isArray(partyLedgerData) &&
          -1 === partyLedgerData.findIndex((e) => e.guid === transaction.partyLedgerGUID)
        ) {
          transaction.partyLedgerGUID = null;
          transaction.partyLedger = null;
        }
      }
      this.addBankInboxItem(transaction);
    });
  }
}

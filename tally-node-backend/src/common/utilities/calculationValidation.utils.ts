import { BadRequestException } from '@nestjs/common';
import { responseMessage } from './responseMessages.utils';
import { CommonUtils } from './common.utils';

interface IValidateRateAmt {
  rate: number;
  amt: number;
  outputAmt: number;
  errorField: string;
}

interface IValidateQtyRateDiscAmt {
  qty: number;
  rate: number;
  discount: number;
  outputAmt: number;
  errorField: string;
}

interface IValidateTotal {
  items: { cGstAmt: number; sGstAmt: number; iGstAmt: number; amount: number }[];
  baseTotalAmt: number;
  subTotalAmt: number;
  subCGstAmt: number;
  subSGstAmt: number;
  subIGstAmt: number;
  errorField: string;
}

export class CalculationValidationUtils {
  static validateRateAmtWithRoundOff(data: IValidateRateAmt) {
    const { rate, amt, outputAmt, errorField } = data;
    if (rate || amt) {
      const requiredGstAmt = Math.round(CommonUtils.toFixedNumber((rate * amt) / 100));
      if (requiredGstAmt !== CommonUtils.toFixedNumber(outputAmt)) throw new BadRequestException(responseMessage.invalidField(errorField));
    }
  }

  static validateRateAmt(data: IValidateRateAmt) {
    const { rate, amt, outputAmt, errorField } = data;
    if (rate || amt) {
      const requiredGstAmt = CommonUtils.toFixedNumber((rate * amt) / 100);
      if (requiredGstAmt !== CommonUtils.toFixedNumber(outputAmt)) throw new BadRequestException(responseMessage.invalidField(errorField));
    }
  }

  static validateQtyRateDiscAmt(data: IValidateQtyRateDiscAmt) {
    const { qty, rate, discount, outputAmt, errorField } = data;
    const requiredAmt = CommonUtils.toFixedNumber(qty * rate * (1 - discount / 100));
    if (requiredAmt !== CommonUtils.toFixedNumber(outputAmt)) throw new BadRequestException(responseMessage.invalidField(errorField));
  }

  static validateTotal(data: IValidateTotal) {
    const { items, baseTotalAmt, subTotalAmt, subCGstAmt, subIGstAmt, subSGstAmt, errorField } = data;

    const initialAmt = {
      baseTotalItemAmt: 0,
      totalItemCGST: 0,
      totalItemSGST: 0,
      totalItemIGST: 0,
    };

    const totalVal = items.reduce((prev, acc) => {
      prev.baseTotalItemAmt = CommonUtils.toFixedNumber(CommonUtils.toFixedNumber(prev.baseTotalItemAmt) + CommonUtils.toFixedNumber(acc.amount));
      prev.totalItemCGST = CommonUtils.toFixedNumber(prev.totalItemCGST + (acc.cGstAmt || 0));
      prev.totalItemSGST = CommonUtils.toFixedNumber(prev.totalItemSGST + (acc.sGstAmt || 0));
      prev.totalItemIGST = CommonUtils.toFixedNumber(prev.totalItemIGST + (acc.iGstAmt || 0));
      return prev;
    }, initialAmt);

    if (totalVal.baseTotalItemAmt !== CommonUtils.toFixedNumber(baseTotalAmt)) throw new BadRequestException(responseMessage.invalidField(`${errorField} Base Total Amount`));
    if (totalVal.totalItemCGST !== CommonUtils.toFixedNumber(subCGstAmt)) throw new BadRequestException(responseMessage.invalidField(`${errorField} Sub Total CGST Amount`));
    if (totalVal.totalItemSGST !== CommonUtils.toFixedNumber(subSGstAmt)) throw new BadRequestException(responseMessage.invalidField(`${errorField} Sub Total SGST Amount`));
    if (totalVal.totalItemIGST !== CommonUtils.toFixedNumber(subIGstAmt)) throw new BadRequestException(responseMessage.invalidField(`${errorField} Sub Total IGST Amount`));
    if (CommonUtils.toFixedNumber(totalVal.baseTotalItemAmt + totalVal.totalItemCGST + totalVal.totalItemSGST + totalVal.totalItemIGST) !== CommonUtils.toFixedNumber(subTotalAmt))
      throw new BadRequestException(responseMessage.invalidField(`${errorField} Sub Total Amount`));
  }
}

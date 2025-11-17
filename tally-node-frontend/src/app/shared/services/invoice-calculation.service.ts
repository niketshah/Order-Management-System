import { Injectable } from '@angular/core';
import { UtilityService } from './utility.service';
import { InvoiceItemArrayModel } from '../models/invoice.model';
@Injectable({
  providedIn: 'root'
})
export class InvoiceCalculationService {
  static calculateAmount(qty: number, rate: number) {
    return UtilityService.convertDecimalToString(qty * rate);
  }

  static calculateDiscountAmt(
    amount: number,
    discount1: number,
    discount2: number,
    discount3: number,
    discount4: number,
    discountAmt1: number,
    discountAmt2: number,
    discountAmt3: number,
    discountAmt4: number
  ) {
    const disAmt1 = discount1 ? amount * (discount1 / 100) : discountAmt1;

    const disAmt2 = discount2 ? (amount - +disAmt1) * (+discount2 / 100) : discountAmt2;

    const disAmt3 = discount3 ? (amount - +disAmt1 - +disAmt2) * (+discount3 / 100) : discountAmt3;

    const disAmt4 = discount4 ? (+amount - +disAmt1 - +disAmt2 - +disAmt3) * (+discount4 / 100) : discountAmt4;

    return {
      discount1: UtilityService.convertDecimalToString(discount1, 3),
      discountAmt1: UtilityService.convertDecimalToString(disAmt1),
      discount2: UtilityService.convertDecimalToString(discount2),
      discountAmt2: UtilityService.convertDecimalToString(disAmt2),
      discount3: UtilityService.convertDecimalToString(discount3),
      discountAmt3: UtilityService.convertDecimalToString(disAmt3),
      discount4: UtilityService.convertDecimalToString(discount3),
      discountAmt4: UtilityService.convertDecimalToString(disAmt4)
    };
  }

  static calculateDiscountAmtOnQuantity(qty: number, discount1: number, discountAmt1: number) {
    const disAmt1 = discount1 ? (qty * discount1) / 100 : discountAmt1;

    return {
      discount1: UtilityService.convertDecimalToString(discount1, 3),
      discountAmt1: UtilityService.convertDecimalToString(disAmt1)
    };
  }

  static calculateAddAmt(amount: number, add1: number, add2: number, addAmount1: number, addAmount2: number, totalDiscount: number) {
    const addAmt1 = add1 ? ((amount - totalDiscount) * add1) / 100 : addAmount1;
    const addAmt2 = add2 ? ((amount - totalDiscount + +addAmt1) * add2) / 100 : addAmount2;

    return {
      add1: UtilityService.convertDecimalToString(add1, 3),
      addAmount1: UtilityService.convertDecimalToString(addAmt1),
      add2: UtilityService.convertDecimalToString(add2),
      addAmount2: UtilityService.convertDecimalToString(addAmt2)
    };
  }

  static calculateNetAmount(amount: number, discountAmt1: number, discountAmt2: number, discountAmt3: number, discountAmt4: number, addAmount1: number, addAmount2: number) {
    const totalDiscount = discountAmt1 + discountAmt2 + discountAmt3 + discountAmt4;
    const totalAdditional = addAmount1 + addAmount2;
    return UtilityService.convertDecimalToString(amount - totalDiscount + totalAdditional);
  }

  static calculateWithOrWithoutTax(netAmt: number, qty: number, rateType: string, cgstRate: number, sgstRate: number, igstRate: number, cessRate: number, qtyCessRate: number) {
    let basicAmt: number = 0;
    let cgstAmt: number = 0;
    let sgstAmt: number = 0;
    let igstAmt: number = 0;
    let cessAmt: number = 0;
    let qtyCessAmt: number = 0;
    let totalAmt: number = 0;
    let gstPercentage: number = cgstRate + sgstRate + igstRate;

    if (rateType === 'Without Tax') {
      basicAmt = netAmt;
      cgstAmt = (basicAmt * cgstRate) / 100;
      sgstAmt = (basicAmt * sgstRate) / 100;
      igstAmt = (basicAmt * igstRate) / 100;
      cessAmt = (basicAmt * cessRate) / 100;
      qtyCessAmt = qty * qtyCessRate;
      totalAmt = basicAmt + cgstAmt + sgstAmt + igstAmt + cessAmt + qtyCessAmt;
    } else if (rateType === 'With Tax') {
      basicAmt = (netAmt * 100) / (100 + gstPercentage);
      cgstAmt = (basicAmt * cgstRate) / 100;
      sgstAmt = (basicAmt * sgstRate) / 100;
      igstAmt = (basicAmt * igstRate) / 100;
      cessAmt = (basicAmt * cessRate) / 100;
      qtyCessAmt = qty * qtyCessRate;
      totalAmt = basicAmt + cgstAmt + sgstAmt + igstAmt + cessAmt + qtyCessAmt;
    }

    return {
      basicAmt: UtilityService.convertDecimalToString(basicAmt),
      cgstAmt: UtilityService.convertDecimalToString(cgstAmt),
      sgstAmt: UtilityService.convertDecimalToString(sgstAmt),
      igstAmt: UtilityService.convertDecimalToString(igstAmt),
      cessAmt: UtilityService.convertDecimalToString(cessAmt),
      qtyCessAmt: UtilityService.convertDecimalToString(qtyCessAmt),
      totalAmt: UtilityService.convertDecimalToString(totalAmt)
    };
  }

  static calculateRateWithTax(totalAmt: number, qty: number) {
    let rateWithTax: number = 0;
    if (qty > 0) {
      rateWithTax = totalAmt / qty;
    }
    return UtilityService.convertDecimalToString(rateWithTax);
  }

  // 14. Rate without Tax
  static calculateRateWithoutTax(basicAmt: number, qty: number) {
    let rateWithOutTax: number = 0;
    if (qty > 0) {
      rateWithOutTax = basicAmt / qty;
    }
    return UtilityService.convertDecimalToString(rateWithOutTax);
  }

  static calculateTaxableAmount(rateType: string, netAmt: number, gstRate: number) {
    let taxableAmount: number;
    if (rateType === 'Without Tax') {
      taxableAmount = netAmt;
    } else {
      taxableAmount = gstRate ? netAmt / (1 + gstRate / 100) : 0;
    }
    return UtilityService.convertDecimalToString(taxableAmount);
  }

  static calculateHeaderTotal(
    tOfTAmount: number,
    totalAmount: number,
    tBaseAmount: number,
    netAmount: number,
    tCGST: number,
    tSGST: number,
    tIGST: number,
    tCess: number,
    tQtyCess: number,
    cgstAmount: number,
    sgstAmount: number,
    igstAmount: number,
    cessAmount: number,
    qtyCessAmount: number
  ) {
    const totalOfTotalAmount = UtilityService.convertDecimalToString(tOfTAmount + totalAmount);
    const totalBaseAmount = UtilityService.convertDecimalToString(tBaseAmount + netAmount);
    const totalCGST = UtilityService.convertDecimalToString(tCGST + cgstAmount);
    const totalSGST = UtilityService.convertDecimalToString(tSGST + sgstAmount);
    const totalIGST = UtilityService.convertDecimalToString(tIGST + igstAmount);
    const totalCess = UtilityService.convertDecimalToString(tCess + cessAmount);
    const totalQtyCess = UtilityService.convertDecimalToString(tQtyCess + qtyCessAmount);

    return {
      totalOfTotalAmount,
      totalBaseAmount,
      totalCGST,
      totalSGST,
      totalIGST,
      totalCess,
      totalQtyCess
    };
  }

  static calculateGstRate(
    partyStateCodeOrName: string,
    companyState: { id: string; name: string; stateCode: string },
    itemGstRate: number,
    cgstRate: number,
    cgstAmount: number,
    sgstRate: number,
    sgstAmount: number,
    igstRate: number,
    igstAmount: number
  ) {
    if (partyStateCodeOrName && companyState) {
      if ((partyStateCodeOrName.length === 2 && partyStateCodeOrName === companyState.stateCode) || partyStateCodeOrName === companyState.name) {
        igstAmount = 0;
        igstRate = 0;

        if (!cgstRate && !cgstAmount) {
          if (!itemGstRate) {
            cgstRate = 0;
            cgstAmount = 0;
          } else {
            cgstRate = itemGstRate / 2;
          }
        }

        if (!sgstRate && !sgstAmount) {
          if (!itemGstRate) {
            sgstRate = 0;
            sgstAmount = 0;
          } else {
            sgstRate = itemGstRate / 2;
          }
        }
      } else {
        cgstRate = 0;
        cgstAmount = 0;
        sgstRate = 0;
        sgstAmount = 0;
        if (!igstRate && !igstAmount) {
          if (!itemGstRate) {
            igstRate = 0;
            igstAmount = 0;
          } else {
            igstRate = itemGstRate;
          }
        }
      }
    } else {
      cgstRate = 0;
      cgstAmount = 0;
      sgstRate = 0;
      sgstAmount = 0;
      igstRate = 0;
      igstAmount = 0;
    }

    return {
      cgstRate: UtilityService.convertDecimalToString(cgstRate),
      cgstAmount: UtilityService.convertDecimalToString(cgstAmount),
      sgstRate: UtilityService.convertDecimalToString(sgstRate),
      sgstAmount: UtilityService.convertDecimalToString(sgstAmount),
      igstRate: UtilityService.convertDecimalToString(igstRate),
      igstAmount: UtilityService.convertDecimalToString(igstAmount)
    };
  }

  static calculateInvoiceItemGst(companyStateCodeOrName: string, partyStateCodeOrName: string, item: InvoiceItemArrayModel) {
    let cgstRate = 0;
    let sgstRate = 0;
    let igstRate = 0;
    let cgstAmount = 0.0;
    let sgstAmount = 0.0;
    let igstAmount = 0.0;

    if (partyStateCodeOrName && companyStateCodeOrName) {
      if (partyStateCodeOrName === companyStateCodeOrName) {
        // Same state - CGST & SGST
        igstAmount = 0.0;
        igstRate = 0;

        if (!cgstRate && !cgstAmount) {
          if (!item.gst) {
            cgstRate = 0;
            cgstAmount = 0;
          } else {
            cgstRate = +item.gst / 2;
            cgstAmount = +item.netAmount * (cgstRate / 100);
          }
        }

        if (!sgstRate && !sgstAmount) {
          if (!item.gst) {
            sgstRate = 0;
            sgstAmount = 0;
          } else {
            sgstRate = +item.gst / 2;
            sgstAmount = +item.netAmount * (sgstRate / 100);
          }
        }
      } else {
        // Different state - IGST
        cgstRate = 0;
        cgstAmount = 0;
        sgstRate = 0;
        sgstAmount = 0;

        if (!igstRate && !igstAmount) {
          if (!item.gst) {
            igstRate = 0;
            igstAmount = 0;
          } else {
            igstRate = +item.gst;
            igstAmount = +item.netAmount * (igstRate / 100);
          }
        }
      }
    } else {
      cgstRate = 0;
      cgstAmount = 0;
      sgstRate = 0;
      sgstAmount = 0;
      igstRate = 0;
      igstAmount = 0;
    }

    return {
      cgstRate: UtilityService.convertDecimalToString(cgstRate),
      cgstAmount: UtilityService.convertDecimalToString(cgstAmount),
      sgstRate: UtilityService.convertDecimalToString(sgstRate),
      sgstAmount: UtilityService.convertDecimalToString(sgstAmount),
      igstRate: UtilityService.convertDecimalToString(igstRate),
      igstAmount: UtilityService.convertDecimalToString(igstAmount)
    };
  }
}

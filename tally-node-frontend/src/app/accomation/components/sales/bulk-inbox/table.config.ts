import { TreeTableNode } from 'primeng/api';
import { IParentColumns } from './column.config';
import { EExpenseType } from '../../../../shared/models/common.model';
import { ESaleType } from '../../../../shared/models/sales.model';

export const getTree = (
  invoiceType?: EExpenseType | ESaleType,
  moreThenOneRegistration: boolean = false,
  isMoreThenOneGodown: boolean = false,
  isSapOrganization: boolean = false
): TreeTableNode[] => {
  return [
    {
      key: IParentColumns.BASIC_DETAILS,
      label: 'Basic Details',
      children: [
        { key: 'voucherDate', label: 'Voucher Date' },
        { key: 'voucherNumber', label: 'Voucher No.' },
        { key: 'voucherType', label: 'Voucher Type' },
        ...(moreThenOneRegistration ? [{ key: 'voucherNumberSerial', label: 'Voucher Number Series' }] : []),
        ...(moreThenOneRegistration ? [{ key: 'gstRegistration', label: 'GST Registration' }] : []),
        ...(isSapOrganization && isMoreThenOneGodown ? [{ key: 'godown', label: 'Godown' }] : []),
        ...(isSapOrganization ? [{ key: 'consignee', label: 'Consignee' }] : []),
        { key: 'partyGSTIN', label: 'Party GSTIN' },
        { key: 'costCenter', label: 'Cost Center' }
      ]
    },
    {
      key: IParentColumns.ITEM_DETAILS,
      label: 'Item Details',
      children: [
        { key: 'description', label: 'Description' },

        { key: 'hsnSacCode', label: 'HSN / SAC' },
        ...(invoiceType === EExpenseType.WITH_ITEM ? [{ key: 'rate', label: 'Rate' }] : []),
        ...(invoiceType === EExpenseType.WITH_ITEM ? [{ key: 'quantity', label: 'Quantity' }] : []),
        ...(invoiceType === EExpenseType.WITH_ITEM ? [{ key: 'discount', label: 'Discount' }] : []),
        { key: 'CGSTRate', label: 'CGST' },
        { key: 'SGSTRate', label: 'SGST' },
        { key: 'IGSTRate', label: 'IGST' },
        ...(invoiceType === EExpenseType.WITH_ITEM && isSapOrganization ? [{ key: 'freightDiscount', label: 'Freight Discount' }] : []),
        ...(invoiceType === EExpenseType.WITH_ITEM && isSapOrganization ? [{ key: 'launchDiscount', label: 'Launch Discount' }] : []),
        ...(invoiceType !== EExpenseType.WITHOUT_ITEM ? [{ key: 'isRcmApplicable', label: 'RCM' }] : []),
        ...(invoiceType !== EExpenseType.WITHOUT_ITEM ? [{ key: 'taxabilityType', label: 'Taxability Type' }] : []),
        { key: 'amount', label: 'Amount' }
      ]
    },
    {
      key: IParentColumns.TDS_DETAILS,
      label: 'TDS Details'
    },
    {
      key: IParentColumns.TCS_DETAILS,
      label: 'TCS Details'
    }
  ];
};

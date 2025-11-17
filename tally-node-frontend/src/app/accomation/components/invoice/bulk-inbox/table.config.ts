import { TreeTableNode } from 'primeng/api';
import { IParentColumns } from './column.config';

export const getTree = (): TreeTableNode[] => {
  return [
    {
      key: IParentColumns.SELLER_DETAILS,
      label: 'Seller Details',
      children: [
        { label: 'GST Registration', key: 'companyGstRegistration' },
        { label: 'Seller Name', key: 'companyName' },
        { label: 'Seller GSTIN', key: 'companyGSTIN' },
        { label: 'Seller Contact No', key: 'companyContactNo' },
        { label: 'Seller Email', key: 'companyEmail' },
        { label: 'Seller PAN', key: 'companyPAN' },
        { label: 'Seller Address 1', key: 'companyAdd1' },
        { label: 'Seller Address 2', key: 'companyAdd2' },
        { label: 'Seller City', key: 'companyCity' },
        { label: 'Seller State', key: 'companyStateId' },
        { label: 'Seller PinCode', key: 'companyPin' }
      ]
    },
    {
      key: IParentColumns.BUYER_DETAILS,
      label: 'Buyer Details',
      children: [
        { label: 'Buyer Name', key: 'partyName' },
        { label: 'Buyer GSTIN', key: 'partyGSTIN' },
        { label: 'Buyer Contact No', key: 'partyContactNo' },
        { label: 'Buyer Email', key: 'partyEmail' },
        { label: 'Buyer PAN', key: 'partyPAN' },
        { label: 'Buyer Address 1', key: 'partyAdd1' },
        { label: 'Buyer Address 2', key: 'partyAdd2' },
        { label: 'Buyer City', key: 'partyCity' },
        { label: 'Buyer State', key: 'partyState' },
        { label: 'Buyer PinCode', key: 'partyPin' }
      ]
    },
    {
      key: IParentColumns.CONSIGNEE_DETAILS,
      label: 'Consignee Details',
      children: [
        { label: 'Consignee Name', key: 'shipToName' },
        { label: 'Consignee GSTIN', key: 'shipToGSTIN' },
        { label: 'Consignee Contact No', key: 'shipToContactNo' },
        { label: 'Consignee Email', key: 'shipToEmail' },
        { label: 'Consignee PAN', key: 'shipToPAN' },
        { label: 'Consignee Address 1', key: 'shipToAdd1' },
        { label: 'Consignee Address 2', key: 'shipToAdd2' },
        { label: 'Consignee City', key: 'shipToCity' },
        { label: 'Consignee State', key: 'shipToState' },
        { label: 'Consignee PinCode', key: 'shipToPin' }
      ]
    },
    {
      key: IParentColumns.ITEM_DETAILS,
      label: 'Item Details',
      children: [
        { label: 'Description', key: 'description' },
        { label: 'HSN / SAC', key: 'hsnSacCode' },
        { label: 'Unit', key: 'stockItemUnit' },
        { label: 'Quantity', key: 'quantity' },
        { label: 'Rate', key: 'rate' },
        { label: 'Discount', key: 'discount' },
        { label: 'Amount', key: 'amount' },
        { label: 'CGST', key: 'CGSTRate' },
        { label: 'SGST', key: 'SGSTRate' },
        { label: 'IGST', key: 'IGSTRate' }
      ]
    },
    {
      key: IParentColumns.TCS_DETAILS,
      label: 'TCS Details'
    }
  ];
};

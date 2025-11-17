import { Injectable } from '@angular/core';
import { IBulkUploadColumns } from '../../shared/models/bulkUpload.model';

@Injectable({
  providedIn: 'root'
})
export class BulkUploadMapperService {
  invoiceFieldMapper: Record<string, keyof IBulkUploadColumns> = {
    // Date fields
    date: 'invoiceDate',
    'invoice date': 'invoiceDate',
    'voucher date': 'invoiceDate',
    'bill date': 'invoiceDate',
    'inv date': 'invoiceDate',
    'posting date': 'invoiceDate',

    // Invoice number
    'invoice no': 'invoiceNumber',
    'invoice number': 'invoiceNumber',
    'bill no': 'invoiceNumber',
    'voucher no': 'invoiceNumber',
    'inv no': 'invoiceNumber',

    // Party name
    party: 'partyName',
    'party name': 'partyName',
    customer: 'partyName',
    'customer name': 'partyName',
    vendor: 'partyName',
    seller: 'partyName',
    'customervendor name': 'partyName',

    // Consignee
    'consignee name': 'consigneeName',
    consignee: 'consigneeName',

    // Dispatch Doc No
    'lr no': 'dispatchDocNo',
    lr: 'dispatchDocNo',

    // Dispatch Thru
    'mode of trans.': 'dispatchThru',
    'mode of trans': 'dispatchThru',
    'mode of transportation': 'dispatchThru',

    // Dispatch RH
    'dispatch rh': 'dispatchRH',
    '': 'dispatchRH',

    // Destination RH
    'destination rh': 'destinationRH',
    destination: 'destinationRH',

    // Transporter Name
    'transporter name': 'transporterName',
    transporter: 'transporterName',

    // Branch Name
    'branch name': 'branchName',
    branch: 'branchName',

    // Vehicle Number
    'vehicle number': 'vehicleNumber',
    vehicle: 'vehicleNumber',
    'truck no': 'vehicleNumber',
    truck: 'vehicleNumber',

    // GSTIN
    gstin: 'GSTIN',
    'gst no': 'GSTIN',
    'gst number': 'GSTIN',
    'party gstin': 'GSTIN',

    // Item name
    item: 'itemName',
    'item name': 'itemName',
    product: 'itemName',
    'product name': 'itemName',
    description: 'itemName',
    'expense name': 'itemName',

    // HSN Code
    hsn: 'hsnCode',
    'hsn code': 'hsnCode',
    'sac code': 'hsnCode',
    code: 'hsnCode',
    'hsn sac code': 'hsnCode',
    whscode: 'hsnCode',

    // Rate
    rate: 'rate',
    'unit rate': 'rate',
    price: 'rate',
    'item rate': 'rate',
    'price before discount': 'rate',

    // Quantity
    qty: 'quantity',
    quantity: 'quantity',
    pcs: 'quantity',
    units: 'quantity',

    // Discount
    discount: 'discount',
    'discount amount': 'discount',
    'item discount': 'discount',
    'disc amt': 'discount',
    'discount % for document': 'discount',

    // Amount
    amount: 'amount',
    'gross amount': 'amount',
    'item total': 'amount',
    'total amount': 'amount',
    'gross value': 'amount',

    // CGST
    'cgst rate': 'CGSTRate',
    'cgst%': 'CGSTRate',
    cgst: 'CGSTRate',

    'cgst amount': 'CGSTAmount',
    'cgst amt': 'CGSTAmount',

    // SGST
    'sgst rate': 'SGSTRate',
    'sgst%': 'SGSTRate',
    sgst: 'SGSTRate',

    'sgst amount': 'SGSTAmount',
    'sgst amt': 'SGSTAmount',

    // IGST
    'igst rate': 'IGSTRate',
    'igst%': 'IGSTRate',
    igst: 'IGSTRate',

    'igst amount': 'IGSTAmount',
    'igst amt': 'IGSTAmount',

    // Total
    total: 'total',
    'net total': 'total',
    'invoice total': 'total',
    'final amount': 'total'
  };

  getMappedHeaderFields(headers: string[]): Partial<Record<keyof IBulkUploadColumns, string>> {
    const mapped: Partial<Record<keyof IBulkUploadColumns, string>> = {};

    for (const header of headers) {
      const normalizedHeader = header
        .replace(/[^a-zA-Z0-9% ]+/g, '')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
      const mappedField = this.invoiceFieldMapper[normalizedHeader];
      if (mappedField) {
        mapped[mappedField] = header;
      }
    }

    return mapped;
  }
}

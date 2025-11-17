import { Injectable } from '@angular/core';
import { IBulkUploadInvoiceColumns } from '../../shared/models/bulkUploadInvoice.model';

@Injectable({
  providedIn: 'root'
})
export class BulkUploadInvoiceMapperService {
  invoiceFieldMapper: Record<string, keyof IBulkUploadInvoiceColumns> = {
    id: 'id',

    'sr no': 'srNo',
    'serial no': 'srNo',
    srno: 'srNo',

    date: 'invoiceDate',
    'invoice date': 'invoiceDate',
    'voucher date': 'invoiceDate',
    'bill date': 'invoiceDate',
    'inv date': 'invoiceDate',
    'posting date': 'invoiceDate',

    party: 'partyName',
    'party name': 'partyName',

    gstin: 'GSTIN',
    'gst no': 'GSTIN',
    'gst number': 'GSTIN',
    'party gstin': 'GSTIN',

    contact: 'contact',
    phoneNo: 'contact',
    'party contact no': 'contact',
    'Party Contact': 'contact',
    'party phone': 'contact',

    'party email': 'email',
    emailId: 'email',
    email: 'email',

    'party pan': 'pan',
    pan: 'pan',

    'party address1': 'address1',
    'address 1': 'address1',
    address1: 'address1',
    'party address2': 'address2',
    'address 2': 'address2',
    address2: 'address2',

    'party city': 'city',
    city: 'city',
    'party State': 'state',
    state: 'state',
    pincode: 'pinCode',
    'pin code': 'pinCode',

    item: 'itemName',
    'item name': 'itemName',
    product: 'itemName',
    'product name': 'itemName',
    'Service name': 'itemName',

    description: 'itemDescription',
    'hsn code': 'hsnCode',
    'sac code': 'hsnCode',
    hsn: 'hsnCode',

    unit: 'unit',
    quantity: 'quantity',
    qty: 'quantity',
    rate: 'rate',
    price: 'rate',
    amount: 'amount',
    total: 'total',
    'sub total': 'total',
    discount: 'discount',
    'discount amount': 'discount',
    'cgst rate': 'CGSTRate',
    'cgst%': 'CGSTRate',
    'cgst %': 'CGSTRate',
    'cgst amount': 'CGSTAmount',
    'cgst rs': 'CGSTAmount',
    'sgst rate': 'SGSTRate',
    'sgst%': 'SGSTRate',
    'sgst %': 'SGSTRate',
    'sgst amount': 'SGSTAmount',
    'sgst rs': 'SGSTAmount',
    'igst rate': 'IGSTRate',
    'igst%': 'IGSTRate',
    'igst %': 'IGSTRate',
    'igst amount': 'IGSTAmount',
    'igst rs': 'IGSTAmount',

    'consignee name': 'consigneeName',
    'consignee gstin': 'consigneeGSTIN',
    'consignee contact': 'consigneeContact',
    'consignee email': 'consigneeEmail',
    'consignee pan': 'consigneePan',
    'consignee address 1': 'consigneeAddress1',
    'consignee address 2': 'consigneeAddress2',
    'consignee city': 'consigneeCity',
    'consignee state': 'consigneeState',
    'consignee pin code': 'consigneePinCode',

    subtotal: 'total',

    'tcs rate': 'TCSRate',
    'tcs amount': 'TCSAmount',

    remarks: 'remarks',
    'grand total': 'grandTotal'
  };

  getMappedHeaderFields(headers: string[]): Partial<Record<keyof IBulkUploadInvoiceColumns, string>> {
    const mapped: Partial<Record<keyof IBulkUploadInvoiceColumns, string>> = {};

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

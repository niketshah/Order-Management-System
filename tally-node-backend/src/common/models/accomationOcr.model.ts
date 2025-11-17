export interface IOcrResponse {
  data: IResponseData | null;
  error: string | undefined;
  message: string | undefined;
}

export interface IMultiPageResponse {
  data: string;
}

export interface IResponseData {
  seller_details: ISellerDetails;
  buyer_details: IBuyerDetails;
  ship_to_details: IShipToDetails;
  invoice_details: IInvoiceDetails;
  tax_details: ITaxDetails;
  shipment_details: IShipmentDetails;
  order_details: IOrderDetails;
  tracking_details: ITrackingDetails;
  item_details: IItemDetail[];
}

export interface ISellerDetails {
  seller_name: string;
  seller_address: string;
  seller_city: string;
  seller_state: string;
  seller_pan: string;
  seller_gst: string;
}

export interface IBuyerDetails {
  buyer_name: string;
  buyer_address: string;
  buyer_city: string;
  buyer_state: string;
  buyer_pan: string;
  buyer_gst: string;
}

export interface IShipToDetails {
  ship_to_name: string;
  ship_to_address: string;
  ship_to_city: string;
  ship_to_state: string;
  ship_to_pan: string;
  ship_to_gst: string;
}

export interface IInvoiceDetails {
  lut_bond_number: string;
  lut_bond_challan_number: string;
  lut_bond_date: string;
  invoice_number: string;
  invoice_value: string;
  invoice_date: string;
  invoice_currency: string;
}

export interface ITaxDetails {
  tcs_percentage: string;
  tcs_amount: string;
  additional_post_tax_items: string;
  additional_post_tax_items_amount: string;
}

export interface IShipmentDetails {
  vehicle_number: string;
  lr_number: string;
  credit_days: string;
  eway_bill_number: string;
  e_invoice_number: string;
}

export interface IOrderDetails {
  po_number: string;
  delivery_number: string;
  transporter_name: string;
  total_igst: string;
  total_cgst: string;
  total_sgst: string;
}

export interface ITrackingDetails {
  batch_no: string;
  serial_no: string;
}

export interface IItemDetail {
  item_name: string;
  item_description: string;
  item_hsn_sac_code: string;
  item_unit_of_measurement: string;
  serial_number: string;
  item_quantity: string;
  alter_quantity: string;
  item_rate: string;
  item_value: string;
  discount_product_wise_percentage: string;
  discount_product_wise_amount: string;
  additional_cost_product_wise: string;
  sgst_rate: string;
  sgst_amount: string;
  cgst_rate: string;
  cgst_amount: string;
  igst_rate: string;
  igst_amount: string;
  gst_rate: string;
  gst_amount: string;
  qty_cess_rate: string;
  qty_cess_amount: string;
  cess_rate: string;
  cess_amount: string;
}

export interface IBankResponseData {
  serial_number: string;
  transaction_date: string;
  value_date: string;
  description: string;
  reference_number: string;
  withdrawal: string;
  deposit: string;
  balance: string;
  parsed_dt: string;
  balance_check: boolean;
  balance_check_validation: string;
  line_confidence_score: number;
  party_name: string;
  category: string;
  transaction_type: string;
}

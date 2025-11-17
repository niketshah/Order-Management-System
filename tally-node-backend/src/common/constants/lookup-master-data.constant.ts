export class LookupMasterDataConstant {
  static LOOKUP_MASTER_DATA_TYPE = {
    GST_TYPE: 'gstType',
    TAXABILITY_TYPE: 'taxabilityType',
    BANK: 'bank',
    BANK_TRANSACTION_TYPE: 'bankTransactionType',
    PAYMENT_MODE: 'paymentMode',
    OCR_PROVIDER: 'ocrProvider',
    VEHICLE_TYPE: 'vehicleType',
    BILL_TRANSACTION_TYPE: 'billTransactionType',
    MODE_TYPE: 'modeType',
    DOCUMENT_TYPE: 'documentType',
    SUPPLY_TYPE: 'supplyType',
    SUB_TYPE: 'subType',
    QUOTATION_TEMPLATE_TYPE: 'quotationTemplateType',
    QUOTATION_SERIES_RESET_TYPE: 'quotationSeriesResetType',
    GST_APPLICABLE: 'gstApplicable',
    HSN_SOURCE: 'hsnSource',
    GST_SOURCE: 'gstSource',
    TYPE_OF_SUPPLY: 'typeOfSupply',
    INCLUDE_IN_ASSESSABLE: 'includeInAssessable',
    APPROPRIATE_TO: 'appropriateTo',
    METHOD_OF_CALCULATION: 'methodOfCalculation',
    GST_SOURCE_FOR_LEDGER: 'gstSourceForLedger',
    GST_REGISTRATION_TYPE: 'gstRegistrationType',
    TYPE_OF_LEDGER: 'typeOfLedger',
  };

  static LOOKUP_MASTER_DATA_CD = {
    GST_TYPE_CD: {
      CGST: 'cgst',
      SGST: 'sgst',
      IGST: 'igst',
    },
    TAXABILITY_TYPE_CD: {
      EXEMPT: 'Exempt',
      NIL_RATED: 'Nil Rated',
      NON_GST: 'Non-GST',
      TAXABLE: 'Taxable',
    },
    BANK_TRANSACTION_TYPE: {
      PAYMENT: 'PAYMENT',
      RECEIPT: 'RECEIPT',
      CONTRA: 'CONTRA',
    },
    PAYMENT_MODE: {
      ONLINE: 'ONLINE',
      CASH: 'CASH',
      CHEQUE: 'CHEQUE',
    },
    OCR_PROVIDER: {
      EXTERNAL: 'v2',
      ACCOMATION: 'v1',
      EXTERNAL2: 'v4',
    },
    VEHICLE_TYPE: {
      REGULAR: 'R',
      OVER_DIMENSIONAL_CARGO: 'O',
    },
    BILL_TRANSACTION_TYPE: {
      REGULAR: '1',
      BILL_TO_SHIP_TO: '2',
      BILL_FROM_DISPATCH_FROM: '3',
      COMBINATION_OF_2_AND_3: '4',
    },
    MODE_TYPE: {
      ROAD: '1',
      RAIL: '2',
      AIR: '3',
      SHIP: '4',
    },
    DOCUMENT_TYPE: {
      TAX_INVOICE: 'INV',
      BILL_OF_SUPPLY: 'BIL',
    },
    SUPPLY_TYPE: {
      OUTWARD: 'O',
    },
    SUB_TYPE: {
      SUPPLY: '1',
      EXPORT: '3',
      SKD_CKD_LOTS: '9',
    },
    QUOTATION_TEMPLATE_TYPE: {
      PORTRAIT: 'portrait',
      LANDSCAPE: 'landscape',
      ACCO_TEMP: 'acco_temp',
    },
    QUOTATION_SERIES_RESET_TYPE: {
      MONTHLY: 'monthly',
      YEARLY: 'yearly',
    },
    GST_APPLICABLE: {
      APPLICABLE: '&#4; Applicable',
      NOT_APPLICABLE: '&#4; Not Applicable',
    },
    HSN_SOURCE: {
      AS_PER_COMPANY_STOCK_GROUP: 'As per Company/Stock Group',
      SPECIFY_DETAILS_HERE: 'Specify Details Here',
      USE_GST_CLASSIFICATION: 'Use GST Classification',
      SPECIFY_IN_VOUCHER: 'Specify in Voucher',
    },
    GST_SOURCE: {
      AS_PER_COMPANY_STOCK_GROUP: 'As per Company/Stock Group',
      SPECIFY_DETAILS_HERE: 'Specify Details Here',
      USE_GST_CLASSIFICATION: 'Use GST Classification',
      SPECIFY_IN_VOUCHER: 'Specify in Voucher',
    },
    TYPE_OF_SUPPLY: {
      GOODS: 'Goods',
      CAPITAL_GOODS: 'Capital Goods',
      SERVICES: 'Services',
    },

    GST_REGISTRATION_TYPE: {
      REGULAR: 'Regular',
      COMPOSITION: 'Composition',
      UNREGISTERED_CONSUMER: 'Unregistered/Consumer',
      GOVERNMENT_ENTITY_TDS: 'Government Entity / TDS',
      REGULAR_SEZ: 'Regular - SEZ',
      REGULAR_DEEMED_EXPORTER: 'Regular-Deemed Exporter',
      REGULAR_EXPORTS_EOU: 'Regular-Exports (EOU)',
      E_COMMERCE_OPERATOR: 'e-Commerce Operator',
      INPUT_SERVICE_DISTRIBUTOR: 'Input Service Distributor',
      EMBASSY_UN_BODY: 'Embassy/UN Body',
      NON_RESIDENT_TAXPAYER: 'Non-Resident Taxpayer',
    },

    INCLUDE_IN_ASSESSABLE: {
      NOT_APPLICABLE: '&#4; Not Applicable',
      GST: 'GST',
    },
    APPROPRIATE_TO: {
      GOODS: 'Goods',
      GOOD_AND_SERVICES: 'Goods and Services',
      SERVICES: 'Services',
    },
    METHOD_OF_CALCULATION: {
      BASED_ON_QUANTITY: 'Based on Quantity',
      BASED_ON_VALUE: 'Based on Value',
      NOT_APPLICABLE: '&#4; Not Applicable',
    },
    GST_SOURCE_FOR_LEDGER: {
      AS_PER_COMPANY_STOCK_GROUP: 'As per Company/Stock Group',
      SPECIFY_DETAILS_HERE: 'Specify Details Here',
      USE_GST_CLASSIFICATION: 'Use GST Classification',
      SPECIFY_SLAB_BASED_RATES: 'Specify Slab-Based Rates',
      SPECIFY_IN_VOUCHER: 'Specify in Voucher',
    },
    TYPE_OF_LEDGER: {
      DISCOUNT: 'Discount',
      INVOICE_ROUNDING: 'Invoice Rounding',
      NOT_APPLICABLE: '&#4; Not Applicable',
    },
    TYPE_OF_DUTY_TAXES: {
      GST: 'GST',
      OTHERS: 'Others',
    },
    TAX_TYPE: {
      IGST: 'IGST',
      CGST: 'CGST',
      SGST_UGST: 'SGST/UGST',
      CESS: 'Cess',
    },
  };
}

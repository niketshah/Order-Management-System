export class SocketConstants {
  static EVENT_TYPE = {
    SELECT_COMPANY: 'select_company',
    GET_XML_DATA: 'get_xml_data',
    ADD_MASTER_DATA: 'add_master_data',
    TALLY_DATA_RECEIVED_FROM_EXC: 'tally_data_received_from_exc',
    TALLY_COMPANY_GUID: 'tally_company_guid',
    POST_XML_DATA: 'post_xml_data',
    POST_MULTIPLE_XML_DATA: 'post_multiple_xml_data',
    POST_XML_DATA_RESPONSE: 'post_xml_data_response',
    ACCOMATION_OCR_COMPLETE: 'accomation_ocr_completed'
  };

  static XML_FILE_TYPE = {
    GET_ALL_COMPANY: 'get_all_company',
    GET_CURRENT_COMPANY: 'get_current_company',
    GET_STOCK_ITEMS: 'get_stock_items',
    GET_STOCK_UNITS: 'get_stock_units',
    GET_STOCK_GROUPS: 'get_stock_groups',
    GET_LEDGER_GROUPS: 'get_ledger_groups',
    GET_LEDGERS: 'get_ledgers',
    GET_COST_CENTERS: 'get_cost_centers',
    GET_COMPANY_MULTIPLE_GST: 'get_company_multiple_gst',
    GET_COMPANY_VOUCHER_TYPE: 'get_company_voucher_type',
    POST_COMPANY_LEDGER: 'create_ledger',
    POST_COMPANY_STOCK: 'create_stock',
    POST_EXPENSE_WITHOUT_ITEM: 'expense_wo_item',
    POST_EXPENSE_WITH_ITEM: 'expense_with_item',
    POST_EXPENSE_JOURNAL: 'expense_journal',
    POST_SALE_WITHOUT_ITEM: 'sales_wo_item',
    POST_SALE_WITH_ITEM: 'sales_with_item',
    POST_SALE_JOURNAL: 'sales_journal',
    GET_AGAINST_REFERENCE_RECEIVABLE: 'get_against_reference_receivable',
    GET_AGAINST_REFERENCE_PAYABLE: 'get_against_reference_payable',
    GET_AGAINST_REFERENCE_BY_LEDGER: 'get_against_reference_by_ledger',
    BANK_PAYMENT: 'bank_payment',
    BANK_RECEIPT: 'bank_receipt',
    BANK_CONTRA: 'bank_contra',
    GET_TRIAL_BALANCE_SHEET: 'get_trial_balance_sheet',
    GET_GST_CLASSIFICATION: 'get_gst_classification',
    POST_MASTER_DATA: 'post_master_data',
    GET_COMPANY_INFO: 'get_company_info',
    GET_GODOWNS: 'get_godowns'
  };

  static GET_MASTER_DATA_EVENTS = [
    SocketConstants.XML_FILE_TYPE.GET_STOCK_ITEMS,
    SocketConstants.XML_FILE_TYPE.GET_STOCK_UNITS,
    SocketConstants.XML_FILE_TYPE.GET_STOCK_GROUPS,
    SocketConstants.XML_FILE_TYPE.GET_LEDGER_GROUPS,
    SocketConstants.XML_FILE_TYPE.GET_LEDGERS,
    SocketConstants.XML_FILE_TYPE.GET_COST_CENTERS,
    SocketConstants.XML_FILE_TYPE.GET_COMPANY_MULTIPLE_GST,
    SocketConstants.XML_FILE_TYPE.GET_COMPANY_VOUCHER_TYPE,
    SocketConstants.XML_FILE_TYPE.GET_GST_CLASSIFICATION,
    SocketConstants.XML_FILE_TYPE.GET_COMPANY_INFO,
    SocketConstants.XML_FILE_TYPE.GET_GODOWNS
  ];
  static GET_MASTER_AGAINST_REFERENCE_EVENTS = [SocketConstants.XML_FILE_TYPE.GET_AGAINST_REFERENCE_RECEIVABLE, SocketConstants.XML_FILE_TYPE.GET_AGAINST_REFERENCE_PAYABLE];
}

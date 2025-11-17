export class SocketConstants {
  static EVENT_TYPE = {
    GET_XML_DATA: 'get_xml_data', // emit from angular
    SELECT_COMPANY: 'select_company', // emit from angular
    POST_XML_DATA: 'post_xml_data', // emit from angular
    POST_MULTIPLE_XML_DATA: 'post_multiple_xml_data', // emit from angular
    FIND_XML_DATA_FROM_EXC: 'find_xml_data_from_exc', // emit from server and listener on exc
    CREATE_TALLY_DATA_FROM_EXC: 'create_tally_data_from_exc', // emit from exc and listener on serve
    TALLY_DATA_RECEIVED_FROM_EXC: 'tally_data_received_from_exc', // emit from sever and listener on angular
    TALLY_COMPANY_GUID: 'tally_company_guid', // emit from exc and listener on server and angular
    POST_XML_DATA_TO_EXE: 'post_xml_data_to_exe', // emit from angular and lister in server
    POST_XML_DATA_RESPONSE_EXE: 'post_xml_data_response_exe', // emit from exc and lister on server
    POST_XML_DATA_RESPONSE: 'post_xml_data_response', // emit server and lister on angular
    POST_XML_DATA_RESPONSE_TO_JSON: 'post_xml_data_response_to_json', // emit server and lister on angular
    ACCOMATION_OCR_COMPLETE: 'accomation_ocr_completed', // emit from server and lister on angular
  };

  static XML_FILE_TYPE = {
    GET_ALL_COMPANY: 'get_all_company',
    GET_CURRENT_COMPANY: 'get_current_company',
    GET_STOCK_ITEMS: 'get_stock_items',
    GET_STOCK_UNITS: 'get_stock_units',
    GET_STOCK_GROUPS: 'get_stock_groups',
    GET_LEDGERS: 'get_ledgers',
    GET_LEDGER_GROUPS: 'get_ledger_groups',
    GET_COST_CENTERS: 'get_cost_centers',
    GET_COMPANY_MULTIPLE_GST: 'get_company_multiple_gst',
    GET_COMPANY_VOUCHER_TYPE: 'get_company_voucher_type',
    GET_SALES_VOUCHER_NUMBER_SERIES: 'get_sales_voucher_number_series',
    GET_PURCHASE_VOUCHER_NUMBER_SERIES: 'get_purchase_voucher_number_series',
    GET_AGAINST_REFERENCE_RECEIVABLE: 'get_against_reference_receivable',
    GET_AGAINST_REFERENCE_PAYABLE: 'get_against_reference_payable',
    GET_AGAINST_REFERENCE_BY_LEDGER: 'get_against_reference_by_ledger',
    POST_COMPANY_LEDGER: 'create_ledger',
    POST_COMPANY_LEDGER_CR_DR_TAG: 'create_ledger_cr_dr_tag',
    POST_COMPANY_LEDGER_INC_EXP_TAG: 'create_ledger_inc_exp_tag',
    POST_COMPANY_STOCK: 'create_stock',
    POST_EXPENSE_WITHOUT_ITEM: 'expense_wo_item',
    EXPENSE_WO_ITEM_ADD_DETAILS_TAG: 'expense_wo_item_add_details_tag',
    EXPENSE_WO_ITEM_DETAILS_TAG: 'expense_wo_item_details_tag',
    EXPENSE_WO_ITEM_GST_TAG: 'expense_wo_item_gst_tag',
    EXPENSE_WO_ITEM_ROUND_OFF_TAG: 'expense_wo_item_round_off_tag',
    EXPENSE_WO_ITEM_COST_CENTER_TAG: 'expense_wo_item_cost_center_tag',
    EXPENSE_WO_ITEM_TCS_TAG: 'expense_wo_item_tcs_tag',
    EXPENSE_WO_ITEM_TDS_TAG: 'expense_wo_item_tds_tag',
    POST_EXPENSE_WITH_ITEM: 'expense_with_item',
    EXPENSE_WITH_ITEM_STOCK_TAG: 'expense_with_item_stock_tag',
    EXPENSE_WITH_ITEM_STOCK_COST_CENTER_TAG: 'expense_with_item_stock_cost_center_tag',
    POST_EXPENSE_JOURNAL: 'expense_journal',
    EXPENSE_JOURNAL_LEDGER_TAG: 'expense_journal_ledger_tag',
    EXPENSE_JOURNAL_LEDGER_GST_TAG: 'expense_journal_ledger_gst_tag',
    BANK_PAYMENT: 'bank_payment',
    BANK_RECEIPT: 'bank_receipt',
    BANK_CONTRA: 'bank_contra',
    BANK_PAYMENT_WITH_AGAINST_REF_TAG: 'bank_payment_with_against_ref_tag',
    BANK_PAYMENT_WITH_SPLIT_ENTRIES_TAG: 'bank_payment_with_split_entries_tag',
    BANK_RECEIPT_WITH_AGAINST_REF_TAG: 'bank_receipt_with_against_ref_tag',
    BANK_RECEIPT_WITH_SPLIT_ENTRIES_TAG: 'bank_receipt_with_split_entries_tag',
    BANK_CONTRA_WITH_SPLIT_ENTRIES_TAG: 'bank_contra_with_split_entries_tag',
    POST_SALES_WITHOUT_ITEM: 'sales_wo_item',
    POST_SALES_JOURNAL: 'sales_journal',
    POST_SALES_WITH_ITEM: 'sales_with_item',
    POST_SAP_SALES_WITH_ITEM: 'sap_sales_with_item',
    SALES_WO_ITEM_ADD_DETAILS_TAG: 'sales_wo_item_add_details_tag',
    SALES_WO_ITEM_DETAILS_TAG: 'sales_wo_item_details_tag',
    SALES_WO_ITEM_GST_TAG: 'sales_wo_item_gst_tag',
    SALES_WO_ITEM_ROUND_OFF_TAG: 'sales_wo_item_round_off_tag',
    SALES_WO_ITEM_TCS_TAG: 'sales_wo_item_tcs_tag',
    SALES_WO_ITEM_TDS_TAG: 'sales_wo_item_tds_tag',
    SALES_JOURNAL_LEDGER_TAG: 'sales_journal_ledger_tag',
    SALES_JOURNAL_LEDGER_GST_TAG: 'sales_journal_ledger_gst_tag',
    SALES_WITH_ITEM_STOCK_TAG: 'sales_with_item_stock_tag',
    GET_TRIAL_BALANCE_SHEET: 'get_trial_balance_sheet',
    GET_INVENTORY_VOUCHER_BY_LEDGER: 'get_inventory_voucher_by_ledger',
    GET_GST_CLASSIFICATION: 'get_gst_classification',
    POST_MASTER_DATA: 'post_master_data',
    GET_MASTER_DATA: 'get_master_data',
    GET_COMPANY_INFO: 'get_company_info',
    GET_GODOWNS: 'get_godowns',
  };
}

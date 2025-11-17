import { inject, Injectable } from '@angular/core';
import { ExpenseFormService } from './expense-form.service';
import { catchError, combineLatest, distinctUntilChanged, map, merge, Observable, of, startWith, switchMap } from 'rxjs';
import { EExpenseType } from '../../shared/models/common.model';
import { Store } from '@ngrx/store';
import { selectLedgersByKeys, selectMasterData } from '../../state/master-data/master-data.selector';
import { ELedgerType, ILedger } from '../../shared/models/ledger.model';
import { LedgerGroupName } from '../../shared/constant/ledger.constants';
import { IVoucherTypeModel } from '../../shared/models/tallyMasterData.model';
import { MasterDataService } from '../../shared/services/master-data.service';
import { EMasterDataType } from '../../shared/models/masterData.model';
import { SalesFormService } from './sales-form.service';
import { ESaleType } from '../../shared/models/sales.model';
import { BulkExpenseFormService } from './bulk-expense-form.service';
import { InvoiceFormService } from './invoice-form.service';
import { QuotationFormService } from './quotation-form.service';
import { EInvoiceModuleType } from '../../shared/models/invoice.model';
import { EQuotationType } from '../../shared/models/quotation.model';

@Injectable({
  providedIn: 'root'
})
export class LedgerMapperService {
  _expenseFormService = inject(ExpenseFormService);
  _bulkExpenseFormService = inject(BulkExpenseFormService);
  _salesFormService = inject(SalesFormService);
  _invoiceFormService = inject(InvoiceFormService);
  _quotationFormService = inject(QuotationFormService);
  _masterDataService = inject(MasterDataService);
  _store = inject(Store);

  sundryLedgerKeys: string[] = [LedgerGroupName.SUNDRY_CREDITORS, LedgerGroupName.SUNDRY_DEBTORS];
  incomeLedgerKeys: string[] = [
    LedgerGroupName.DIRECT_EXPENSES,
    LedgerGroupName.DIRECT_INCOMES,
    LedgerGroupName.INDIRECT_EXPENSES,
    LedgerGroupName.INDIRECT_INCOMES,
    LedgerGroupName.PURCHASE_ACCOUNTS,
    LedgerGroupName.SALES_ACCOUNTS
  ];
  maintainBalanceKeys: string[] = [LedgerGroupName.PURCHASE_ACCOUNTS, LedgerGroupName.SALES_ACCOUNTS];

  private readonly ledgerMap = {
    [ELedgerType.ADD_LEDGER_EXPENSE]: {
      [EExpenseType.WITHOUT_ITEM]: [
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.PROVISIONS,
        LedgerGroupName.FIXED_ASSETS,
        LedgerGroupName.MISC_EXPENSE_ASSETS,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.PURCHASE_ACCOUNTS
      ],
      [EExpenseType.WITH_ITEM]: [
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.PROVISIONS,
        LedgerGroupName.FIXED_ASSETS,
        LedgerGroupName.MISC_EXPENSE_ASSETS,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.PURCHASE_ACCOUNTS
      ],
      [EExpenseType.JOURNAL]: [
        LedgerGroupName.BRANCH_DIVISION,
        LedgerGroupName.CAPITAL_ACCOUNT,
        LedgerGroupName.RESERVES_SURPLUS,
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.BANK_ACCOUNTS,
        LedgerGroupName.CASH_IN_HAND,
        LedgerGroupName.DEPOSITS_ASSET,
        LedgerGroupName.LOANS_ADVANCES,
        LedgerGroupName.SUNDRY_DEBTORS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.PROVISIONS,
        LedgerGroupName.SUNDRY_CREDITORS,
        LedgerGroupName.FIXED_ASSETS,
        LedgerGroupName.INVESTMENTS,
        LedgerGroupName.LOANS_LIABILITY,
        LedgerGroupName.BANK_OD_AC,
        LedgerGroupName.SECURED_LOANS,
        LedgerGroupName.UNSECURED_LOANS,
        LedgerGroupName.MISC_EXPENSE_ASSETS,
        LedgerGroupName.SUSPENSE_AC,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.PURCHASE_ACCOUNTS,
        LedgerGroupName.SALES_ACCOUNTS,
        LedgerGroupName.PROFIT_LOSS_AC,
        LedgerGroupName.RETAINED_EARNINGS
      ]
    },
    [ELedgerType.ADD_LEDGER_SALES]: {
      [ESaleType.WITHOUT_ITEM]: [
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.SALES_ACCOUNTS
      ],
      [ESaleType.WITH_ITEM]: [
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.SALES_ACCOUNTS
      ],
      [ESaleType.JOURNAL]: [
        LedgerGroupName.BRANCH_DIVISION,
        LedgerGroupName.CAPITAL_ACCOUNT,
        LedgerGroupName.RESERVES_SURPLUS,
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.BANK_ACCOUNTS,
        LedgerGroupName.CASH_IN_HAND,
        LedgerGroupName.DEPOSITS_ASSET,
        LedgerGroupName.LOANS_ADVANCES,
        LedgerGroupName.SUNDRY_DEBTORS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.PROVISIONS,
        LedgerGroupName.SUNDRY_CREDITORS,
        LedgerGroupName.FIXED_ASSETS,
        LedgerGroupName.INVESTMENTS,
        LedgerGroupName.LOANS_LIABILITY,
        LedgerGroupName.BANK_OD_AC,
        LedgerGroupName.SECURED_LOANS,
        LedgerGroupName.UNSECURED_LOANS,
        LedgerGroupName.MISC_EXPENSE_ASSETS,
        LedgerGroupName.SUSPENSE_AC,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.PURCHASE_ACCOUNTS,
        LedgerGroupName.SALES_ACCOUNTS,
        LedgerGroupName.PROFIT_LOSS_AC,
        LedgerGroupName.RETAINED_EARNINGS
      ]
    },
    [ELedgerType.GST_LEDGER_EXPENSE]: {
      [EExpenseType.WITHOUT_ITEM]: [
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.PROVISIONS,
        LedgerGroupName.FIXED_ASSETS,
        LedgerGroupName.MISC_EXPENSE_ASSETS,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.PURCHASE_ACCOUNTS
      ],
      [EExpenseType.WITH_ITEM]: [
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.PROVISIONS,
        LedgerGroupName.FIXED_ASSETS,
        LedgerGroupName.MISC_EXPENSE_ASSETS,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.PURCHASE_ACCOUNTS
      ],
      [EExpenseType.JOURNAL]: [
        LedgerGroupName.BRANCH_DIVISION,
        LedgerGroupName.CAPITAL_ACCOUNT,
        LedgerGroupName.RESERVES_SURPLUS,
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.BANK_ACCOUNTS,
        LedgerGroupName.CASH_IN_HAND,
        LedgerGroupName.DEPOSITS_ASSET,
        LedgerGroupName.LOANS_ADVANCES,
        LedgerGroupName.SUNDRY_DEBTORS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.PROVISIONS,
        LedgerGroupName.SUNDRY_CREDITORS,
        LedgerGroupName.FIXED_ASSETS,
        LedgerGroupName.INVESTMENTS,
        LedgerGroupName.LOANS_LIABILITY,
        LedgerGroupName.BANK_OD_AC,
        LedgerGroupName.SECURED_LOANS,
        LedgerGroupName.UNSECURED_LOANS,
        LedgerGroupName.MISC_EXPENSE_ASSETS,
        LedgerGroupName.SUSPENSE_AC,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.PURCHASE_ACCOUNTS,
        LedgerGroupName.SALES_ACCOUNTS,
        LedgerGroupName.PROFIT_LOSS_AC,
        LedgerGroupName.RETAINED_EARNINGS
      ]
    },
    [ELedgerType.GST_LEDGER_SALES]: {
      [ESaleType.WITHOUT_ITEM]: [
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.SALES_ACCOUNTS
      ],
      [ESaleType.WITH_ITEM]: [
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.SALES_ACCOUNTS
      ],
      [ESaleType.JOURNAL]: [
        LedgerGroupName.BRANCH_DIVISION,
        LedgerGroupName.CAPITAL_ACCOUNT,
        LedgerGroupName.RESERVES_SURPLUS,
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.BANK_ACCOUNTS,
        LedgerGroupName.CASH_IN_HAND,
        LedgerGroupName.DEPOSITS_ASSET,
        LedgerGroupName.LOANS_ADVANCES,
        LedgerGroupName.SUNDRY_DEBTORS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.PROVISIONS,
        LedgerGroupName.SUNDRY_CREDITORS,
        LedgerGroupName.FIXED_ASSETS,
        LedgerGroupName.INVESTMENTS,
        LedgerGroupName.LOANS_LIABILITY,
        LedgerGroupName.BANK_OD_AC,
        LedgerGroupName.SECURED_LOANS,
        LedgerGroupName.UNSECURED_LOANS,
        LedgerGroupName.MISC_EXPENSE_ASSETS,
        LedgerGroupName.SUSPENSE_AC,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.PURCHASE_ACCOUNTS,
        LedgerGroupName.SALES_ACCOUNTS,
        LedgerGroupName.PROFIT_LOSS_AC,
        LedgerGroupName.RETAINED_EARNINGS
      ]
    },
    [ELedgerType.PARTY_LEDGER]: {
      [EExpenseType.WITH_ITEM]: [
        LedgerGroupName.BRANCH_DIVISION,
        LedgerGroupName.BANK_ACCOUNTS,
        LedgerGroupName.CASH_IN_HAND,
        LedgerGroupName.SUNDRY_DEBTORS,
        LedgerGroupName.SUNDRY_CREDITORS,
        LedgerGroupName.BANK_OD_AC
      ],
      [EExpenseType.WITHOUT_ITEM]: [
        LedgerGroupName.BRANCH_DIVISION,
        LedgerGroupName.BANK_ACCOUNTS,
        LedgerGroupName.CASH_IN_HAND,
        LedgerGroupName.SUNDRY_DEBTORS,
        LedgerGroupName.SUNDRY_CREDITORS,
        LedgerGroupName.BANK_OD_AC
      ],
      [EExpenseType.JOURNAL]: [
        LedgerGroupName.BRANCH_DIVISION,
        LedgerGroupName.CAPITAL_ACCOUNT,
        LedgerGroupName.RESERVES_SURPLUS,
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.BANK_ACCOUNTS,
        LedgerGroupName.CASH_IN_HAND,
        LedgerGroupName.DEPOSITS_ASSET,
        LedgerGroupName.LOANS_ADVANCES,
        LedgerGroupName.SUNDRY_DEBTORS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.PROVISIONS,
        LedgerGroupName.SUNDRY_CREDITORS,
        LedgerGroupName.FIXED_ASSETS,
        LedgerGroupName.INVESTMENTS,
        LedgerGroupName.LOANS_LIABILITY,
        LedgerGroupName.BANK_OD_AC,
        LedgerGroupName.SECURED_LOANS,
        LedgerGroupName.UNSECURED_LOANS,
        LedgerGroupName.MISC_EXPENSE_ASSETS,
        LedgerGroupName.SUSPENSE_AC,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.PURCHASE_ACCOUNTS,
        LedgerGroupName.SALES_ACCOUNTS,
        LedgerGroupName.PROFIT_LOSS_AC,
        LedgerGroupName.RETAINED_EARNINGS
      ]
    },
    [ELedgerType.SALES_LEDGER]: {
      [EExpenseType.WITH_ITEM]: [LedgerGroupName.SALES_ACCOUNTS],
      [EExpenseType.WITHOUT_ITEM]: [
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.SALES_ACCOUNTS
      ],
      [EExpenseType.JOURNAL]: [
        LedgerGroupName.BRANCH_DIVISION,
        LedgerGroupName.CAPITAL_ACCOUNT,
        LedgerGroupName.RESERVES_SURPLUS,
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.BANK_ACCOUNTS,
        LedgerGroupName.CASH_IN_HAND,
        LedgerGroupName.DEPOSITS_ASSET,
        LedgerGroupName.LOANS_ADVANCES,
        LedgerGroupName.SUNDRY_DEBTORS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.PROVISIONS,
        LedgerGroupName.SUNDRY_CREDITORS,
        LedgerGroupName.FIXED_ASSETS,
        LedgerGroupName.INVESTMENTS,
        LedgerGroupName.LOANS_LIABILITY,
        LedgerGroupName.BANK_OD_AC,
        LedgerGroupName.SECURED_LOANS,
        LedgerGroupName.UNSECURED_LOANS,
        LedgerGroupName.MISC_EXPENSE_ASSETS,
        LedgerGroupName.SUSPENSE_AC,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.PURCHASE_ACCOUNTS,
        LedgerGroupName.SALES_ACCOUNTS,
        LedgerGroupName.PROFIT_LOSS_AC,
        LedgerGroupName.RETAINED_EARNINGS
      ]
    },
    [ELedgerType.PURCHASE_LEDGER]: {
      [EExpenseType.WITH_ITEM]: [LedgerGroupName.PURCHASE_ACCOUNTS],
      [EExpenseType.WITHOUT_ITEM]: [
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.PROVISIONS,
        LedgerGroupName.FIXED_ASSETS,
        LedgerGroupName.MISC_EXPENSE_ASSETS,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.PURCHASE_ACCOUNTS
      ],
      [EExpenseType.JOURNAL]: [
        LedgerGroupName.BRANCH_DIVISION,
        LedgerGroupName.CAPITAL_ACCOUNT,
        LedgerGroupName.RESERVES_SURPLUS,
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.BANK_ACCOUNTS,
        LedgerGroupName.CASH_IN_HAND,
        LedgerGroupName.DEPOSITS_ASSET,
        LedgerGroupName.LOANS_ADVANCES,
        LedgerGroupName.SUNDRY_DEBTORS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.PROVISIONS,
        LedgerGroupName.SUNDRY_CREDITORS,
        LedgerGroupName.FIXED_ASSETS,
        LedgerGroupName.INVESTMENTS,
        LedgerGroupName.LOANS_LIABILITY,
        LedgerGroupName.BANK_OD_AC,
        LedgerGroupName.SECURED_LOANS,
        LedgerGroupName.UNSECURED_LOANS,
        LedgerGroupName.MISC_EXPENSE_ASSETS,
        LedgerGroupName.SUSPENSE_AC,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.PURCHASE_ACCOUNTS,
        LedgerGroupName.SALES_ACCOUNTS,
        LedgerGroupName.PROFIT_LOSS_AC,
        LedgerGroupName.RETAINED_EARNINGS
      ]
    },
    [ELedgerType.ROUND_OFF_LEDGER_EXPENSE]: {
      [EExpenseType.WITHOUT_ITEM]: [
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.PROVISIONS,
        LedgerGroupName.FIXED_ASSETS,
        LedgerGroupName.MISC_EXPENSE_ASSETS,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.PURCHASE_ACCOUNTS
      ],
      [EExpenseType.WITH_ITEM]: [
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.PROVISIONS,
        LedgerGroupName.FIXED_ASSETS,
        LedgerGroupName.MISC_EXPENSE_ASSETS,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.PURCHASE_ACCOUNTS
      ],
      [EExpenseType.JOURNAL]: [
        LedgerGroupName.BRANCH_DIVISION,
        LedgerGroupName.CAPITAL_ACCOUNT,
        LedgerGroupName.RESERVES_SURPLUS,
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.BANK_ACCOUNTS,
        LedgerGroupName.CASH_IN_HAND,
        LedgerGroupName.DEPOSITS_ASSET,
        LedgerGroupName.LOANS_ADVANCES,
        LedgerGroupName.SUNDRY_DEBTORS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.PROVISIONS,
        LedgerGroupName.SUNDRY_CREDITORS,
        LedgerGroupName.FIXED_ASSETS,
        LedgerGroupName.INVESTMENTS,
        LedgerGroupName.LOANS_LIABILITY,
        LedgerGroupName.BANK_OD_AC,
        LedgerGroupName.SECURED_LOANS,
        LedgerGroupName.UNSECURED_LOANS,
        LedgerGroupName.MISC_EXPENSE_ASSETS,
        LedgerGroupName.SUSPENSE_AC,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.PURCHASE_ACCOUNTS,
        LedgerGroupName.SALES_ACCOUNTS,
        LedgerGroupName.PROFIT_LOSS_AC,
        LedgerGroupName.RETAINED_EARNINGS
      ]
    },
    [ELedgerType.ROUND_OFF_LEDGER_SALES]: {
      [ESaleType.WITHOUT_ITEM]: [
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.SALES_ACCOUNTS
      ],
      [ESaleType.WITH_ITEM]: [
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.SALES_ACCOUNTS
      ],
      [ESaleType.JOURNAL]: [
        LedgerGroupName.BRANCH_DIVISION,
        LedgerGroupName.CAPITAL_ACCOUNT,
        LedgerGroupName.RESERVES_SURPLUS,
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.BANK_ACCOUNTS,
        LedgerGroupName.CASH_IN_HAND,
        LedgerGroupName.DEPOSITS_ASSET,
        LedgerGroupName.LOANS_ADVANCES,
        LedgerGroupName.SUNDRY_DEBTORS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.PROVISIONS,
        LedgerGroupName.SUNDRY_CREDITORS,
        LedgerGroupName.FIXED_ASSETS,
        LedgerGroupName.INVESTMENTS,
        LedgerGroupName.LOANS_LIABILITY,
        LedgerGroupName.BANK_OD_AC,
        LedgerGroupName.SECURED_LOANS,
        LedgerGroupName.UNSECURED_LOANS,
        LedgerGroupName.MISC_EXPENSE_ASSETS,
        LedgerGroupName.SUSPENSE_AC,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.PURCHASE_ACCOUNTS,
        LedgerGroupName.SALES_ACCOUNTS,
        LedgerGroupName.PROFIT_LOSS_AC,
        LedgerGroupName.RETAINED_EARNINGS
      ]
    },
    [ELedgerType.QUOTATION_LEDGER]: {
      [EQuotationType.WITH_ITEM]: [
        LedgerGroupName.BRANCH_DIVISION,
        LedgerGroupName.CAPITAL_ACCOUNT,
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.FIXED_ASSETS,
        LedgerGroupName.INVESTMENTS,
        LedgerGroupName.LOANS_LIABILITY,
        LedgerGroupName.MISC_EXPENSE_ASSETS,
        LedgerGroupName.SUSPENSE_AC,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.PURCHASE_ACCOUNTS,
        LedgerGroupName.SALES_ACCOUNTS,
        LedgerGroupName.PROFIT_LOSS_AC,
        LedgerGroupName.RETAINED_EARNINGS,
        LedgerGroupName.RESERVES_SURPLUS,
        LedgerGroupName.BANK_ACCOUNTS,
        LedgerGroupName.CASH_IN_HAND,
        LedgerGroupName.DEPOSITS_ASSET,
        LedgerGroupName.LOANS_ADVANCES,
        LedgerGroupName.STOCK_IN_HAND,
        LedgerGroupName.SUNDRY_DEBTORS,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.PROVISIONS,
        LedgerGroupName.SUNDRY_CREDITORS,
        LedgerGroupName.BANK_OD_AC,
        LedgerGroupName.SECURED_LOANS,
        LedgerGroupName.UNSECURED_LOANS
      ],
      [EQuotationType.WITHOUT_JOURNAL_ITEM]: [
        LedgerGroupName.BRANCH_DIVISION,
        LedgerGroupName.CAPITAL_ACCOUNT,
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.FIXED_ASSETS,
        LedgerGroupName.INVESTMENTS,
        LedgerGroupName.LOANS_LIABILITY,
        LedgerGroupName.MISC_EXPENSE_ASSETS,
        LedgerGroupName.SUSPENSE_AC,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.PURCHASE_ACCOUNTS,
        LedgerGroupName.SALES_ACCOUNTS,
        LedgerGroupName.PROFIT_LOSS_AC,
        LedgerGroupName.RETAINED_EARNINGS,
        LedgerGroupName.RESERVES_SURPLUS,
        LedgerGroupName.BANK_ACCOUNTS,
        LedgerGroupName.CASH_IN_HAND,
        LedgerGroupName.DEPOSITS_ASSET,
        LedgerGroupName.LOANS_ADVANCES,
        LedgerGroupName.STOCK_IN_HAND,
        LedgerGroupName.SUNDRY_DEBTORS,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.PROVISIONS,
        LedgerGroupName.SUNDRY_CREDITORS,
        LedgerGroupName.BANK_OD_AC,
        LedgerGroupName.SECURED_LOANS,
        LedgerGroupName.UNSECURED_LOANS
      ],
      [3]: []
    },
    [ELedgerType.INVOICE_LEDGER]: {
      [EInvoiceModuleType.WITH_ITEM]: [
        LedgerGroupName.BRANCH_DIVISION,
        LedgerGroupName.CAPITAL_ACCOUNT,
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.FIXED_ASSETS,
        LedgerGroupName.INVESTMENTS,
        LedgerGroupName.LOANS_LIABILITY,
        LedgerGroupName.MISC_EXPENSE_ASSETS,
        LedgerGroupName.SUSPENSE_AC,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.PURCHASE_ACCOUNTS,
        LedgerGroupName.SALES_ACCOUNTS,
        LedgerGroupName.PROFIT_LOSS_AC,
        LedgerGroupName.RETAINED_EARNINGS,
        LedgerGroupName.RESERVES_SURPLUS,
        LedgerGroupName.BANK_ACCOUNTS,
        LedgerGroupName.CASH_IN_HAND,
        LedgerGroupName.DEPOSITS_ASSET,
        LedgerGroupName.LOANS_ADVANCES,
        LedgerGroupName.STOCK_IN_HAND,
        LedgerGroupName.SUNDRY_DEBTORS,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.PROVISIONS,
        LedgerGroupName.SUNDRY_CREDITORS,
        LedgerGroupName.BANK_OD_AC,
        LedgerGroupName.SECURED_LOANS,
        LedgerGroupName.UNSECURED_LOANS
      ],
      [EInvoiceModuleType.WITHOUT_JOURNAL_ITEM]: [
        LedgerGroupName.BRANCH_DIVISION,
        LedgerGroupName.CAPITAL_ACCOUNT,
        LedgerGroupName.CURRENT_ASSETS,
        LedgerGroupName.CURRENT_LIABILITIES,
        LedgerGroupName.FIXED_ASSETS,
        LedgerGroupName.INVESTMENTS,
        LedgerGroupName.LOANS_LIABILITY,
        LedgerGroupName.MISC_EXPENSE_ASSETS,
        LedgerGroupName.SUSPENSE_AC,
        LedgerGroupName.DIRECT_EXPENSES,
        LedgerGroupName.DIRECT_INCOMES,
        LedgerGroupName.INDIRECT_EXPENSES,
        LedgerGroupName.INDIRECT_INCOMES,
        LedgerGroupName.PURCHASE_ACCOUNTS,
        LedgerGroupName.SALES_ACCOUNTS,
        LedgerGroupName.PROFIT_LOSS_AC,
        LedgerGroupName.RETAINED_EARNINGS,
        LedgerGroupName.RESERVES_SURPLUS,
        LedgerGroupName.BANK_ACCOUNTS,
        LedgerGroupName.CASH_IN_HAND,
        LedgerGroupName.DEPOSITS_ASSET,
        LedgerGroupName.LOANS_ADVANCES,
        LedgerGroupName.STOCK_IN_HAND,
        LedgerGroupName.SUNDRY_DEBTORS,
        LedgerGroupName.DUTIES_TAXES,
        LedgerGroupName.PROVISIONS,
        LedgerGroupName.SUNDRY_CREDITORS,
        LedgerGroupName.BANK_OD_AC,
        LedgerGroupName.SECURED_LOANS,
        LedgerGroupName.UNSECURED_LOANS
      ],
      [3]: []
    }
  };

  activeValue$ = merge(
    this._expenseFormService.expenseType$,
    this._salesFormService.saleType$,
    this._bulkExpenseFormService.expenseType$,
    this._quotationFormService.quotationType$,
    this._invoiceFormService.invoiceType$
  ).pipe(startWith(null), distinctUntilChanged());
  private readonly bankLedgerMap = [LedgerGroupName.BANK_ACCOUNTS, LedgerGroupName.CASH_IN_HAND, LedgerGroupName.BANK_OD_AC];
  private readonly bankPartyLedgerMap = [
    LedgerGroupName.BRANCH_DIVISION,
    LedgerGroupName.CAPITAL_ACCOUNT,
    LedgerGroupName.RESERVES_SURPLUS,
    LedgerGroupName.CURRENT_ASSETS,
    LedgerGroupName.BANK_ACCOUNTS,
    LedgerGroupName.CASH_IN_HAND,
    LedgerGroupName.DEPOSITS_ASSET,
    LedgerGroupName.LOANS_ADVANCES,
    LedgerGroupName.SUNDRY_DEBTORS,
    LedgerGroupName.CURRENT_LIABILITIES,
    LedgerGroupName.DUTIES_TAXES,
    LedgerGroupName.PROVISIONS,
    LedgerGroupName.SUNDRY_CREDITORS,
    LedgerGroupName.FIXED_ASSETS,
    LedgerGroupName.INVESTMENTS,
    LedgerGroupName.LOANS_LIABILITY,
    LedgerGroupName.BANK_OD_AC,
    LedgerGroupName.SECURED_LOANS,
    LedgerGroupName.UNSECURED_LOANS,
    LedgerGroupName.MISC_EXPENSE_ASSETS,
    LedgerGroupName.SUSPENSE_AC,
    LedgerGroupName.DIRECT_EXPENSES,
    LedgerGroupName.DIRECT_INCOMES,
    LedgerGroupName.INDIRECT_EXPENSES,
    LedgerGroupName.INDIRECT_INCOMES,
    LedgerGroupName.PURCHASE_ACCOUNTS,
    LedgerGroupName.SALES_ACCOUNTS,
    LedgerGroupName.RETAINED_EARNINGS
  ];

  private readonly bankContraPartyLedgerMap = [LedgerGroupName.BANK_ACCOUNTS, LedgerGroupName.CASH_IN_HAND, LedgerGroupName.BANK_OD_AC];
  private readonly invoicePartyLedgerMap = [LedgerGroupName.SUNDRY_CREDITORS, LedgerGroupName.SUNDRY_DEBTORS];

  getInvoicePartyLedgers$(): Observable<Record<ELedgerType, ILedger[]>> {
    return this._store.select(selectLedgersByKeys([[ELedgerType.INVOICE_PARTY_LEDGER, this.invoicePartyLedgerMap]])).pipe(
      catchError((error) => {
        console.error('Error fetching invoice party ledgers:', error);
        return of({} as Record<ELedgerType, ILedger[]>);
      })
    );
  }

  getBankLedgers$(): Observable<Record<ELedgerType, ILedger[]>> {
    return this._store.select(selectLedgersByKeys([[ELedgerType.BANK_LEDGER, this.bankLedgerMap]])).pipe(
      catchError((error) => {
        console.error('Error fetching bank ledgers:', error);
        return of({} as Record<ELedgerType, ILedger[]>);
      })
    );
  }

  getBankPartyLedgers$(): Observable<Record<ELedgerType, ILedger[]>> {
    return this._store.select(selectLedgersByKeys([[ELedgerType.PARTY_LEDGER, this.bankPartyLedgerMap]])).pipe(
      catchError((error) => {
        console.error('Error fetching bank ledgers:', error);
        return of({} as Record<ELedgerType, ILedger[]>);
      })
    );
  }

  getBankPartyLedgersForTransaction$(): Observable<Record<ELedgerType, ILedger[]>> {
    return this._store
      .select(
        selectLedgersByKeys([
          [ELedgerType.PARTY_LEDGER, this.bankPartyLedgerMap],
          [ELedgerType.CONTRA_PARTY_LEDGER, this.bankContraPartyLedgerMap]
        ])
      )
      .pipe(
        catchError((error) => {
          console.error('Error fetching bank ledgers:', error);
          return of({} as Record<ELedgerType, ILedger[]>);
        })
      );
  }

  getFields$(ledgerType: ELedgerType): Observable<LedgerGroupName[]> {
    return this.activeValue$.pipe(
      map((expenseType) => {
        const fields = this.getFieldsForExpenseType(expenseType, ledgerType);
        return fields;
      })
    );
  }

  getFieldsForExpenseType(expenseType: EExpenseType | ESaleType | EInvoiceModuleType | EQuotationType | null, ledgerType: ELedgerType): LedgerGroupName[] {
    const ledgerTypeMap = this.ledgerMap[ledgerType as keyof typeof this.ledgerMap] || {};
    const fieldsForExpenseType = expenseType ? ledgerTypeMap[expenseType] || [] : [];
    return fieldsForExpenseType;
  }

  getLedgers$(ledgerTypes: ELedgerType[]): Observable<Record<ELedgerType, ILedger[]>> {
    const ledgerKeys$ = ledgerTypes.map((ledgerType) => this.getFields$(ledgerType).pipe(map((keySet) => [ledgerType, keySet] as [ELedgerType, LedgerGroupName[]])));
    return combineLatest(ledgerKeys$).pipe(
      switchMap((ledgerKeyPairs) => {
        return this._store.select(selectLedgersByKeys(ledgerKeyPairs)).pipe(
          catchError((error) => {
            console.error('Error fetching ledgers:', error);
            return of({} as Record<ELedgerType, ILedger[]>);
          })
        );
      })
    );
  }

  getLedgersByType$(ledgerTypes: ELedgerType[], expenseType: EExpenseType | ESaleType | EInvoiceModuleType | EQuotationType | null): Observable<Record<ELedgerType, ILedger[]>> {
    const ledgerKeyPairs = ledgerTypes.map((ledgerType) => {
      const keySet = this.getFieldsForExpenseType(expenseType, ledgerType);
      return [ledgerType, keySet] as [ELedgerType, LedgerGroupName[]];
    });
    return this._store.select(selectLedgersByKeys(ledgerKeyPairs)).pipe(
      catchError((error) => {
        console.error('Error fetching ledgers:', error);
        return of({} as Record<ELedgerType, ILedger[]>);
      })
    );
  }

  getBulkLedgers$(ledgerTypes: ELedgerType[], invoiceType: EExpenseType | ESaleType | EInvoiceModuleType): Observable<Record<ELedgerType, ILedger[]>> {
    const ledgerKeys$ = ledgerTypes.map((ledgerType) =>
      this.getBulkFields$(ledgerType, invoiceType).pipe(map((keySet) => [ledgerType, keySet] as [ELedgerType, LedgerGroupName[]]))
    );
    return combineLatest(ledgerKeys$).pipe(
      switchMap((ledgerKeyPairs) => {
        return this._store.select(selectLedgersByKeys(ledgerKeyPairs)).pipe(
          catchError((error) => {
            console.error('Error fetching ledgers:', error);
            return of({} as Record<ELedgerType, ILedger[]>);
          })
        );
      })
    );
  }

  getBulkFields$(ledgerType: ELedgerType, invoiceType: EExpenseType | ESaleType | EInvoiceModuleType): Observable<LedgerGroupName[]> {
    const fields = this.getFieldsForExpenseType(invoiceType, ledgerType);
    return of(fields);
  }

  getVoucherTypes$(): Observable<IVoucherTypeModel[]> {
    return combineLatest([
      this._store.select(selectMasterData).pipe(map((masterData) => this._masterDataService.getMasterData(masterData, EMasterDataType.VOUCHER_TYPE))),
      this._expenseFormService.expenseType$.pipe()
    ]).pipe(
      map(([voucherTypes, expenseType]) => {
        if (!voucherTypes?.length) return [];
        return voucherTypes.filter((e: IVoucherTypeModel) => e.parent?.toLowerCase() === (expenseType === EExpenseType.JOURNAL ? 'journal' : 'purchase'));
      })
    );
  }

  getVoucherTypesByParent$(parentType: string): Observable<IVoucherTypeModel[]> {
    return this._store.select(selectMasterData).pipe(
      map((masterData) => this._masterDataService.getMasterData(masterData, EMasterDataType.VOUCHER_TYPE)),
      map((voucherTypes) => {
        if (!voucherTypes?.length) return [];
        return voucherTypes.filter((e: IVoucherTypeModel) => e.parent?.toLowerCase() === parentType.toLowerCase());
      })
    );
  }

  getAllVoucherTypes$(): Observable<IVoucherTypeModel[]> {
    return this._store.select(selectMasterData).pipe(
      map((masterData) => this._masterDataService.getMasterData(masterData, EMasterDataType.VOUCHER_TYPE)),
      map((voucherTypes) => {
        if (!voucherTypes?.length) return [];
        return voucherTypes;
      })
    );
  }

  getVoucherTypesForSales$(): Observable<IVoucherTypeModel[]> {
    return combineLatest([
      this._store.select(selectMasterData).pipe(map((masterData) => this._masterDataService.getMasterData(masterData, EMasterDataType.VOUCHER_TYPE))),
      this._salesFormService.saleType$.pipe()
    ]).pipe(
      map(([voucherTypes, saleType]) => {
        if (!voucherTypes?.length) return [];
        return voucherTypes.filter((e: IVoucherTypeModel) => e.parent?.toLowerCase() === (saleType === ESaleType.JOURNAL ? 'journal' : 'sales'));
      })
    );
  }

  getVoucherTypesForInvoice$(): Observable<IVoucherTypeModel[]> {
    return combineLatest([
      this._store.select(selectMasterData).pipe(map((masterData) => this._masterDataService.getMasterData(masterData, EMasterDataType.VOUCHER_TYPE))),
      this._invoiceFormService.invoiceType$.pipe()
    ]).pipe(
      map(([voucherTypes]) => {
        if (!voucherTypes?.length) return [];
        return voucherTypes.filter((e: IVoucherTypeModel) => e.parent?.toLowerCase() === 'sales');
      })
    );
  }
}

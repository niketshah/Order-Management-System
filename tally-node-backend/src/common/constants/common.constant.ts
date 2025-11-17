import { config } from 'dotenv';
import { EBankFileStatus, EExpenseProcessStatus, ESaleProcessStatus } from '../utilities/db.utils';
config();

export class CommonConstants {
  static readonly EXPENSE_STATUS_TYPE = {
    INBOX: [
      EExpenseProcessStatus.PROCESSING,
      EExpenseProcessStatus.UPLOADED,
      EExpenseProcessStatus.COMPLETED,
      EExpenseProcessStatus.SAVED,
      EExpenseProcessStatus.ERROR,
      EExpenseProcessStatus.DUPLICATE,
    ],
    REVIEW: [EExpenseProcessStatus.UNDER_REVIEW, EExpenseProcessStatus.APPROVED, EExpenseProcessStatus.ERROR_FROM_TALLY],
    ARCHIVED: [EExpenseProcessStatus.ARCHIVED],
  };

  static readonly SALES_STATUS_TYPE = {
    INBOX: [
      ESaleProcessStatus.PROCESSING,
      ESaleProcessStatus.UPLOADED,
      ESaleProcessStatus.COMPLETED,
      ESaleProcessStatus.SAVED,
      ESaleProcessStatus.ERROR,
      ESaleProcessStatus.DUPLICATE,
      ESaleProcessStatus.CONVERTED_FROM_INVOICE,
    ],
    REVIEW: [ESaleProcessStatus.UNDER_REVIEW, ESaleProcessStatus.APPROVED, ESaleProcessStatus.ERROR_FROM_TALLY],
    ARCHIVED: [ESaleProcessStatus.ARCHIVED],
  };

  static readonly BANK_STATUS_TYPE = {
    INBOX: [EBankFileStatus.PROCESSING, EBankFileStatus.NEW, EBankFileStatus.COMPLETED, EBankFileStatus.SAVED, EBankFileStatus.ERROR, EBankFileStatus.DUPLICATE],
    REVIEW: [EBankFileStatus.UNDER_REVIEW, EBankFileStatus.APPROVED, EBankFileStatus.ERROR_FROM_TALLY],
    ARCHIVED: [EBankFileStatus.ARCHIVED],
  };

  static decimalToNumberTransformer() {
    return {
      to: (value: number) => value, // transform data before storing it
      from: (value: string) => parseFloat(value), // transform data after retrieving it
    };
  }

  static stringToJsonTransformer() {
    return {
      to: (value: Object) => (value ? JSON.stringify(value) : null), // transform data before storing it
      from: (value: string) => value, // transform data after retrieving it
    };
  }

  static MailSubject = {
    OTP_VERIFICATION: 'Welcome to Accomation X Tally - Simplifying Your Accounting Journey',
    SIGNUP_CONFIRMATION: 'Welcome to Accomation X Tally - Simplifying Your Accounting Journey',
  };

  static FAKE_EMAIL_REGEX: RegExp =
    process.env.NODE_ENV === 'production'
      ? /^(?!.*@(yopmail\.com|tempmail\.com|10minutemail\.com|guerrillamail\.com|mailinator\.com|dispostable\.com|trashmail\.com|fakeinbox\.com|mytemp\.email|temp-mail\.org|emailondeck\.com|maildrop\.cc|throwawaymail\.com)).*$/
      : /.*/; // In non-production environments, allow all emails

  static MAX_ALLOWED_ENTRIES = 200;
  static MAX_BANK_ALLOWED_ENTRIES = 500;
}

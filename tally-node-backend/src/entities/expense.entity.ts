import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, OneToMany, ManyToOne, JoinColumn, OneToOne, Index } from 'typeorm';
import { ExpenseGstDetails } from './expenseGstDetails.entity';
import { ExpenseTdsDetails } from './expenseTdsDetails.entity';
import { ExpenseDetail } from './expenseDetail.entity';
import { EExpenseProcessStatus, EExpenseType, EInvoiceSource, EStatus } from '../common/utilities/db.utils';
import { User } from './user.entity';
import { ExpenseAddItemDetail } from './expenseAddItemDetail.entity';
import { Company } from './company.entity';
import { ExpenseFileUpload } from './expenseFileUpload.entity';
import { ExpenseTcsDetails } from './expenseTcsDetails.entity';
import { CommonConstants } from '../common/constants/common.constant';
import { BulkFileUpload } from './bulkFileUpload.entity';
import { ExpenseApproval } from './expenseApproval.entity';

@Index(['processStatus', 'companyId', 'deletedAt'])
@Entity({ name: 'expenses' })
export class Expense {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', nullable: true })
  srNo: number;

  @Column({ type: 'enum', enum: EStatus, default: EStatus.ACTIVE })
  status: EStatus;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int' })
  companyId: number;

  @OneToOne(() => ExpenseFileUpload)
  @JoinColumn({ name: 'expenseFileUploadId' })
  expenseFileUpload: ExpenseFileUpload;

  @Column({ type: 'int', nullable: true })
  expenseFileUploadId: number;

  @Column({ type: 'enum', enum: EExpenseProcessStatus, default: EExpenseProcessStatus.PROCESSING })
  processStatus: EExpenseProcessStatus;

  @Column({ type: 'boolean', default: false })
  isDuplicate: boolean;

  @Column({ type: 'enum', enum: EInvoiceSource, default: EInvoiceSource.MANUAL })
  source: EInvoiceSource;

  @Column({ type: 'varchar', length: 255, nullable: true })
  uuid: string;

  @Column({ type: 'varchar', nullable: true })
  voucherType: string; // default should be purchase if found in list

  @Column({ type: 'varchar', nullable: true })
  voucherTypeGUID: string;

  @Column({ type: 'date', nullable: true })
  voucherDate: string; // auto populate same date of invoiceDate if not found

  @Column({ type: 'varchar', nullable: true })
  voucherNumber: string;

  @Column({ type: 'date', nullable: true })
  invoiceDate: string; // read from ocr

  @Column({ type: 'varchar', nullable: true })
  invoiceNo: string; // read from ocr

  @Column({ type: 'varchar', nullable: true })
  purchaseExpenseLedger: string;

  @Column({ type: 'varchar', nullable: true })
  purchaseExpenseLedgerGUID: string;

  @Column({ type: 'varchar', nullable: true })
  gstRegistration: string;

  @Column({ type: 'varchar', nullable: true })
  gstRegistrationNumber: string;

  @Column({ type: 'varchar', nullable: true })
  gstRegistrationPOS: string;

  @Column({ type: 'varchar', nullable: true })
  gstRegistrationState: string;

  @Column({ type: 'varchar', nullable: true })
  gstRegistrationGUID: string;

  @Column({ type: 'varchar', nullable: true })
  voucherNumberSerial: string;

  @Column({ type: 'varchar', nullable: true })
  partyName: string;

  @Column({ type: 'varchar', nullable: true })
  partyMailingAddress: string;

  @Column({ type: 'varchar', nullable: true })
  partyAddressLine1: string;

  @Column({ type: 'varchar', nullable: true })
  partyAddressLine2: string;

  @Column({ type: 'varchar', nullable: true })
  partyAddressLine3: string;

  @Column({ type: 'varchar', nullable: true })
  partyAddressLine4: string;

  @Column({ type: 'varchar', nullable: true })
  partyAddressLine5: string;

  @Column({ type: 'varchar', nullable: true })
  state: string;

  @Column({ type: 'varchar', nullable: true })
  partyPinCode: string;

  @Column({ type: 'varchar', nullable: true })
  partyCountry: string;

  @Column({ type: 'varchar', nullable: true })
  partyGstRegistrationType: string;

  @Column({ type: 'varchar', nullable: true })
  companyGstRegistrationType: string;

  @Column({ type: 'varchar', nullable: true })
  partyGSTIN: string;

  @Column({ type: 'varchar', nullable: true })
  partyGSTINFromOCR: string;

  @Column({ type: 'varchar', nullable: true })
  partyLedger: string;

  @Column({ type: 'varchar', nullable: true })
  partyLedgerGUID: string;

  @Column({ type: 'varchar', nullable: true })
  costCenter: string;

  @Column({ type: 'varchar', nullable: true })
  costCenterGUID: string;

  @Column({ type: 'enum', enum: EExpenseType, default: EExpenseType.WITHOUT_ITEM, comment: '1 for WITHOUT_ITEM, 2 for with WITH_ITEM, 3 for JOURNAL' })
  expenseType: EExpenseType;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  baseTotal: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  subTotal: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  CGST: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  SGST: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  IGST: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  itemBaseTotal: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  itemSubTotal: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  itemCGST: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  itemSGST: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  itemIGST: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  addItemBaseTotal: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  addItemSubTotal: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  addItemCGST: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  addItemSGST: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  addItemIGST: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  gstSubTotal: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  TCS: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  TDS: number;

  @Column({ type: 'varchar', nullable: true })
  roundOfLedger: string;

  @Column({ type: 'varchar', nullable: true })
  roundOfLedgerGUID: string;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  roundOfAmount: number;

  @Column({ type: 'boolean', default: false })
  isRoundOfCleared: boolean;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  grandTotal: number;

  @Column({ type: 'smallint', default: 0 })
  pushInvoice: number;

  @Column({ type: 'text', nullable: true })
  narration: string;

  @Column({ type: 'text', nullable: true })
  errorMsg: string;

  @Column({ type: 'boolean', default: false })
  isTallyProcessing: boolean;

  @OneToOne(() => ExpenseApproval)
  @JoinColumn({ name: 'expenseApprovalId' })
  expenseApproval: ExpenseApproval;

  @Column({ type: 'int', nullable: true })
  expenseApprovalId: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  createdByUser: User;

  @Column({ type: 'int' })
  createdBy: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'updatedBy' })
  updatedByUser: User;

  @Column({ type: 'int', nullable: true })
  updatedBy: number;

  @Column({ type: 'varchar' })
  createdByIp: string;

  @Column({ type: 'varchar', nullable: true })
  updatedByIp: string;

  @Column({ type: 'bigint', nullable: true })
  documentId: number;

  @OneToMany(() => ExpenseDetail, expenseDetail => expenseDetail.expense, { cascade: true })
  expenseDetails: ExpenseDetail[];

  @OneToMany(() => ExpenseAddItemDetail, expenseAddItemDetail => expenseAddItemDetail.expense, { cascade: true })
  expenseAddItemDetails: ExpenseAddItemDetail[];

  @OneToMany(() => ExpenseTdsDetails, expenseTdsDetails => expenseTdsDetails.expense, { cascade: true })
  expenseTdsDetails: ExpenseTdsDetails[];

  @OneToMany(() => ExpenseTcsDetails, expenseTcsDetails => expenseTcsDetails.expense, { cascade: true })
  expenseTcsDetails: ExpenseTcsDetails[];

  @OneToMany(() => ExpenseGstDetails, expenseGstDetails => expenseGstDetails.expense, { cascade: true })
  expenseGstDetails: ExpenseGstDetails[];

  @ManyToOne(() => BulkFileUpload)
  @JoinColumn({ name: 'bulkFileId' })
  bulkFileUpload: BulkFileUpload;

  @Column({ type: 'int', nullable: true })
  bulkFileId: number;
}

// need to add index on

// processStatus companyId and deletedAt -> combined index
// all filter params -> invoiceNo, date, partyName, baseTotal, subTotal, TDS, TCS

import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { CommonConstants } from '../common/constants/common.constant';
import { Company } from './company.entity';
import { ExpenseApprovalFileUpload } from './expenseApprovalFileUpload.entity';
import { ExpenseCategory } from './expenseCategory.entity';
import { EExpenseApprovalProcessStatus, EInvoiceSource } from '../common/utilities/db.utils';

@Entity({ name: 'expense_approval' })
export class ExpenseApproval {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', nullable: true })
  srNo: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int' })
  companyId: number;

  @Column({ type: 'varchar', nullable: true })
  fileName: string;

  @OneToOne(() => ExpenseApprovalFileUpload)
  @JoinColumn({ name: 'expenseApprovalFileUploadId' })
  expenseApprovalFileUpload: ExpenseApprovalFileUpload;

  @Column({ type: 'int', nullable: true })
  expenseApprovalFileUploadId: number;

  @ManyToOne(() => ExpenseCategory)
  @JoinColumn({ name: 'categoryId' })
  category: ExpenseCategory;

  @Column({ type: 'int', nullable: true })
  categoryId: number;

  @Column({ type: 'date', nullable: true })
  invoiceDate: string; // read from ocr

  @Column({ type: 'varchar', nullable: true })
  partyName: string;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  invoiceAmount: number;

  @Column({ type: 'enum', enum: EInvoiceSource, default: EInvoiceSource.MANUAL })
  source: EInvoiceSource;

  @Column({ type: 'enum', enum: EExpenseApprovalProcessStatus, default: EExpenseApprovalProcessStatus.PROCESSING })
  processStatus: EExpenseApprovalProcessStatus;

  @Column({ type: 'boolean', default: false })
  isDuplicate: boolean;

  @Column({ type: 'text', nullable: true })
  errorMsg: string;

  @Column({ type: 'text', nullable: true })
  categoryWarningMsg: string;

  @Column({ type: 'boolean', default: false })
  isCategoryAutoMapped: boolean;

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

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}

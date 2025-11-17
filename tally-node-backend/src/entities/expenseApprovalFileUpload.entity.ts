import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { EFileType, EInvoiceType, EPageType } from '../common/utilities/db.utils';
import { Company } from './company.entity';
import { ExpenseApproval } from './expenseApproval.entity';
import { AccomationOcrJob } from './accomationOcrJob.entity';

@Entity({ name: 'expense_approval_file_upload' })
export class ExpenseApprovalFileUpload {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar' })
  fileName: string;

  @Column({ type: 'varchar' })
  originalFileName: string;

  @Column({ type: 'enum', enum: EFileType })
  fileType: EFileType;

  @Column({ type: 'enum', enum: EPageType })
  pageType: EPageType;

  @Column({ type: 'enum', enum: EInvoiceType })
  invoiceType: EInvoiceType;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'varchar' })
  documentId: string;

  @Column({ type: 'int' })
  pageCount: number;

  @Column({ type: 'int' })
  fromPage: number;

  @Column({ type: 'int' })
  toPage: number;

  @OneToOne(() => ExpenseApproval, expenseApproval => expenseApproval.expenseApprovalFileUpload)
  expenseApproval: ExpenseApproval;

  @OneToOne(() => AccomationOcrJob, accomationOcrJob => accomationOcrJob.expenseApprovalFileUpload)
  accomationOcrJob: AccomationOcrJob;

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

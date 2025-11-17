import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { AccomationOcrJob } from './accomationOcrJob.entity';
import { EFileType, EInvoiceType, EPageType } from '../common/utilities/db.utils';
import { Expense } from './expense.entity';
import { Company } from './company.entity';

@Entity({ name: 'expense_file_upload' })
export class ExpenseFileUpload {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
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

  @Column()
  documentId: string;

  @Column()
  pageCount: number;

  @Column()
  fromPage: number;

  @Column()
  toPage: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;

  @OneToOne(() => Expense, expense => expense.expenseFileUpload)
  expense: Expense;

  @OneToOne(() => AccomationOcrJob, accomationOcrJob => accomationOcrJob.expenseFileUpload)
  accomationOcrJob: AccomationOcrJob;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  createdBy: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'updatedBy' })
  updatedBy: User;

  @Column({ type: 'varchar' })
  createdByIp: string;

  @Column({ type: 'varchar', nullable: true })
  updatedByIp: string;
}

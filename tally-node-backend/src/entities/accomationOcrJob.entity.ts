import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { Company } from './company.entity';
import { EAccomationOcrJobStatus } from '../common/utilities/db.utils';
import { ExpenseFileUpload } from './expenseFileUpload.entity';
import { SaleFileUpload } from './saleFileUpload.entity';
import { BankFileUpload } from './bankFileUpload.entity';
import { Organization } from './organization.entity';
import { OrganizationInvoiceUpload } from './organizationInvoiceUpload.entity';
import { AccomationOcrJobResponse } from './accomationOcrJobResponse.entity';
import { ExpenseApprovalFileUpload } from './expenseApprovalFileUpload.entity';

@Entity({ name: 'accomation_ocr_job' })
export class AccomationOcrJob {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'bigint' })
  jobId: number;

  @Column({
    type: 'enum',
    enum: EAccomationOcrJobStatus,
    default: EAccomationOcrJobStatus.PROCESSING,
  })
  jobStatus: EAccomationOcrJobStatus;

  @Column({ type: 'json', nullable: true })
  errorMsg: string;

  @ManyToOne(() => Organization)
  @JoinColumn({ name: 'organizationId' })
  organization: Organization;

  @Column({ type: 'int' })
  organizationId: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int', nullable: true })
  companyId: number;

  @OneToOne(() => ExpenseFileUpload)
  @JoinColumn({ name: 'expenseFileUploadId' })
  expenseFileUpload: ExpenseFileUpload;

  @Column({ type: 'int', nullable: true })
  expenseFileUploadId: number;

  @OneToOne(() => ExpenseApprovalFileUpload)
  @JoinColumn({ name: 'expenseApprovalFileUploadId' })
  expenseApprovalFileUpload: ExpenseApprovalFileUpload;

  @Column({ type: 'int', nullable: true })
  expenseApprovalFileUploadId: number;

  @OneToOne(() => SaleFileUpload)
  @JoinColumn({ name: 'saleFileUploadId' })
  saleFileUpload: SaleFileUpload;

  @Column({ type: 'int', nullable: true })
  saleFileUploadId: number;

  @OneToOne(() => BankFileUpload)
  @JoinColumn({ name: 'bankFileUploadId' })
  bankFileUpload: BankFileUpload;

  @Column({ type: 'int', nullable: true })
  bankFileUploadId: number;

  @OneToOne(() => OrganizationInvoiceUpload)
  @JoinColumn({ name: 'organizationInvoiceUploadId' })
  organizationInvoiceUpload: OrganizationInvoiceUpload;

  @Column({ type: 'int', nullable: true })
  organizationInvoiceUploadId: number;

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

  @Column({ type: 'varchar', nullable: true })
  createdByIp: string;

  @Column({ type: 'varchar', nullable: true })
  updatedByIp: string;

  @OneToOne(() => AccomationOcrJobResponse, response => response.accomationOcrJob)
  accomationOcrJobResponse: AccomationOcrJobResponse;
}

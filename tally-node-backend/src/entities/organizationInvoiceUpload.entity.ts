import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { EFileType, EInvoiceType, EOrganizationProcessStatus, EPageType } from '../common/utilities/db.utils';
import { AccomationOcrJob } from './accomationOcrJob.entity';
import { Organization } from './organization.entity';

@Entity({ name: 'organization_invoice_upload' })
export class OrganizationInvoiceUpload {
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

  @ManyToOne(() => Organization)
  @JoinColumn({ name: 'organizationId' })
  organization: Organization;

  @Column({ type: 'json', nullable: true })
  processData: string;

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

  @OneToOne(() => AccomationOcrJob, accomationOcrJob => accomationOcrJob.organizationInvoiceUpload)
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

  @Column({
    type: 'enum',
    enum: EOrganizationProcessStatus,
    default: EOrganizationProcessStatus.PROCESSING,
  })
  processStatus: EOrganizationProcessStatus;
}

import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { EBulkUploadInvoiceType, EBulkUploadModule, EBulkUploadStatus } from '../common/utilities/db.utils';
import { Company } from './company.entity';
import { BulkFileHeaderMapper } from './bulkFileHeaderMapper.entity';
import { Expense } from './expense.entity';
import { Sale } from './sale.entity';
import { Invoice } from './invoice.entity';

@Entity({ name: 'bulk_file_upload' })
export class BulkFileUpload {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  fileName: string;

  @Column({ type: 'varchar' })
  originalFileName: string;

  @Column({ type: 'enum', enum: EBulkUploadModule })
  moduleType: EBulkUploadModule;

  @Column({ type: 'enum', enum: EBulkUploadInvoiceType })
  invoiceType: EBulkUploadInvoiceType;

  @Column({ type: 'enum', enum: EBulkUploadStatus, default: EBulkUploadStatus.UPLOADED })
  status: EBulkUploadInvoiceType;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;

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

  @ManyToOne(() => BulkFileHeaderMapper, mapper => mapper.bulkUpload)
  @JoinColumn({ name: 'bulkFileUploadMapperId' })
  mapper: BulkFileHeaderMapper;

  @Column({ type: 'varchar', nullable: true })
  errorMessage: string;

  @OneToMany(() => Expense, expense => expense.bulkFileUpload)
  expenses: Expense[];

  @OneToMany(() => Sale, sale => sale.bulkFileUpload)
  sale: Sale[];

  @OneToMany(() => Invoice, invoice => invoice.bulkFileUpload)
  invoice: Invoice[];
}

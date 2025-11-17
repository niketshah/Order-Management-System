import { Column, CreateDateColumn, DeleteDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { EBulkUploadInvoiceType, EBulkUploadModule } from '../common/utilities/db.utils';
import { Company } from './company.entity';
import { BulkFileUpload } from './bulkFileUpload.entity';

@Entity({ name: 'bulk_file_header_mapper' })
@Index(['headers'], { fulltext: true })
export class BulkFileHeaderMapper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: EBulkUploadModule })
  moduleType: EBulkUploadModule;

  @Column({ type: 'enum', enum: EBulkUploadInvoiceType })
  invoiceType: EBulkUploadInvoiceType;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'varchar', nullable: true })
  srNo: string;

  @Column({ type: 'varchar' })
  invoiceDate: string;

  @Column({ type: 'varchar' })
  invoiceNumber: string;

  @Column({ type: 'varchar' })
  partyName: string;

  @Column({ type: 'varchar', nullable: true })
  GSTIN: string;

  @Column({ type: 'varchar', nullable: true })
  contact: string;

  @Column({ type: 'varchar', nullable: true })
  email: string;

  @Column({ type: 'varchar', nullable: true })
  pan: string;

  @Column({ type: 'varchar', nullable: true })
  address1: string;

  @Column({ type: 'varchar', nullable: true })
  address2: string;

  @Column({ type: 'varchar', nullable: true })
  city: string;

  @Column({ type: 'varchar', nullable: true })
  state: string;

  @Column({ type: 'varchar', nullable: true })
  pinCode: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeGSTIN: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeContact: string;

  @Column({ type: 'varchar', nullable: true })
  consigneePan: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeEmail: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeAddress1: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeAddress2: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeCity: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeState: string;

  @Column({ type: 'varchar', nullable: true })
  consigneePinCode: string;

  @Column({ type: 'varchar', nullable: true })
  freightDiscount: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeName: string;

  @Column({ type: 'varchar', nullable: true })
  launchDiscount: string;

  @Column({ type: 'varchar', nullable: true })
  branchName: string;

  @Column({ type: 'varchar', nullable: true })
  dispatchDocNo: string;

  @Column({ type: 'varchar', nullable: true })
  dispatchThru: string;

  @Column({ type: 'varchar', nullable: true })
  dispatchRH: string;

  @Column({ type: 'varchar', nullable: true })
  destinationRH: string;

  @Column({ type: 'varchar', nullable: true })
  transporterName: string;

  @Column({ type: 'varchar', nullable: true })
  vehicleNumber: string;

  @Column({ type: 'varchar', nullable: true })
  itemName: string;

  @Column({ type: 'varchar', nullable: true })
  itemDescription: string;

  @Column({ type: 'varchar', nullable: true })
  hsnCode: string;

  @Column({ type: 'varchar', nullable: true })
  unit: string;

  @Column({ type: 'varchar', nullable: true })
  rate: string;

  @Column({ type: 'varchar', nullable: true })
  quantity: string;

  @Column({ type: 'varchar', nullable: true })
  discount: string;

  @Column({ type: 'varchar' })
  amount: string;

  @Column({ type: 'varchar', nullable: true })
  CGSTRate: string;

  @Column({ type: 'varchar', nullable: true })
  CGSTAmount: string;

  @Column({ type: 'varchar', nullable: true })
  SGSTRate: string;

  @Column({ type: 'varchar', nullable: true })
  SGSTAmount: string;

  @Column({ type: 'varchar', nullable: true })
  IGSTRate: string;

  @Column({ type: 'varchar', nullable: true })
  IGSTAmount: string;

  @Column({ type: 'varchar', nullable: true })
  total: string;

  @Column({ type: 'varchar', nullable: true })
  TCSRate: string;

  @Column({ type: 'varchar', nullable: true })
  TCSAmount: string;

  @Column({ type: 'varchar', nullable: true })
  remarks: string;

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

  @OneToMany(() => BulkFileUpload, uploader => uploader.mapper)
  bulkUpload: BulkFileUpload;

  @Column({ type: 'text' })
  headers: string;
}

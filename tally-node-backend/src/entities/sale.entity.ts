import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn, OneToOne, OneToMany, Index } from 'typeorm';
import { EInvoiceSource, ESaleProcessStatus, ESaleType, EStatus } from '../common/utilities/db.utils';
import { User } from './user.entity';
import { Company } from './company.entity';
import { CommonConstants } from '../common/constants/common.constant';
import { SaleFileUpload } from './saleFileUpload.entity';
import { SaleDetail } from './saleDetail.entity';
import { SaleAddItemDetail } from './saleAddItemDetail.entity';
import { SaleTdsDetails } from './saleTdsDetails.entity';
import { SaleTcsDetails } from './saleTcsDetails.entity';
import { SaleGstDetails } from './saleGstDetails.entity';
import { BulkFileUpload } from './bulkFileUpload.entity';

@Index(['processStatus', 'companyId', 'deletedAt'])
@Entity({ name: 'sale' })
export class Sale {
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

  @OneToOne(() => SaleFileUpload)
  @JoinColumn({ name: 'saleFileUploadId' })
  saleFileUpload: SaleFileUpload;

  @Column({ type: 'int', nullable: true })
  saleFileUploadId: number;

  @Column({
    type: 'enum',
    enum: ESaleProcessStatus,
    default: ESaleProcessStatus.PROCESSING,
  })
  processStatus: ESaleProcessStatus;

  @Column({ type: 'boolean', default: false })
  isDuplicate: boolean;

  @Column({
    type: 'enum',
    enum: EInvoiceSource,
    default: EInvoiceSource.MANUAL,
  })
  source: EInvoiceSource;

  @Column({ type: 'varchar', length: 255, nullable: true })
  uuid: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  branchName: string;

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
  saleLedger: string;

  @Column({ type: 'varchar', nullable: true })
  saleLedgerGUID: string;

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

  @Column({ type: 'varchar', nullable: true })
  godown: string;

  @Column({ type: 'varchar', nullable: true })
  godownGUID: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeGSTINFromOCR: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeName: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeLedger: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeLedgerGUID: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeGSTIN: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeMailingAddress: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeAddressLine1: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeAddressLine2: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeAddressLine3: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeAddressLine4: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeAddressLine5: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeState: string;

  @Column({ type: 'varchar', nullable: true })
  consigneeCountry: string;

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

  @Column({
    type: 'enum',
    enum: ESaleType,
    default: ESaleType.WITHOUT_ITEM,
    comment: '1 for WITHOUT_ITEM, 2 for with WITH_ITEM, 3 for JOURNAL',
  })
  saleType: ESaleType;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  baseTotal: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  subTotal: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  CGST: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  SGST: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  IGST: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  itemBaseTotal: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  itemSubTotal: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  itemCGST: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  itemSGST: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  itemIGST: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  addItemBaseTotal: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  addItemSubTotal: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  addItemCGST: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  addItemSGST: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  addItemIGST: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  gstSubTotal: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  TCS: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  TDS: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  freightDiscountTotal: number;

  @Column({ type: 'varchar', nullable: true })
  freightDiscountLedger: string;

  @Column({ type: 'varchar', nullable: true })
  freightDiscountLedgerGUID: string;

  @Column({ type: 'varchar', nullable: true })
  launchDiscountLedger: string;

  @Column({ type: 'varchar', nullable: true })
  launchDiscountLedgerGUID: string;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  launchDiscountTotal: number;

  @Column({ type: 'varchar', nullable: true })
  roundOfLedger: string;

  @Column({ type: 'varchar', nullable: true })
  roundOfLedgerGUID: string;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  roundOfAmount: number;

  @Column({ type: 'boolean', default: false })
  isRoundOfCleared: boolean;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  grandTotal: number;

  @Column({ type: 'smallint', default: 0 })
  pushInvoice: number;

  @Column({ type: 'text', nullable: true })
  narration: string;

  @Column({ type: 'text', nullable: true })
  errorMsg: string;

  @Column({ type: 'boolean', default: false })
  isTallyProcessing: boolean;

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

  @OneToMany(() => SaleDetail, saleDetail => saleDetail.sale, {
    cascade: true,
  })
  saleDetails: SaleDetail[];

  @OneToMany(() => SaleAddItemDetail, saleAddItemDetail => saleAddItemDetail.sale, { cascade: true })
  saleAddItemDetails: SaleAddItemDetail[];

  @OneToMany(() => SaleTdsDetails, saleTdsDetails => saleTdsDetails.sale, {
    cascade: true,
  })
  saleTdsDetails: SaleTdsDetails[];

  @OneToMany(() => SaleTcsDetails, saleTcsDetails => saleTcsDetails.sale, {
    cascade: true,
  })
  saleTcsDetails: SaleTcsDetails[];

  @OneToMany(() => SaleGstDetails, saleGstDetails => saleGstDetails.sale, {
    cascade: true,
  })
  saleGstDetails: SaleGstDetails[];

  @ManyToOne(() => BulkFileUpload)
  @JoinColumn({ name: 'bulkFileId' })
  bulkFileUpload: BulkFileUpload;

  @Column({ type: 'int', nullable: true })
  bulkFileId: number;
}

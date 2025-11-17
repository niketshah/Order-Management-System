import { Column, CreateDateColumn, DeleteDateColumn, Entity, Index, JoinColumn, ManyToOne, OneToMany, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Company } from './company.entity';
import { InvoiceEWayBill } from './invoiceEWayBill.entity';
import { EInvoice } from './eInvoice.entity';
import { User } from './user.entity';
import { EInvoiceModuleType, EInvoiceSource, EStatus } from '../common/utilities/db.utils';
import { Sale } from './sale.entity';
import { CommonConstants } from '../common/constants/common.constant';
import { InvoiceItemDetail } from './invoiceItemDetail.entity';
import { InvoiceAddItemDetail } from './invoiceAddItemDetail.entity';
import { State } from './state.entity';
import { InvoiceTcsDetails } from './invoiceTcsDetails.entity';
import { BulkFileUpload } from './bulkFileUpload.entity';

@Index(['companyId', 'deletedAt'])
@Entity({ name: 'invoices' })
export class Invoice {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: EStatus, default: EStatus.ACTIVE })
  status: string;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column()
  companyId: number;

  @OneToOne(() => Sale)
  @JoinColumn({ name: 'saleId' })
  sale: Sale;

  @Column({ type: 'int', nullable: true })
  saleId: number;

  @Column({ type: 'enum', enum: EInvoiceSource, default: EInvoiceSource.MANUAL })
  source: EInvoiceSource;

  @Column({ type: 'int', nullable: true })
  srNo: number;

  @Column({ type: 'varchar', nullable: true })
  voucherType: string;

  @Column({ type: 'varchar', nullable: true })
  voucherTypeGUID: string;

  @Column({ type: 'varchar', nullable: true })
  voucherNumberSerial: string;

  @Column({ type: 'date', nullable: false })
  date: string;

  @Column({ type: 'int', nullable: true })
  billNo: number;

  @Column({ type: 'varchar', nullable: true })
  invoiceNo: string;

  @Column({ type: 'varchar', nullable: true })
  companyName: string;

  @Column({ type: 'varchar', nullable: true })
  companyGstRegistration: string;

  @Column({ type: 'varchar', nullable: true })
  companyGstRegistrationGUID: string;

  @Column({ type: 'varchar', nullable: true })
  companyGSTIN: string;

  @Column({ type: 'varchar', nullable: true })
  companyContactNo: string;

  @Column({ type: 'varchar', nullable: true })
  companyEmail: string;

  @Column({ type: 'varchar', nullable: true })
  companyPAN: string;

  @ManyToOne(() => State)
  @JoinColumn({ name: 'companyStateId' })
  companyState: State;

  @Column({ type: 'int', nullable: true })
  companyStateId: number;

  @Column({ type: 'varchar', nullable: true })
  companyAdd1: string;

  @Column({ type: 'varchar', nullable: true })
  companyAdd2: string;

  @Column({ type: 'varchar', nullable: true })
  companyCity: string;

  @Column({ type: 'varchar', nullable: true })
  companyPin: string;

  @Column({ type: 'varchar', nullable: true })
  partyName: string;

  @Column({ type: 'varchar', nullable: true })
  partyGSTIN: string;

  @Column({ type: 'varchar', nullable: true })
  partyContactNo: string;

  @Column({ type: 'varchar', nullable: true })
  partyEmail: string;

  @Column({ type: 'varchar', nullable: true })
  partyPAN: string;

  @ManyToOne(() => State)
  @JoinColumn({ name: 'partyStateId' })
  partyState: State;

  @Column({ type: 'int', nullable: true })
  partyStateId: number;

  @Column({ type: 'varchar', nullable: true })
  partyAdd1: string;

  @Column({ type: 'varchar', nullable: true })
  partyAdd2: string;

  @Column({ type: 'varchar', nullable: true })
  partyCity: string;

  @Column({ type: 'varchar', nullable: true })
  partyPin: string;

  @Column({ type: 'boolean', default: true })
  isShipToEnabled: boolean;

  @Column({ type: 'boolean', default: true })
  isShipToSameAsBillTo: boolean;

  @Column({ type: 'varchar', nullable: true })
  shipToName: string;

  @Column({ type: 'varchar', nullable: true })
  shipToGSTIN: string;

  @Column({ type: 'varchar', nullable: true })
  shipToContactNo: string;

  @Column({ type: 'varchar', nullable: true })
  shipToEmail: string;

  @Column({ type: 'varchar', nullable: true })
  shipToPAN: string;

  @ManyToOne(() => State)
  @JoinColumn({ name: 'shipToStateId' })
  shipToState: State;

  @Column({ type: 'int', nullable: true })
  shipToStateId: number;

  @Column({ type: 'varchar', nullable: true })
  shipToAdd1: string;

  @Column({ type: 'varchar', nullable: true })
  shipToAdd2: string;

  @Column({ type: 'varchar', nullable: true })
  shipToCity: string;

  @Column({ type: 'varchar', nullable: true })
  shipToPin: string;

  @Column({ type: 'varchar', nullable: true })
  poNo: string;

  @Column({ type: 'date', nullable: true })
  poDate: string;

  @Column({ type: 'varchar', nullable: true })
  challanNo: string;

  @Column({ type: 'date', nullable: true })
  challanDate: string;

  @Column({ type: 'varchar', nullable: true })
  vehicleNo: string;

  @Column({ type: 'int', nullable: true })
  creditDays: number;

  @Column({ type: 'varchar', nullable: true })
  transName: string;

  @Column({ type: 'varchar', nullable: true })
  lrNo: string;

  @Column({ type: 'varchar', nullable: true })
  remarks: string;

  @Column({ type: 'text', nullable: true })
  errorMsg: string;

  @Column({
    type: 'enum',
    enum: EInvoiceModuleType,
    default: EInvoiceModuleType.WITHOUT_JOURNAL_ITEM,
    comment: '1 for WITHOUT_JOURNAL_ITEM, 2 for with WITH_ITEM',
  })
  invoiceType: EInvoiceModuleType;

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
  gstSubTotal: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  roundOfAmount: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  grandTotal: number;

  @Column({ type: 'boolean', default: false, nullable: true })
  isGenerateEWayBill: boolean;

  @Column({ type: 'varchar', nullable: true })
  supplyType: string;

  @Column({ type: 'varchar', nullable: true })
  subType: string;

  @Column({ type: 'varchar', nullable: true })
  docType: string;

  @Column({ type: 'varchar', nullable: true })
  transactionType: string;

  @Column({ type: 'varchar', nullable: true })
  dispatchFrom: string;

  @Column({ type: 'varchar', nullable: true })
  dispatchFromGUID: string;

  @Column({ type: 'varchar', nullable: true })
  dispatchFromGSTIN: string;

  @Column({ type: 'varchar', nullable: true })
  dispatchFromAdd1: string;

  @Column({ type: 'varchar', nullable: true })
  dispatchFromAdd2: string;

  @Column({ type: 'varchar', nullable: true })
  dispatchFromAdd3: string;

  @Column({ type: 'varchar', nullable: true })
  dispatchFromAdd4: string;

  @Column({ type: 'varchar', nullable: true })
  dispatchFromAdd5: string;

  @Column({ type: 'varchar', nullable: true })
  dispatchFromPin: string;

  @Column({ type: 'varchar', nullable: true })
  dispatchFromState: string;

  @Column({ type: 'varchar', nullable: true })
  transporterId: string;

  @Column({ type: 'int', nullable: true })
  distance: number;

  @Column({ type: 'varchar', nullable: true })
  mode: string;

  @Column({ type: 'varchar', nullable: true })
  vehicleType: string;

  @Column({ type: 'varchar', nullable: true })
  transDocNo: string;

  @Column({ type: 'date', nullable: true })
  transDocDate: string;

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

  @OneToMany(() => InvoiceEWayBill, invoiceEWayBill => invoiceEWayBill.invoice)
  invoiceEWayBill: InvoiceEWayBill[];

  @OneToMany(() => EInvoice, eInvoice => eInvoice.invoice)
  eInvoice: EInvoice[];

  @OneToMany(() => InvoiceItemDetail, invoiceItemDetail => invoiceItemDetail.invoice, { cascade: true })
  invoiceItemDetails: InvoiceItemDetail[];

  @OneToMany(() => InvoiceAddItemDetail, invoiceAddItemDetail => invoiceAddItemDetail.invoice, { cascade: true })
  invoiceAddItemDetails: InvoiceAddItemDetail[];

  @OneToMany(() => InvoiceTcsDetails, invoiceTcsDetails => invoiceTcsDetails.invoice, {
    cascade: true,
  })
  invoiceTcsDetails: InvoiceTcsDetails[];

  @ManyToOne(() => BulkFileUpload)
  @JoinColumn({ name: 'bulkFileId' })
  bulkFileUpload: BulkFileUpload;

  @Column({ type: 'int', nullable: true })
  bulkFileId: number;
}

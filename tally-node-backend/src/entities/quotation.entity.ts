import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn, OneToMany, Index } from 'typeorm';
import { EQuotationProcessStatus, EQuotationType, EStatus } from '../common/utilities/db.utils';
import { User } from './user.entity';
import { Company } from './company.entity';
import { CommonConstants } from '../common/constants/common.constant';
import { QuotationItemDetail } from './quotationItemDetail.entity';
import { QuotationAddItemDetail } from './quotationAddItemDetail.entity';
import { Invoice } from './invoice.entity';

@Index(['isLatest', 'companyId', 'deletedAt'])
@Entity({ name: 'quotation' })
export class Quotation {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: EStatus, default: EStatus.ACTIVE })
  status: EStatus;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int' })
  companyId: number;

  @Column({
    type: 'enum',
    enum: EQuotationProcessStatus,
    default: EQuotationProcessStatus.SAVED,
  })
  processStatus: EQuotationProcessStatus;

  @Column({ type: 'varchar', nullable: true })
  seriesName: string;

  @Column({ type: 'varchar', nullable: true })
  gstRegistration: string;

  @Column({ type: 'varchar', nullable: true })
  gstRegistrationGUID: string;

  @Column({ type: 'varchar', nullable: true })
  prefix: string;

  @Column({ type: 'varchar', nullable: true })
  suffix: string;

  @Column({ type: 'varchar', nullable: false })
  quotationNo: string;

  @Column({ type: 'int', nullable: false })
  quotationNoDigit: number;

  @Column({ type: 'date', nullable: false })
  quotationDate: string;

  @Column({ type: 'varchar', nullable: false })
  partyName: string;

  @Column({ type: 'varchar', nullable: true })
  partyGSTIN: string;

  @Column({ type: 'text', nullable: false })
  partyAddress: string;

  @Column({ type: 'varchar', length: 10, nullable: true })
  partyPhone: string;

  @Column({ type: 'varchar', nullable: true })
  partyEmail: string;

  @Column({ type: 'date', nullable: true })
  validUpto: string;

  @Column({
    type: 'int',
    default: 1,
  })
  version: number;

  @Column({ type: 'boolean', default: true })
  isLatest: boolean;

  @Column({
    type: 'enum',
    enum: EQuotationType,
    default: EQuotationType.WITHOUT_JOURNAL_ITEM,
    comment: '1 for WITHOUT_JOURNAL_ITEM, 2 for with WITH_ITEM',
  })
  quotationType: EQuotationType;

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
  roundOfAmount: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  grandTotal: number;

  @Column({ type: 'int', nullable: true })
  clonedFromQuotationId: number;

  @ManyToOne(() => Quotation)
  @JoinColumn({ name: 'clonedFromQuotationId' })
  clonedFromQuotation: Quotation;

  @ManyToOne(() => Quotation)
  @JoinColumn({ name: 'originalQuotationId' })
  originalQuotation: Quotation;

  @Column({ type: 'int', nullable: true })
  originalQuotationId: number;

  @Column({ type: 'int', nullable: true })
  invoiceId: number;

  @ManyToOne(() => Invoice)
  @JoinColumn({ name: 'invoiceId' })
  invoice: Invoice;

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

  @OneToMany(() => QuotationItemDetail, quotationItemDetail => quotationItemDetail.quotation, {
    cascade: true,
  })
  quotationItemDetails: QuotationItemDetail[];

  @OneToMany(() => QuotationAddItemDetail, quotationAddItemDetail => quotationAddItemDetail.quotation, { cascade: true })
  quotationAddItemDetails: QuotationAddItemDetail[];
}

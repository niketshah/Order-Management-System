import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, JoinColumn, ManyToOne } from 'typeorm';
import { CommonConstants } from '../common/constants/common.constant';
import { Sale } from './sale.entity';

@Entity({ name: 'sale_detail' })
export class SaleDetail {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Sale)
  @JoinColumn({ name: 'saleId' })
  sale: Sale;

  @Column({ type: 'int', nullable: false })
  saleId: number;

  @Column({ type: 'varchar', nullable: true })
  saleName: string;

  @Column({ type: 'varchar', nullable: true })
  saleLedger: string;

  @Column({ type: 'varchar', nullable: true })
  saleLedgerGUID: string;

  @Column({ type: 'varchar', nullable: true })
  stockItemLedger: string;

  @Column({ type: 'varchar', nullable: true })
  stockItemLedgerGUID: string;

  @Column({ type: 'varchar', nullable: true })
  stockItemUnit: string;

  @Column({ type: 'varchar', nullable: true })
  description: string;

  @Column({ type: 'varchar', nullable: true })
  hsnSacCode: string;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 4,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  quantity: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  rate: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  discount: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  amount: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  freightDiscount: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  launchDiscount: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  GSTRate: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  CGSTRate: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  CGSTAmount: number;

  @Column({ type: 'varchar', nullable: true })
  CGSTLedger: string;

  @Column({ type: 'varchar', nullable: true })
  CGSTLedgerGUID: string;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  SGSTRate: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  SGSTAmount: number;

  @Column({ type: 'varchar', nullable: true })
  SGSTLedger: string;

  @Column({ type: 'varchar', nullable: true })
  SGSTLedgerGUID: string;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  IGSTRate: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  IGSTAmount: number;

  @Column({ type: 'varchar', nullable: true })
  IGSTLedger: string;

  @Column({ type: 'varchar', nullable: true })
  IGSTLedgerGUID: string;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  subTotal: number;

  @Column({ type: 'boolean', default: false })
  isRcmApplicable: boolean;

  @Column({ type: 'varchar', nullable: true })
  taxabilityType: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;

  @Column({ type: 'varchar' })
  createdByIp: string;

  @Column({ type: 'varchar', nullable: true })
  updatedByIp: string;
}

import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, JoinColumn, ManyToOne } from 'typeorm';
import { CommonConstants } from '../common/constants/common.constant';
import { Sale } from './sale.entity';

@Entity({ name: 'sale_gst_detail' })
export class SaleGstDetails {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Sale)
  @JoinColumn({ name: 'saleId' })
  sale: Sale;

  @Column({ type: 'int', nullable: false })
  saleId: number;

  @Column({ type: 'varchar', nullable: true })
  CGSTLedger: string;

  @Column({ type: 'varchar', nullable: true })
  SGSTLedger: string;

  @Column({ type: 'varchar', nullable: true })
  IGSTLedger: string;

  @Column({ type: 'varchar', nullable: true })
  CGSTLedgerGUID: string;

  @Column({ type: 'varchar', nullable: true })
  SGSTLedgerGUID: string;

  @Column({ type: 'varchar', nullable: true })
  IGSTLedgerGUID: string;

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
  SGSTRate: number;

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
  CGSTAmount: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  SGSTAmount: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  IGSTAmount: number;

  @Column({
    type: 'decimal',
    precision: 16,
    scale: 2,
    default: 0,
    transformer: CommonConstants.decimalToNumberTransformer(),
  })
  subTotal: number;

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

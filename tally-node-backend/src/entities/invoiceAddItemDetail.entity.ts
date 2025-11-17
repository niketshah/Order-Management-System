import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Expense } from './expense.entity';
import { CommonConstants } from '../common/constants/common.constant';
import { Invoice } from './invoice.entity';

@Entity({ name: 'invoice_add_item_detail' })
export class InvoiceAddItemDetail {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Invoice)
  @JoinColumn({ name: 'invoiceId' })
  invoice: Invoice;

  @Column({ type: 'int', nullable: false })
  invoiceId: number;

  @Column({ type: 'boolean', default: false })
  taxableValue: boolean;

  @Column({ type: 'varchar', nullable: false })
  ledgerName: string;

  @Column({ type: 'varchar', nullable: true })
  ledgerNameGUID: string;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  amount: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  CGSTRate: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  CGSTAmount: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  SGSTRate: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  SGSTAmount: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  IGSTRate: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  IGSTAmount: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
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

import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, JoinColumn, ManyToOne } from 'typeorm';
import { CommonConstants } from '../common/constants/common.constant';
import { OrderApproval } from './orderApproval.entity';

@Entity({ name: 'order_approval_detail' })
export class OrderApprovalItemDetail {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => OrderApproval)
  @JoinColumn({ name: 'orderApprovalId' })
  orderApproval: OrderApproval;

  @Column({ type: 'int', nullable: false })
  orderApprovalId: number;

  @Column({ type: 'varchar', nullable: true })
  itemName: string;

  @Column({ type: 'int', nullable: false })
  orderStockMasterId: number;

  @Column({ type: 'varchar', nullable: true })
  stockItemUnit: string;

  @Column({ type: 'varchar', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 16, scale: 4, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  quantity: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  rate: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  discount: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  amount: number;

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

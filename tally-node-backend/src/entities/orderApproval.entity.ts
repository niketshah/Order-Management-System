import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, OneToMany, ManyToOne, JoinColumn, Index } from 'typeorm';
import { User } from './user.entity';
import { Company } from './company.entity';
import { CommonConstants } from '../common/constants/common.constant';
import { OrderApprovalItemDetail } from './orderApprovalItemDetail.entity';
import { EOrderApprovalProcessStatus } from '../common/utilities/db.utils';

@Index(['companyId', 'deletedAt'])
@Entity({ name: 'order_approval' })
export class OrderApproval {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int' })
  companyId: number;

  @Column({ type: 'varchar', nullable: true })
  partyLedger: string;

  @Column({ type: 'varchar', nullable: true })
  partyLedgerGUID: string;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  baseTotal: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  itemBaseTotal: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  roundOfAmount: number;

  @Column({ type: 'boolean', default: false })
  isRoundOfCleared: boolean;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  grandTotal: number;

  @Column({ type: 'enum', enum: EOrderApprovalProcessStatus, default: EOrderApprovalProcessStatus.PENDING })
  processStatus: EOrderApprovalProcessStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  createdByUser: User;

  @Column({ type: 'int', nullable: true })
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

  @OneToMany(() => OrderApprovalItemDetail, orderApprovalItemDetail => orderApprovalItemDetail.orderApproval, { cascade: true })
  orderApprovalItemDetails: OrderApprovalItemDetail[];
}

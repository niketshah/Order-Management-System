import { Entity, PrimaryGeneratedColumn, Column, BaseEntity, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, DeleteDateColumn } from 'typeorm';
import { User } from './user.entity';
import { UserType } from './user-type.entity';
import { Organization } from './organization.entity';
import { ERazorPayOrderStatus } from '../common/utilities/db.utils';
import { Plan } from './plan.entity';

@Entity({ name: 'razorpay_order_history' })
export class RazorPayOrderHistory extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Plan)
  @JoinColumn({ name: 'planId' })
  plan: Plan;

  @Column({ type: 'int' })
  planId: number;

  @Column({ type: 'varchar', unique: true })
  orderId: string;

  @Column({ type: 'varchar', nullable: true })
  paymentId: string;

  @Column({ type: 'varchar' })
  accoOrderId: string;

  @ManyToOne(() => Organization)
  @JoinColumn({ name: 'organizationId' })
  organization: Organization;

  @Column({ type: 'int' })
  organizationId: number;

  @Column({ type: 'enum', enum: ERazorPayOrderStatus, default: ERazorPayOrderStatus.CREATED })
  status: ERazorPayOrderStatus;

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

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  createdByUser: User;

  @Column({ type: 'int' })
  createdBy: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'updatedBy' })
  updatedByUser: User;

  @Column({ type: 'int', nullable: true })
  updatedBy: User;

  @ManyToOne(() => UserType)
  @JoinColumn({ name: 'userTypeId' })
  userTypeId: UserType;
}

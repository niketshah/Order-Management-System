import { Entity, PrimaryGeneratedColumn, Column, BaseEntity, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, DeleteDateColumn } from 'typeorm';
import { User } from './user.entity';
import { Organization } from './organization.entity';
import { Plan } from './plan.entity';
import { RazorPayOrderHistory } from './razorpayOrderHistory.entity';
//
@Entity({ name: 'organization_plan_history' })
export class OrganizationPlanHistory extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Plan)
  @JoinColumn({ name: 'planId' })
  plan: Plan;

  @Column({ type: 'int' })
  planId: number;

  @ManyToOne(() => Organization)
  @JoinColumn({ name: 'organizationId' })
  organization: Organization;

  @Column({ type: 'int' })
  organizationId: number;

  @ManyToOne(() => RazorPayOrderHistory)
  @JoinColumn({ name: 'razorPayOrderHistoryId' })
  razorPayOrderHistory: RazorPayOrderHistory;

  @Column({ type: 'int', nullable: true })
  razorPayOrderHistoryId: number;

  @Column({ type: 'date' })
  endDate: string;

  @Column({ type: 'varchar' })
  subReportPrefix: string;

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
  createdBy: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'updatedBy' })
  updatedByUser: User;

  @Column({ type: 'int', nullable: true })
  updatedBy: number;
}

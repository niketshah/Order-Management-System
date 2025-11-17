import { Entity, PrimaryGeneratedColumn, Column, BaseEntity, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, DeleteDateColumn } from 'typeorm';
import { User } from './user.entity';
import { OrganizationPlanBalance } from './organizationPlanBalance.entity';
import { Company } from './company.entity';
import { ETransactionType } from '../common/utilities/db.utils';

@Entity({ name: 'organization_credit_transaction' })
export class OrganizationCreditTransaction extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'integer' })
  creditValue: number;

  @Column({ type: 'integer' })
  closingCredit: number;

  @Column({ type: 'enum', enum: ETransactionType })
  transactionType: ETransactionType;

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

  @ManyToOne(() => OrganizationPlanBalance)
  @JoinColumn({ name: 'organizationPlanId' })
  organizationPlanBalance: OrganizationPlanBalance;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;
}

import { Entity, PrimaryGeneratedColumn, Column, BaseEntity, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, DeleteDateColumn, OneToMany } from 'typeorm';
import { User } from './user.entity';
import { EPlanType, EStatus } from '../common/utilities/db.utils';
import { UserType } from './user-type.entity';
import { PlanModule } from './planModule.entity';

@Entity({ name: 'plans' })
export class Plan extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => UserType)
  @JoinColumn({ name: 'userTypeId' })
  userType: UserType;

  @Column({ type: 'int' })
  userTypeId: number;

  @Column({ type: 'varchar' })
  name: string;

  @Column({ type: 'varchar', nullable: true })
  description: string;

  @Column({ type: 'boolean' })
  isPrivate: boolean;

  @Column({ type: 'integer' })
  noOfUser: number;

  @Column({ type: 'integer' })
  noOfCredit: number;

  @Column({ type: 'integer' })
  noOfDays: number;

  @Column({ type: 'integer' })
  noOfBusiness: number;

  @Column({ type: 'date' })
  startDate: Date;

  @Column({ type: 'date' })
  endDate: Date;

  @Column({ type: 'integer' })
  amount: number;

  @Column({ type: 'varchar', nullable: true })
  features: string;

  @Column({ type: 'integer' })
  order: number;

  @Column({ type: 'enum', enum: EStatus, default: EStatus.ACTIVE })
  status: EStatus;

  @Column({ type: 'enum', enum: EPlanType, default: EPlanType.BASE_PLAN })
  planType: EPlanType;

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

  @OneToMany(() => PlanModule, planModule => planModule.plan)
  planModules: PlanModule[];
}

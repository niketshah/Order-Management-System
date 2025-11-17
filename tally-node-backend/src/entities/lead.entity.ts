import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn, OneToMany, OneToOne } from 'typeorm';
import { UserType } from './user-type.entity';
import { LeadDetails } from './leadDetails.entity';
import { EStatus } from '../common/utilities/db.utils';
import { Organization } from './organization.entity';

@Entity({ name: 'leads' })
export class Lead {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ type: 'varchar', length: 50 })
  number: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ nullable: true })
  otp: number;

  @Column({ type: 'timestamp', nullable: true })
  otpExpiry: Date;

  @Column({ type: 'varchar', length: 255 })
  organizationName: string;

  @Column({ type: 'enum', enum: EStatus, default: EStatus.ACTIVE })
  status: EStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;

  @OneToOne(() => LeadDetails, leadDetails => leadDetails.leadId)
  leadDetails: LeadDetails;

  @ManyToOne(() => UserType)
  @JoinColumn({ name: 'userTypeId' })
  userTypeId: UserType;

  @OneToOne(() => Organization, organization => organization.lead)
  organization: Organization;

  @Column({ type: 'varchar' })
  createdByIp: string;

  @Column({ type: 'varchar', nullable: true })
  updatedByIp: string;
}

import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { Organization } from './organization.entity';
import { Lead } from './lead.entity';
import { UserType } from './user-type.entity';
import { UserRole } from './userRole.entity';
import { UserCompany } from './userCompany.entity';
import { EStatus } from '../common/utilities/db.utils';
import { LoginHistory } from './loginHistory.entity';
import { AdminRole } from './adminRoles.entity';
import { UserAssignedAgentCode } from './userAssignedAgentCode.entity';

@Entity({ name: 'users' })
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  displayName: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  number: string;

  @Column({ type: 'varchar', length: 255 })
  password: string;

  @Column({ type: 'enum', enum: EStatus, default: EStatus.ACTIVE })
  status: EStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;

  @ManyToOne(() => UserType)
  @JoinColumn({ name: 'userTypeId' })
  userTypeId: UserType;

  @ManyToOne(() => Organization)
  @JoinColumn({ name: 'organizationId' })
  organizationId: Organization;

  @ManyToOne(() => Lead)
  @JoinColumn({ name: 'leadId' })
  lead: Lead;

  @Column({ type: 'int', nullable: true })
  leadId: number;

  @Column({ type: 'boolean', default: false })
  isMigrated: boolean;

  @Column({ type: 'bigint', default: 1 })
  tokenVersion: number;

  @Column({ type: 'varchar' })
  userReportPrefix: string;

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

  @OneToMany(() => UserRole, userRole => userRole.userId)
  userRoles: UserRole[];

  @OneToMany(() => UserCompany, userCompany => userCompany.userId)
  userCompany: UserCompany[];

  @OneToMany(() => LoginHistory, loginHistory => loginHistory.createdBy)
  loginHistory: LoginHistory[];

  @ManyToOne(() => AdminRole, role => role.id)
  @JoinColumn({ name: 'adminRoleId' })
  adminRole: AdminRole;

  @Column({ type: 'int', nullable: true })
  adminRoleId: number;

  @OneToMany(() => UserAssignedAgentCode, u => u.userId)
  @JoinColumn({ name: 'userAssignedAgentCode' })
  userAssignedAgentCode: UserAssignedAgentCode[];
}

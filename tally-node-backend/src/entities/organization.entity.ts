import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, OneToMany, JoinColumn, OneToOne } from 'typeorm';
import { User } from './user.entity';
import { OrganizationPlanHistory } from './organizationPlanHistory.entity';
import { OrganizationPlanBalance } from './organizationPlanBalance.entity';
import { Lead } from './lead.entity';
import { EStatus } from '../common/utilities/db.utils';
import { LookupMasterData } from './lookupMasterData.entity';
import { Company } from './company.entity';
import { AgentCode } from './agentCode.entity';

@Entity({ name: 'organizations' })
export class Organization {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  description: string;

  @Column({ type: 'enum', enum: EStatus, default: EStatus.ACTIVE })
  status: EStatus;

  @Column({ type: 'varchar' })
  intReportPrefix: string;

  @Column({ type: 'boolean', default: false })
  isSapOrganization: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;

  @OneToOne(() => Lead)
  @JoinColumn({ name: 'leadId' })
  lead: Lead;

  @Column({ type: 'int', nullable: true })
  leadId: number;

  @OneToMany(() => User, user => user.organizationId)
  users: User[];

  @OneToMany(() => OrganizationPlanBalance, organizationPlanBalance => organizationPlanBalance.organization)
  organizationPlanBalance: OrganizationPlanBalance[];

  @OneToMany(() => OrganizationPlanHistory, organizationPlanHistory => organizationPlanHistory.organization)
  organizationPlanHistory: OrganizationPlanHistory[];

  @ManyToOne(() => LookupMasterData)
  @JoinColumn({ name: 'ocrProvider' })
  ocrProvider: LookupMasterData;

  @ManyToOne(() => LookupMasterData)
  @JoinColumn({ name: 'bankOcrProvider' })
  bankOcrProvider: LookupMasterData;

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

  @OneToMany(() => Company, company => company.organization)
  company: Company[];

  @ManyToOne(() => AgentCode)
  @JoinColumn({ name: 'agentCodeId' })
  agentCode: AgentCode;
  @Column({ type: 'int' })
  agentCodeId: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  crmLeadName: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  crmLeadEmail: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  crmLeadNumber: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  crmLink: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  gst: string;
}

import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, JoinColumn, ManyToOne } from 'typeorm';
import { User } from './user.entity';
import { EAuditType } from '../common/utilities/db.utils';

@Entity({ name: 'audit_logs' })
export class AuditLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  entityName: string;

  @Column({ type: 'enum', enum: EAuditType })
  action: EAuditType;

  @Column({ type: 'json', nullable: true })
  oldData: string;

  @Column({ type: 'json' })
  newData: string;

  @CreateDateColumn()
  createdAt: Date;

  @Column({ nullable: true })
  p_key: number;

  @Column({ nullable: true })
  companyId: number;

  @Column({ nullable: true })
  organizationId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  createdBy: User;
}

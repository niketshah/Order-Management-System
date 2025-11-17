import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Lead } from './lead.entity';
import { Industry } from './industry.entity';
import { EStatus } from '../common/utilities/db.utils';

@Entity({ name: 'lead_details' })
export class LeadDetails {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  designation: string;

  @Column({ type: 'varchar', length: 255 })
  noOfAcc: string;

  @Column({ type: 'varchar', length: 255 })
  currAccSoftware: string;

  @Column({ type: 'enum', enum: EStatus, default: EStatus.ACTIVE })
  status: EStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;

  @ManyToOne(() => Lead)
  @JoinColumn({ name: 'leadId' })
  leadId: Lead;

  @ManyToOne(() => Industry)
  @JoinColumn({ name: 'industryId' })
  industryId: Industry;

  @Column({ type: 'varchar' })
  createdByIp: string;
}

import { EReportSequencePrefixType } from '../common/utilities/db.utils';
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';

@Entity({ name: 'report_sequence_prefixes' })
export class ReportSequencePrefixes {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: EReportSequencePrefixType })
  type: EReportSequencePrefixType;

  @Column({ type: 'varchar', length: 255 })
  yearMonth: string;

  @Column({ type: 'int', default: 0 })
  monthCount: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Company } from './company.entity';
import { ESrNoSequenceType } from '../common/utilities/db.utils';

@Index(['companyId', 'type'])
@Entity({ name: 'sr_no_sequence' })
export class SrNoSequence {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', nullable: false })
  lastSrNo: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int' })
  companyId: number;

  @Column({ type: 'enum', enum: ESrNoSequenceType, nullable: false })
  type: ESrNoSequenceType;
}

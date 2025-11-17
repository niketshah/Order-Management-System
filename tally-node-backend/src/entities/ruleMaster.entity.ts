import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Company } from './company.entity';
import { EStatus } from '../common/utilities/db.utils';
import { User } from './user.entity';
import { CommonConstants } from '../common/constants/common.constant';

@Entity({ name: 'rule_master' })
export class RuleMaster {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'json', nullable: true })
  accountNumber: string[];

  @Column({ type: 'date', nullable: true })
  fromDate: string;

  @Column({ type: 'date', nullable: true })
  toDate: string;

  @Column({ type: 'varchar', length: 500 })
  description: string;

  @Column({ type: 'json', nullable: true })
  paymentMode: string[];

  @Column({ type: 'json', nullable: true })
  type: string[];

  @Column({ type: 'decimal', nullable: true, precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  fromAmount: number;

  @Column({ type: 'decimal', nullable: true, precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  toAmount: number;

  @Column({ type: 'varchar' })
  partyLedger: string;

  @Column({ type: 'varchar' })
  partyLedgerGUID: string;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'enum', enum: EStatus, default: EStatus.ACTIVE })
  status: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;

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

  @Column({ type: 'varchar' })
  createdByIp: string;

  @Column({ type: 'varchar', nullable: true })
  updatedByIp: string;
}

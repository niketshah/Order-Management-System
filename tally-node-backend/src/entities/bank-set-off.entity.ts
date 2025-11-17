import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Company } from './company.entity';
import { User } from './user.entity';
import { BankTransaction } from './bank-transaction.entity';
import { EAgainstRefModelType, EBankSetOffType } from '../common/utilities/db.utils';
import { CommonConstants } from '../common/constants/common.constant';
import { BankSplitEntry } from './bank-split-entry.entity';

@Entity({ name: 'bank_set_off' })
export class BankSetOff {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int', nullable: false })
  companyId: number;

  @ManyToOne(() => BankTransaction)
  @JoinColumn({ name: 'bankTransactionId' })
  bankTransaction: BankTransaction;

  @Column({ type: 'int', nullable: false })
  bankTransactionId: number;

  @ManyToOne(() => BankSplitEntry)
  @JoinColumn({ name: 'bankSplitEntryId' })
  bankSplitEntry: BankSplitEntry;

  @Column({ type: 'int', nullable: true })
  bankSplitEntryId: number;

  @Column({ type: 'enum', enum: EBankSetOffType })
  type: EBankSetOffType;

  @Column({ type: 'enum', enum: EAgainstRefModelType, nullable: true })
  againstRefType: EAgainstRefModelType;

  @Column({ type: 'varchar' })
  refNo: string;

  @Column({ type: 'date', nullable: true })
  date: string;

  @Column({ type: 'varchar', nullable: true })
  partyName: string;

  @Column({ type: 'decimal', nullable: true, precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  tallyAmt: number;

  @Column({ type: 'decimal', nullable: true, precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  adjustedAmt: number;

  @Column({ type: 'decimal', nullable: true, precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  actualAdjustedAmt: number;

  @Column({ type: 'boolean', default: false })
  isArchived: boolean;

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

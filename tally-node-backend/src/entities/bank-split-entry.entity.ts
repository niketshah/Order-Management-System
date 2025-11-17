import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Company } from './company.entity';
import { BankTransaction } from './bank-transaction.entity';
import { CommonConstants } from '../common/constants/common.constant';
import { User } from './user.entity';
import { BankSetOff } from './bank-set-off.entity';

@Entity({ name: 'bank_split_entry' })
export class BankSplitEntry {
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

  @Column({ type: 'varchar', nullable: false })
  partyLedger: string;

  @Column({ type: 'varchar', nullable: false })
  partyLedgerGUID: string;

  @Column({ type: 'decimal', nullable: true, precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  amount: number;

  @Column({ type: 'varchar', nullable: false })
  description: string;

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

  @OneToMany(() => BankSetOff, bankSetOff => bankSetOff.bankSplitEntry)
  bankSetOff: BankSetOff[];

  @OneToMany(() => BankSplitEntry, bankSplitEntry => bankSplitEntry.bankTransaction)
  bankSplitEntry: BankSplitEntry[];
}

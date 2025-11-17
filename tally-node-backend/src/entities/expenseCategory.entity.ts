import { EStatus } from '../common/utilities/db.utils';
import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { User } from './user.entity';
import { Company } from './company.entity';
import { ExpenseApproval } from './expenseApproval.entity';
import { ExpenseRule } from './expenseRule.entity';
import { ExpenseCategoryUser } from './expenseCategoryUser.entity';

@Entity({ name: 'expense_categories' })
export class ExpenseCategory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int' })
  companyId: number;

  @Column({ type: 'enum', enum: EStatus, default: EStatus.ACTIVE })
  status: EStatus;

  @Column({ type: 'json', nullable: true })
  parties: {
    partyGSTIN?: string;
    partyLedger?: string;
    partyLedgerGUID?: string;
  }[];

  @Column({ type: 'boolean', default: true })
  isAllUserAccess: boolean;

  @OneToMany(() => ExpenseApproval, expenseApproval => expenseApproval.category)
  expenseApprovals: ExpenseApproval[];

  @OneToMany(() => ExpenseRule, expenseRule => expenseRule.category)
  expenseRules: ExpenseRule[];

  @OneToMany(() => ExpenseCategoryUser, expenseRule => expenseRule.category, { cascade: true })
  expenseCategoryUsers: ExpenseCategoryUser[];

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

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}

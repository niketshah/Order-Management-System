import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Company } from './company.entity';
import { User } from './user.entity';
import { ExpenseRule } from './expenseRule.entity';

@Entity({ name: 'expense_rule_approvers' })
export class ExpenseRuleApprover {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int' })
  companyId: number;

  @ManyToOne(() => ExpenseRule)
  @JoinColumn({ name: 'expenseRuleId' })
  expenseRule: ExpenseRule;

  @Column({ type: 'int' })
  expenseRuleId: number;

  @Column({ type: 'int' })
  sequenceNo: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'approverId' })
  approver: User;

  @Column({ type: 'int' })
  approverId: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;
}

import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { ExpenseApproval } from './expenseApproval.entity';
import { ExpenseRuleApprover } from './expenseRuleApprover.entity';
import { User } from './user.entity';
import { EExpenseApprovalStatus } from '../common/utilities/db.utils';

@Entity({ name: 'expense_approval_status' })
export class ExpenseApprovalStatus {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => ExpenseApproval)
  @JoinColumn({ name: 'expenseApprovalId' })
  expenseApproval: ExpenseApproval;

  @Column({ type: 'int' })
  expenseApprovalId: number;

  @ManyToOne(() => ExpenseRuleApprover)
  @JoinColumn({ name: 'expenseRuleApproverId' })
  ruleApprover: ExpenseRuleApprover;

  @Column({ type: 'int' })
  expenseRuleApproverId: number;

  @Column({ type: 'enum', enum: EExpenseApprovalStatus, default: EExpenseApprovalStatus.PENDING })
  status: EExpenseApprovalStatus;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'actionBy' })
  actionByUser: User;

  @Column({ type: 'int', nullable: true })
  actionBy: number;

  @Column({ type: 'varchar', nullable: true })
  remarks: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

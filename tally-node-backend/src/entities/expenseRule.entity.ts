import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Company } from './company.entity';
import { User } from './user.entity';
import { CommonConstants } from '../common/constants/common.constant';
import { ExpenseCategory } from './expenseCategory.entity';
import { ExpenseRuleApprover } from './expenseRuleApprover.entity';

@Entity({ name: 'expense_rules' })
export class ExpenseRule {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int' })
  companyId: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, nullable: false, transformer: CommonConstants.decimalToNumberTransformer() })
  fromAmount: number;

  @Column({ type: 'decimal', precision: 16, scale: 2, nullable: false, transformer: CommonConstants.decimalToNumberTransformer() })
  toAmount: number;

  @ManyToOne(() => ExpenseCategory)
  @JoinColumn({ name: 'categoryId' })
  category: ExpenseCategory;

  @Column({ type: 'int' })
  categoryId: number;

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

  @OneToMany(() => ExpenseRuleApprover, approver => approver.expenseRule)
  approvers: ExpenseRuleApprover[];
}

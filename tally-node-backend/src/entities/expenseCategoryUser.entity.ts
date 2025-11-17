import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './user.entity';
import { ExpenseCategory } from './expenseCategory.entity';

@Entity({ name: 'expense_category_users' })
export class ExpenseCategoryUser {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => ExpenseCategory)
  @JoinColumn({ name: 'categoryId' })
  category: ExpenseCategory;

  @Column({ type: 'int' })
  categoryId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'int' })
  userId: number;
}

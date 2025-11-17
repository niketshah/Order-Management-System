import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Expense } from './expense.entity';
import { User } from './user.entity';
import { Sale } from './sale.entity';
import { BankTransaction } from './bank-transaction.entity';
import { Invoice } from './invoice.entity';
import { Quotation } from './quotation.entity';
import { ExpenseApproval } from './expenseApproval.entity';

@Entity({ name: 'comment_master' })
export class CommentMaster {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text' })
  comment: string;

  @ManyToOne(() => Expense)
  @JoinColumn({ name: 'expenseId' })
  expense: Expense;

  @Column({ type: 'int', nullable: true })
  expenseId: Expense;

  @ManyToOne(() => Sale)
  @JoinColumn({ name: 'saleId' })
  sale: Sale;

  @Column({ type: 'int', nullable: true })
  saleId: Sale;

  @ManyToOne(() => BankTransaction)
  @JoinColumn({ name: 'bankTransactionId' })
  bankTransaction: BankTransaction;

  @Column({ type: 'int', nullable: true })
  bankTransactionId: BankTransaction;

  @ManyToOne(() => Invoice)
  @JoinColumn({ name: 'invoiceId' })
  invoice: Invoice;

  @Column({ type: 'int', nullable: true })
  invoiceId: number;

  @ManyToOne(() => Quotation)
  @JoinColumn({ name: 'originalQuotationId' })
  originalQuotation: Quotation;

  @Column({ type: 'int', nullable: true })
  originalQuotationId: number;

  @ManyToOne(() => ExpenseApproval)
  @JoinColumn({ name: 'expenseApprovalId' })
  expenseApproval: ExpenseApproval;

  @Column({ type: 'int', nullable: true })
  expenseApprovalId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  createdBy: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'updatedBy' })
  updatedBy: User;

  @Column({ type: 'varchar' })
  createdByIp: string;

  @Column({ type: 'varchar' })
  updatedByIp: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

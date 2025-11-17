import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Company } from './company.entity';
import { User } from './user.entity';
import { Invoice } from './invoice.entity';

@Entity({ name: 'invoice_ewaybill' })
export class InvoiceEWayBill {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar' })
  ewayBillNo: string;

  @Column({ type: 'datetime' })
  ewayBillDate: Date;

  @Column({ type: 'datetime' })
  validUpto: Date;

  @Column({ type: 'boolean', default: false })
  isCanceled: boolean;

  @Column({ type: 'json', nullable: true })
  eWayReqData: string;

  @Column({ type: 'json', nullable: true })
  eWayResData: string;

  @Column({ type: 'boolean', default: false })
  isCreatedFromEInvoice: boolean;

  @Column({ type: 'datetime', nullable: true })
  cancelDate: Date;

  @ManyToOne(() => Invoice)
  @JoinColumn({ name: 'invoiceId' })
  invoice: Invoice;

  @Column({ type: 'int' })
  invoiceId: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int' })
  companyId: number;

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

  @Column({ type: 'varchar', nullable: true })
  createdByIp: string;

  @Column({ type: 'varchar', nullable: true })
  updatedByIp: string;
}

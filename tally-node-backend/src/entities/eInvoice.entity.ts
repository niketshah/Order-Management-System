import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Invoice } from './invoice.entity';
import { User } from './user.entity';
import { Company } from './company.entity';

@Entity({ name: 'e_invoice' })
export class EInvoice {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar' })
  ackNo: string;

  @Column({ type: 'datetime' })
  ackDate: Date;

  @Column({ type: 'varchar' })
  irn: string;

  @Column({ type: 'text' })
  signedInvoice: string;

  @Column({ type: 'text' })
  signedQRCode: string;

  @Column({ type: 'varchar' })
  status: string;

  @Column({ type: 'boolean', default: false })
  isCanceled: boolean;

  @Column({ type: 'json' })
  data: string;

  @Column({ type: 'json' })
  eInvoiceReqData: string;

  @Column({ type: 'json' })
  eInvoiceResData: string;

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
  createdBy: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'updatedBy' })
  updatedBy: User;

  @Column({ type: 'varchar', nullable: true })
  createdByIp: string;

  @Column({ type: 'varchar', nullable: true })
  updatedByIp: string;
}

import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Company } from './company.entity';

@Entity({ name: 'invoice_bill_no_sequence' })
export class InvoiceBillNoSequence {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', nullable: false })
  voucherTypeGUID: string;

  @Column({ type: 'varchar', nullable: false })
  voucherNumberSerial: string;

  @Column({ type: 'int' })
  lastBillNo: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int', nullable: false })
  companyId: number;
}

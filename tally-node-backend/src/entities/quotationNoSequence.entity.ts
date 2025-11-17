import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Company } from './company.entity';

@Entity({ name: 'quotation_no_sequence' })
export class QuotationNoSequence {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  lastQuotationNo: number;

  @Column({ type: 'varchar', nullable: true })
  seriesName: string;

  @Column({ type: 'varchar', nullable: true })
  subSeriesName: string;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int', nullable: false })
  companyId: number;
}

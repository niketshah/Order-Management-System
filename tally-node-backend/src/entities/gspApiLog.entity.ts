import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Company } from './company.entity';
import { Invoice } from './invoice.entity';
import { User } from './user.entity';
import { gspApiLogType } from './../common/utilities/db.utils';

@Entity({ name: 'gsp_api_log' })
export class GspApiLog {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'json', nullable: true })
  response: string;

  @Column({ type: 'json', nullable: true })
  error: string;

  @Column({ type: 'varchar', nullable: true })
  url: string;

  @Column({ type: 'enum', enum: gspApiLogType })
  type: gspApiLogType;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int' })
  companyId: number;

  @ManyToOne(() => Invoice)
  @JoinColumn({ name: 'invoiceId' })
  invoice: Invoice;

  @Column({ type: 'int' })
  invoiceMasterDetailId: number;

  @CreateDateColumn()
  createdAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'int' })
  userId: number;
}

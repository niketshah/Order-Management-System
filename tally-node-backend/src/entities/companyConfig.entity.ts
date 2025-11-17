import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Company } from './company.entity';
import { User } from './user.entity';

@Entity({ name: 'company_config' })
export class CompanyConfig {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int', nullable: false })
  companyId: number;

  @Column({ type: 'text', nullable: true })
  eInvoiceFileFormat: string;

  @Column({ type: 'boolean', default: false })
  letterHead: boolean;

  @Column({ type: 'text', nullable: true })
  acHolderName: string;

  @Column({ type: 'text', nullable: true })
  bankName: string;

  @Column({ type: 'text', nullable: true })
  accountNo: string;

  @Column({ type: 'text', nullable: true })
  branchName: string;

  @Column({ type: 'text', nullable: true })
  branchIfsc: string;

  @Column({ type: 'text', nullable: true })
  signFormat: string;

  @Column({ type: 'text', nullable: true })
  setOffType: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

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
}

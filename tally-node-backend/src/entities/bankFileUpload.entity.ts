import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn, OneToMany, OneToOne } from 'typeorm';
import { User } from './user.entity';
import { Company } from './company.entity';
import { EBankFileType, EUploadBankFile } from '../common/utilities/db.utils';
import { Bank } from './bank.entity';
import { BankTransaction } from './bank-transaction.entity';
import { AccomationOcrJob } from './accomationOcrJob.entity';

@Entity({ name: 'bank_file_uploads' })
export class BankFileUpload {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'date' })
  fromDate: string;

  @Column({ type: 'date' })
  toDate: string;

  @Column({ type: 'varchar' })
  fileName: string;

  @Column({ type: 'varchar' })
  originalFileName: string;

  @Column({ type: 'enum', enum: EBankFileType })
  fileType: EBankFileType;

  @Column({ type: 'enum', enum: EUploadBankFile, default: EUploadBankFile.IN_PROGRESS })
  uploadStatus: string;

  @Column({ type: 'integer', default: 0 })
  isProcess: number;

  @Column({ type: 'integer', default: 0 })
  lamdaProcess: number;

  @Column({ type: 'text', nullable: true })
  errorMsg: string;

  @OneToMany(() => BankTransaction, transaction => transaction.bankFile)
  transactions: BankFileUpload[];

  @OneToOne(() => AccomationOcrJob, accomationOcrJob => accomationOcrJob.bankFileUpload)
  accomationOcrJob: AccomationOcrJob;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;

  @ManyToOne(() => Bank)
  @JoinColumn({ name: 'bankId' })
  bank: Bank;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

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
}

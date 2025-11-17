import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, Index } from 'typeorm';
import { User } from './user.entity';
import { Company } from './company.entity';
import { BankSetOff } from './bank-set-off.entity';
import { BankSplitEntry } from './bank-split-entry.entity';
import { BankFileUpload } from './bankFileUpload.entity';
import { EBankFileStatus } from '../common/utilities/db.utils';
import { CommonConstants } from '../common/constants/common.constant';
import { LookupMasterDataConstant } from '../common/constants/lookup-master-data.constant';

@Index(['companyId', 'bankFileId', 'processStatus', 'deletedAt'])
@Index(['indexKey'])
@Entity({ name: 'bank_transactions' })
export class BankTransaction {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', nullable: true })
  srNo: number;

  @Column({ type: 'date', nullable: true })
  date: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  description: string;

  @Column({ type: 'varchar', nullable: false, default: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.PAYMENT_MODE.ONLINE })
  paymentMode: string;

  @Column({ type: 'varchar', nullable: true })
  chequeNumber: string;

  @Column({ type: 'varchar', nullable: true })
  type: string;

  @Column({ type: 'varchar', nullable: true })
  actualType: string;

  @Column({ type: 'decimal', nullable: false, precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  amount: number;

  @Column({ type: 'varchar', nullable: true })
  partyLedger: string;

  @Column({ type: 'varchar', nullable: true })
  partyLedgerGUID: string;

  @Column({ type: 'varchar', nullable: true })
  gstRegistration: string;

  @Column({ type: 'varchar', nullable: true })
  companyGstRegistrationType: string;

  @Column({ type: 'varchar', nullable: true })
  gstRegistrationGUID: string;

  @Column({ type: 'varchar', nullable: true })
  gstRegistrationNumber: string;

  @Column({ type: 'varchar', nullable: true })
  gstRegistrationState: string;

  @Column({ type: 'varchar', nullable: true })
  voucherType: string;

  @Column({ type: 'varchar', nullable: true })
  voucherTypeGUID: string;

  @Column({ type: 'varchar', nullable: true })
  voucherSeries: string;

  @Column({ type: 'varchar', nullable: true })
  costCenter: string;

  @Column({ type: 'varchar', nullable: true })
  costCenterGUID: string;

  @Column({ type: 'smallint', default: 0 })
  pushInvoice: number;

  @Column({
    type: 'enum',
    enum: EBankFileStatus,
    default: EBankFileStatus.PROCESSING,
  })
  processStatus: EBankFileStatus;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int' })
  companyId: number;

  @ManyToOne(() => BankFileUpload)
  @JoinColumn({ name: 'bankFileId' })
  bankFile: BankFileUpload;

  @Column({ type: 'int' })
  bankFileId: number;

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

  @Column({ type: 'varchar' })
  createdByIp: string;

  @Column({ type: 'varchar', nullable: true })
  updatedByIp: string;

  @Column({ type: 'varchar' })
  errorMsg: string;

  @Column({ type: 'boolean', default: false })
  isTallyProcessing: boolean;

  @Column({ type: 'boolean', default: false })
  isDuplicate: boolean;

  @Column({ type: 'varchar', length: 500, nullable: true })
  indexKey: string;

  @OneToMany(() => BankSetOff, bankSetOff => bankSetOff.bankTransaction)
  bankSetOff: BankSetOff[];

  @OneToMany(() => BankSplitEntry, bankSplitEntry => bankSplitEntry.bankTransaction)
  bankSplitEntry: BankSplitEntry[];
}

import { Column, CreateDateColumn, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Company } from './company.entity';
import { CommonConstants } from '../common/constants/common.constant';
import { EItemGSTMapType } from '../common/utilities/db.utils';

@Entity({ name: 'expense_item_ledger_mapping' })
export class ExpenseItemLedgerMapping {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int' })
  companyId: number;

  @Column({ type: 'varchar', length: 500, nullable: false })
  itemName: string;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  gstRate: number;

  @Column({ type: 'enum', enum: EItemGSTMapType, default: EItemGSTMapType.I_GST })
  gstType: EItemGSTMapType;

  @Column({ type: 'varchar', nullable: true })
  ledger: string;

  @Column({ type: 'varchar', nullable: true })
  ledgerGUID: string;

  @Column({ type: 'varchar', nullable: true })
  stockItemLedger: string;

  @Column({ type: 'varchar', nullable: true })
  stockItemLedgerGUID: string;

  @Column({ type: 'varchar', nullable: true })
  stockItemUnit: string;

  @Column({ type: 'boolean', default: false })
  isItcInEligible: boolean;

  @Column({ type: 'boolean', default: false })
  isRcmApplicable: boolean;

  @Column({ type: 'varchar', nullable: true })
  taxabilityType: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;

  @Column({ type: 'varchar' })
  createdByIp: string;

  @Column({ type: 'varchar', nullable: true })
  updatedByIp: string;
}

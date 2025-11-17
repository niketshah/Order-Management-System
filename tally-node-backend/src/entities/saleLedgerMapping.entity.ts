import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Company } from './company.entity';
import { ESaleType } from '../common/utilities/db.utils';

@Entity({ name: 'sale_ledger_mapping' })
export class SaleLedgerMapping {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int' })
  companyId: number;

  @Column({ type: 'varchar' })
  partyName: string;

  @Column({ type: 'varchar', nullable: true })
  partyNameStrip: string;

  @Column({ type: 'varchar', nullable: true })
  partyMailingAddress: string;

  @Column({ type: 'varchar', nullable: true })
  partyAddressLine1: string;

  @Column({ type: 'varchar', nullable: true })
  partyAddressLine2: string;

  @Column({ type: 'varchar', nullable: true })
  partyAddressLine3: string;

  @Column({ type: 'varchar', nullable: true })
  partyAddressLine4: string;

  @Column({ type: 'varchar', nullable: true })
  partyAddressLine5: string;

  @Column({ type: 'varchar', nullable: true })
  state: string;

  @Column({ type: 'varchar', nullable: true })
  partyPinCode: string;

  @Column({ type: 'varchar', nullable: true })
  partyCountry: string;

  @Column({ type: 'varchar', nullable: true })
  partyGstRegistrationType: string;

  @Column({ type: 'varchar', nullable: true })
  companyGstRegistrationType: string;

  @Column({ type: 'varchar', nullable: true })
  partyGSTIN: string;

  @Column({ type: 'varchar', nullable: true })
  partyGSTINFromOCR: string;

  @Column({ type: 'varchar', nullable: true })
  partyLedger: string;

  @Column({ type: 'varchar', nullable: true })
  partyLedgerGUID: string;

  @Column({ type: 'varchar', nullable: true })
  saleLedger: string;

  @Column({ type: 'varchar', nullable: true })
  saleLedgerGUID: string;

  @Column({ type: 'varchar', nullable: true })
  costCenter: string;

  @Column({ type: 'varchar', nullable: true })
  costCenterGUID: string;

  @Column({ type: 'varchar', nullable: true })
  gstRegistration: string;

  @Column({ type: 'varchar', nullable: true })
  gstRegistrationNumber: string;

  @Column({ type: 'varchar', nullable: true })
  gstRegistrationPOS: string;

  @Column({ type: 'varchar', nullable: true })
  gstRegistrationState: string;

  @Column({ type: 'varchar', nullable: true })
  gstRegistrationGUID: string;

  @Column({ type: 'varchar', nullable: true })
  voucherNumberSerial: string;

  @Column({ type: 'varchar', nullable: true })
  voucherType: string;

  @Column({ type: 'varchar', nullable: true })
  voucherTypeGUID: string;

  @Column({ type: 'varchar', nullable: true })
  roundOfLedger: string;

  @Column({ type: 'varchar', nullable: true })
  roundOfLedgerGUID: string;

  @Column({
    type: 'enum',
    enum: ESaleType,
    default: ESaleType.WITHOUT_ITEM,
    comment: '1 for WITHOUT_ITEM, 2 for with WITH_ITEM, 3 for JOURNAL',
  })
  saleType: ESaleType;

  @Column({ type: 'json', nullable: true })
  tdsLedgers: { ledger: string; ledgerGUID: string; rate: number }[];

  @Column({ type: 'json', nullable: true })
  tcsLedgers: { ledger: string; ledgerGUID: string; rate: number }[];

  @Column({ type: 'json', nullable: true })
  gstLedgers: {
    CGSTLedger: string;
    SGSTLedger: string;
    IGSTLedger: string;
    CGSTLedgerGUID: string;
    SGSTLedgerGUID: string;
    IGSTLedgerGUID: string;
    CGSTRate: number;
    SGSTRate: number;
    IGSTRate: number;
  }[];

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

import { Column, Entity, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Company } from './company.entity';
import { User } from './user.entity';
import { CommonConstants } from '../common/constants/common.constant';
import { ELedgerGroupType } from '../common/utilities/db.utils';

@Entity({ name: 'ledger_master' })
export class LedgerMaster {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', nullable: false })
  ledgerName: string;

  @Column({ type: 'enum', enum: ELedgerGroupType, nullable: true })
  ledgerGroupType: ELedgerGroupType;

  @Column({ type: 'varchar', nullable: false })
  groupName: string;

  @Column({ type: 'varchar', nullable: false })
  topLevelReservedGroup: string;

  @Column({ type: 'varchar', nullable: true })
  gstIn: string;

  @Column({ type: 'boolean', default: true })
  maintainBalance: string;

  @Column({ type: 'int', nullable: true })
  creditPeriod: number;

  @Column({ type: 'boolean', nullable: true })
  checkForCreditDays: boolean;

  @Column({ type: 'int', nullable: true })
  creditLimit: number;

  @Column({ type: 'varchar', nullable: true })
  mailingName: string;

  @Column({ type: 'varchar', nullable: true })
  mailingAddress1: string;

  @Column({ type: 'varchar', nullable: true })
  mailingAddress2: string;

  @Column({ type: 'varchar', nullable: true })
  mailingAddress3: string;

  @Column({ type: 'varchar', nullable: true })
  mailingAddress4: string;

  @Column({ type: 'varchar', nullable: true })
  mailingAddress5: string;

  @Column({ type: 'varchar', nullable: true })
  country: string;

  @Column({ type: 'varchar', nullable: true })
  state: string;

  @Column({ type: 'varchar', nullable: true })
  pinCode: string;

  @Column({ type: 'varchar', nullable: true })
  pan: string;

  @Column({ type: 'varchar', nullable: true })
  gstRegistrationType: string;

  @Column({ type: 'varchar', nullable: true })
  otherTerritory: boolean;

  @Column({ type: 'varchar', nullable: true })
  placeOfSupply: string;

  @Column({ type: 'varchar', nullable: true })
  includeInAssessableValue: string;

  @Column({ type: 'varchar', nullable: true })
  appropriateTo: string;

  @Column({ type: 'varchar', nullable: true })
  methodOfCalculation: string;

  @Column({ type: 'varchar', nullable: true })
  gstApplicable: string;

  @Column({ type: 'varchar', nullable: true })
  hsnSacSource: string;

  @Column({ type: 'varchar', nullable: true })
  hsnClassification: string;

  @Column({ type: 'varchar', nullable: true })
  hsnSac: string;

  @Column({ type: 'varchar', nullable: true })
  hsnDescription: string;

  @Column({ type: 'varchar', nullable: true })
  gstSource: string;

  @Column({ type: 'varchar', nullable: true })
  taxabilityType: string;

  @Column({ type: 'varchar', nullable: true })
  gstClassification: string;

  @Column({ type: 'decimal', precision: 16, scale: 2, nullable: true, transformer: CommonConstants.decimalToNumberTransformer() })
  gstRate: number;

  @Column({ type: 'boolean', default: false })
  rcmApplicable: boolean;

  @Column({ type: 'boolean', default: false })
  itcIneligible: boolean;

  @Column({ type: 'varchar', nullable: true })
  typeOfSupply: string;

  @Column({ type: 'varchar', nullable: false })
  tempGuid: string;

  @Column({ type: 'varchar', nullable: true })
  newGuid: string;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'varchar', nullable: false })
  companyId: number;

  @Column({ type: 'boolean', default: false })
  isSync: boolean;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  createdByUser: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'updatedBy' })
  updatedByUser: User;

  @Column({ type: 'int', nullable: true })
  updatedBy: number;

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

  @Column({ type: 'int' })
  createdBy: number;
}

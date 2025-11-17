import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { ESapMasterDataType } from '../common/utilities/db.utils';
import { User } from './user.entity';
import { Company } from './company.entity';

@Entity({ name: 'sap_master_data' })
export class SapMasterData {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int' })
  companyId: number;

  @Column({ type: 'enum', enum: ESapMasterDataType, nullable: false })
  type: ESapMasterDataType;

  @Column({ type: 'varchar', nullable: false })
  branchName: string;

  @Column({ type: 'varchar', nullable: true })
  invoicePrefix: string;

  @Column({ type: 'varchar', nullable: true })
  gstRegistration: string;

  @Column({ type: 'varchar', nullable: true })
  gstRegistrationGUID: string;

  @Column({ type: 'varchar', nullable: true })
  saleVoucherType: string;

  @Column({ type: 'varchar', nullable: true })
  saleVoucherTypeGUID: string;

  @Column({ type: 'varchar', nullable: true })
  internalSaleLedger: string;

  @Column({ type: 'varchar', nullable: true })
  internalSaleLedgerGUID: string;

  @Column({ type: 'varchar', nullable: true })
  externalSaleLedger: string;

  @Column({ type: 'varchar', nullable: true })
  externalSaleLedgerGUID: string;

  @Column({ type: 'varchar', nullable: true })
  CGSTLedger: string;

  @Column({ type: 'varchar', nullable: true })
  CGSTLedgerGUID: string;

  @Column({ type: 'varchar', nullable: true })
  SGSTLedger: string;

  @Column({ type: 'varchar', nullable: true })
  SGSTLedgerGUID: string;

  @Column({ type: 'varchar', nullable: true })
  IGSTLedger: string;

  @Column({ type: 'varchar', nullable: true })
  IGSTLedgerGUID: string;

  @Column({ type: 'varchar', nullable: true })
  godown: string;

  @Column({ type: 'varchar', nullable: true })
  godownGUID: string;

  @Column({ type: 'varchar', nullable: true })
  freightDiscountLedger: string;

  @Column({ type: 'varchar', nullable: true })
  freightDiscountLedgerGUID: string;

  @Column({ type: 'varchar', nullable: true })
  launchDiscountLedger: string;

  @Column({ type: 'varchar', nullable: true })
  launchDiscountLedgerGUID: string;

  @Column({ type: 'varchar', nullable: true })
  roundOfLedger: string;

  @Column({ type: 'varchar', nullable: true })
  roundOfLedgerGUID: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;

  @Column({ type: 'varchar', nullable: false })
  createdByIp: string;

  @Column({ type: 'varchar', nullable: true })
  updatedByIp: string;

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
}

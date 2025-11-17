import { Column, Entity, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Company } from './company.entity';
import { User } from './user.entity';
import { CommonConstants } from '../common/constants/common.constant';

@Entity({ name: 'stock_master' })
export class StockMaster {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', nullable: false })
  stockName: string;

  @Column({ type: 'varchar', nullable: true })
  stockGroup: string;

  @Column({ type: 'varchar', nullable: true })
  unit: string;

  @Column({ type: 'varchar', nullable: true })
  gstApplicable: string;

  @Column({ type: 'varchar', nullable: true })
  hsnSource: string;

  @Column({ type: 'varchar', nullable: true })
  hsnClassification: string;

  @Column({ type: 'varchar', nullable: true })
  hsnCode: string;

  @Column({ type: 'varchar', nullable: true })
  gstSource: string;

  @Column({ type: 'varchar', nullable: true })
  gstClassification: string;

  @Column({ type: 'varchar', nullable: true })
  taxabilityType: string;

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  gstRate: number;

  @Column({ type: 'boolean', default: false })
  rcmApplicable: boolean;

  @Column({ type: 'boolean', default: false })
  itcIneligible: boolean;

  @Column({ type: 'varchar', nullable: true })
  typeOfSupply: string;

  @Column({ type: 'varchar', nullable: false, unique: true })
  tempGuid: string;

  @Column({ type: 'varchar', nullable: true })
  newGuid: string;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int' })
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

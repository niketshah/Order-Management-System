import { Column, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { ECompanyGstLedgerMappingModuleType } from '../common/utilities/db.utils';
import { CommonConstants } from '../common/constants/common.constant';
import { Company } from './company.entity';

@Index(['companyId', 'moduleType'])
@Entity({ name: 'company_gst_ledger_mapping' })
export class CompanyGstLedgerMapping {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int', nullable: false })
  companyId: number;

  @Column({ type: 'enum', enum: ECompanyGstLedgerMappingModuleType, nullable: false })
  moduleType: ECompanyGstLedgerMappingModuleType;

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

  @Column({ type: 'decimal', precision: 16, scale: 2, default: 0, transformer: CommonConstants.decimalToNumberTransformer() })
  gstRate: number;
}

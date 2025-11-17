import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Company } from './company.entity';
import { ECompanyLedgerMappingModuleType } from './../common/utilities/db.utils';

@Entity({ name: 'company_ledger_mapping' })
export class CompanyLedgerMapping {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int', nullable: false })
  companyId: number;

  @Column({ type: 'varchar', nullable: true })
  roundOfLedger: string;

  @Column({ type: 'varchar', nullable: true })
  roundOfLedgerGUID: string;

  @Column({ type: 'enum', enum: ECompanyLedgerMappingModuleType, nullable: false })
  moduleType: ECompanyLedgerMappingModuleType;
}

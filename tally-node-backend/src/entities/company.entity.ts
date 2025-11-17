import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, OneToMany, OneToOne } from 'typeorm';
import { City } from './city.entity';
import { Industry } from './industry.entity';
import { User } from './user.entity';
import { UserCompany } from './userCompany.entity';
import { Organization } from './organization.entity';
import { Files } from './file.entity';
import { EStatus } from '../common/utilities/db.utils';
import { TallyCompany } from './tallyMappingCompany.entity';
import { CompanyApiKey } from './company-api-key.entity';

@Entity({ name: 'companies' })
export class Company {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 50, unique: false, nullable: true })
  gstNumber: string;

  @Column({ type: 'enum', enum: EStatus, default: EStatus.ACTIVE })
  status: EStatus;

  @Column({ type: 'varchar', length: 50, nullable: true })
  panNumber: string;

  @Column({ type: 'varchar', length: 255 })
  businessName: string;

  @Column({ type: 'varchar', length: 255 })
  address: string;

  @Column({ type: 'varchar', length: 255 })
  locality: string;

  @Column({ nullable: true })
  creditsAvailable: number;

  @ManyToOne(() => Industry)
  @JoinColumn({ name: 'industryId' })
  industryId: Industry;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  userId: User;

  @ManyToOne(() => Organization)
  @JoinColumn({ name: 'organizationId' })
  organization: Organization;

  @ManyToOne(() => City)
  @JoinColumn({ name: 'cityId' })
  cityId: City;

  @OneToOne(() => Files)
  @JoinColumn({ name: 'companyLogoId' })
  companyLogo: Files;

  @Column({ type: 'int', nullable: true })
  companyLogoId: number;

  @Column({ type: 'boolean', default: false })
  isShowPinArea: boolean;

  @Column({ type: 'boolean', nullable: false, default: false })
  expenseExcelMode: boolean;

  @Column({ type: 'boolean', nullable: false, default: false })
  salesExcelMode: boolean;

  @Column({ type: 'boolean', nullable: false, default: false })
  invoiceExcelMode: boolean;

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

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;

  @Column({ type: 'varchar', nullable: true })
  createdByIp: string;

  @Column({ type: 'varchar', nullable: true })
  updatedByIp: string;

  @OneToMany(() => UserCompany, userCompany => userCompany.companyId)
  userCompany: UserCompany[];

  @OneToOne(() => TallyCompany, tallyCompany => tallyCompany.company)
  tallyCompany: TallyCompany;

  @OneToOne(() => CompanyApiKey, companyApiKey => companyApiKey.company)
  companyApiKey: CompanyApiKey;

  @Column({ type: 'varchar', nullable: true })
  companyReportPrefix: string;
}

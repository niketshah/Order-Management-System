import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, JoinColumn, ManyToOne, OneToOne, UpdateDateColumn } from 'typeorm';

import { Company } from './company.entity';
import { User } from './user.entity';

@Entity({ name: 'tally_mapping' })
export class TallyCompany {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 100 })
  tallyGuid: string;

  @Column({ type: 'varchar', length: 255 })
  tallyCompanyName: string;

  @Column({ type: 'date' })
  activeDate: Date;

  @Column({ type: 'date', nullable: true })
  deActiveDate: Date;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ type: 'int' })
  companyId: number;

  @Column({ type: 'varchar' })
  createdByIp: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  createdBy: User;
}

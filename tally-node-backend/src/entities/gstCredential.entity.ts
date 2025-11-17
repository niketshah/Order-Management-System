import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, OneToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { Company } from './company.entity';
import { User } from './user.entity';

@Entity({ name: 'gst_credential' })
export class GstCredential {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToOne(() => Company)
  @JoinColumn({ name: 'companyId' })
  company: Company;

  @Column({ unique: true })
  companyId: number;

  @Column({ type: 'varchar', length: 255 })
  eWayUserName: string;

  @Column({ type: 'varchar', length: 255 })
  eWayPassword: string;

  @Column({ type: 'varchar', length: 255 })
  eWayAppId: string;

  @Column({ type: 'varchar', length: 255 })
  eWayAppIdSecret: string;

  @Column({ type: 'varchar', length: 255 })
  eInvUserName: string;

  @Column({ type: 'varchar', length: 255 })
  eInvPassword: string;

  @Column({ type: 'varchar', length: 255 })
  eInvAppId: string;

  @Column({ type: 'varchar', length: 255 })
  eInvAppIdSecret: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  createdByUser: number;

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

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}

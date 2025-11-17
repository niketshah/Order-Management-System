import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn } from 'typeorm';

@Entity({ name: 'lookup_master_data' })
export class LookupMasterData {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  displayOrder: number;

  @Column({ type: 'varchar' })
  displayName: string;

  @Column({ type: 'varchar' })
  displayValue: string;

  @Column({ type: 'varchar' })
  actualValue: string;

  @Column({ type: 'varchar' })
  type: string;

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
}

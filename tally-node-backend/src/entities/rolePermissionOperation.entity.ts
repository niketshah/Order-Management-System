import { Entity, PrimaryGeneratedColumn, Column, BaseEntity, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, DeleteDateColumn } from 'typeorm';
import { User } from './user.entity';
import { RolePermission } from './rolePermission.entity';
import { Operation } from './operation.entity';
import { EStatus } from '../common/utilities/db.utils';

@Entity({ name: 'role_permissions_operations' })
export class RolePermissionOperation extends BaseEntity {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: EStatus, default: EStatus.ACTIVE })
  status: EStatus;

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

  @ManyToOne(() => RolePermission)
  @JoinColumn({ name: 'rolePermissionId' })
  rolePermissionId: RolePermission;

  @ManyToOne(() => Operation)
  @JoinColumn({ name: 'operationId' })
  operation: Operation;

  @Column({ type: 'int' })
  operationId: number;
}

import { Entity, PrimaryGeneratedColumn, Column, BaseEntity, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, DeleteDateColumn, OneToMany } from 'typeorm';
import { User } from './user.entity';
import { Module } from './module.entity';
import { Role } from './role.entity';
import { EStatus } from '../common/utilities/db.utils';
import { RolePermissionOperation } from './rolePermissionOperation.entity';

@Entity({ name: 'role_permissions' })
export class RolePermission extends BaseEntity {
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

  @ManyToOne(() => Module)
  @JoinColumn({ name: 'moduleId' })
  module: Module;

  @Column({ type: 'int' })
  moduleId: number;

  @ManyToOne(() => Role)
  @JoinColumn({ name: 'roleId' })
  roleId: Role;

  @OneToMany(() => RolePermissionOperation, rolePermissionOperation => rolePermissionOperation.rolePermissionId)
  operation: RolePermissionOperation[];
}

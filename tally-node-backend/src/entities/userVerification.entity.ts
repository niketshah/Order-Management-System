import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, DeleteDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './user.entity';
import { EVerificationType } from '../common/utilities/db.utils';

@Entity({ name: 'user_verification' })
export class UserVerification {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  otp: number;

  @Column()
  email: string;

  @Column({ type: 'timestamp' })
  otpExpiry: Date;

  @Column({
    type: 'enum',
    enum: EVerificationType,
    default: EVerificationType.FORGOTPASSWORD,
  })
  type: EVerificationType;

  @Column({ type: 'boolean', default: false })
  isVerified: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @DeleteDateColumn()
  deletedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  userId: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'createdBy' })
  createdBy: User;

  @Column({ type: 'varchar' })
  createdByIp: string;

  @Column({ type: 'varchar', nullable: true })
  updatedByIp: string;
}

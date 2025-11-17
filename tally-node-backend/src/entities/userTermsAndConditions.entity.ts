import { Column, CreateDateColumn, Entity, JoinColumn, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './user.entity';

@Entity({ name: 'user_terms_and_conditions' })
export class UserTermsAndConditions {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'int' })
  userId: number;

  @Column({ type: 'boolean', default: false })
  isTermAndConditionAccepted: boolean;

  @Column({ type: 'varchar' })
  createdByIp: string;

  @CreateDateColumn()
  createdAt: Date;
}

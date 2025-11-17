import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity({ name: 'e_way_testing_user' })
export class EWayBillTestingUser {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  userId: number;

  @Column({ type: 'int' })
  maxAmount: number;
}

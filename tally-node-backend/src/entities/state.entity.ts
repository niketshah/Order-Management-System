import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany } from 'typeorm';
import { Country } from './country.entity';
import { City } from './city.entity';

@Entity({ name: 'states' })
export class State {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @ManyToOne(() => Country, country => country.states)
  country: Country;

  @OneToMany(() => City, city => city.state)
  cities: City[];

  @Column({ type: 'varchar', length: 255 })
  stateCode: string;

  @Column({ type: 'varchar', length: 255 })
  gstCode: string;
}

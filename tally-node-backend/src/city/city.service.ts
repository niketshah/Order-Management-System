import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { City } from 'src/entities/city.entity';
import { State } from 'src/entities/state.entity';
import { Repository } from 'typeorm';

@Injectable()
export class CityService {
  constructor(
    @InjectRepository(City)
    private readonly cityRepository: Repository<City>,

    @InjectRepository(State)
    private readonly stateRepository: Repository<State>,
  ) {}

  findAllByStateId(stateId: number): Promise<City[]> {
    try {
      return this.cityRepository.find({
        cache: false,
        where: { state: { id: stateId } },
      });
    } catch (error) {
      throw error;
    }
  }

  findAllGstState() {
    try {
      return this.stateRepository.find();
    } catch (error) {
      throw error;
    }
  }
}

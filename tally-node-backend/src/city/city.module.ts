import { Module } from '@nestjs/common';
import { CityController } from './city.controller';
import { CityService } from './city.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { City } from 'src/entities/city.entity';
import { State } from 'src/entities/state.entity';
import { Country } from 'src/entities/country.entity';
import { User } from 'src/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([City, State, Country, User])],
  controllers: [CityController],
  providers: [CityService],
})
export class CityModule {}

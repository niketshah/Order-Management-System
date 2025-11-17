import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CountryService } from './country.service';

@ApiBearerAuth('authorization')
@Controller('countries')
export class CountryController {
  constructor(private readonly countryService: CountryService) {}

  @Get()
  async findAll() {
    try {
      const data = await this.countryService.findAll();
      return { data };
    } catch (error) {
      throw error;
    }
  }
}

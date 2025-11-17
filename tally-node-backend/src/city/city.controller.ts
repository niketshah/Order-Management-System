import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { CityService } from './city.service';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth('authorization')
@Controller('cities')
export class CityController {
  constructor(private readonly cityService: CityService) {}

  @Get('gstStates')
  async findAllGstState() {
    try {
      const data = await this.cityService.findAllGstState();
      return { data };
    } catch (error) {
      throw error;
    }
  }

  @Get(':stateId')
  async findAllByStateId(@Param('stateId', ParseIntPipe) stateId: number) {
    try {
      const data = await this.cityService.findAllByStateId(stateId);
      return { data };
    } catch (error) {
      throw error;
    }
  }
}

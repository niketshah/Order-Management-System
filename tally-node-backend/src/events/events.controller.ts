import { Controller, Get, Query } from '@nestjs/common';
import { EventsService } from './events.service';
import { GetAllEvents } from './dto/get-all-events.dto';
import { ApiBearerAuth } from '@nestjs/swagger';

@ApiBearerAuth('authorization')
@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}
  @Get()
  async findAll(@Query() getAllEventsDto: GetAllEvents) {
    try {
      const { data, totalCount } = await this.eventsService.getEventList(getAllEventsDto);
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }
}

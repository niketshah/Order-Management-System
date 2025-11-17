import { Controller, Get, Query } from '@nestjs/common';
import { LookupService } from './lookup.service';
import { ApiBearerAuth } from '@nestjs/swagger';
import { ListPlanDto } from './dto/list-plan.dto';

@ApiBearerAuth('authorization')
@Controller('lookup')
export class LookupController {
  constructor(private readonly lookupService: LookupService) {}

  @Get('userType')
  async getUserType() {
    try {
      const data = await this.lookupService.getUserType();
      return { data };
    } catch (error) {
      throw error;
    }
  }

  @Get('industry')
  async getIndustry() {
    try {
      const data = await this.lookupService.getIndustry();
      return { data };
    } catch (error) {
      throw error;
    }
  }

  @Get('plan')
  async getPlans(@Query() listPlanDto: ListPlanDto) {
    try {
      const data = await this.lookupService.getPlans(listPlanDto);
      return { data };
    } catch (error) {
      throw error;
    }
  }

  @Get('getAllPlans')
  async getAllPlans() {
    try {
      const data = await this.lookupService.getAllPlans();
      return { data };
    } catch (error) {
      throw error;
    }
  }

  @Get('modules')
  async getModules() {
    try {
      const data = await this.lookupService.getModules();
      return { data };
    } catch (error) {
      throw error;
    }
  }

  @Get('planModules')
  async getPlanModules() {
    try {
      const data = await this.lookupService.getPlanModules();
      return { data };
    } catch (error) {
      throw error;
    }
  }
}

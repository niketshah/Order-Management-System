import { Body, Controller, Get, HttpStatus, Param, Post, Put, Query, Req, Res, UseGuards } from '@nestjs/common';
import { LeadService } from './lead.service';
import { CreateLeadDto } from './dto/create-lead.dto';
import { Request, Response } from 'express';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { CreateLeadDetailsDto } from './dto/create-lead-details.dto';
import { LeadSendOtpDto } from './dto/lead-send-otp.dto';
import { GetAllLeadDto } from './dto/get-all-lead.dto';
import { ApiBearerAuth } from '@nestjs/swagger';
import { AdminRolePermission } from 'src/common/decorator/admin-role-permission.decorator';
import { EAdminModules, EAdminOperations } from 'src/common/utilities/db.utils';
import { AdminPermissionGuard } from 'src/guards/admin-permission.guard';

@ApiBearerAuth('authorization')
@Controller('lead')
export class LeadController {
  constructor(private readonly leadService: LeadService) {}

  @Post()
  async create(@Body() createLeadDto: CreateLeadDto, @Req() req: Request) {
    try {
      const lead = await this.leadService.create(createLeadDto, req);

      return { data: lead.data, message: lead.message, step: lead.step };
    } catch (error) {
      throw error;
    }
  }

  @Put(':id')
  async update(@Param('id') id: number, @Body() updateLeadDto: UpdateLeadDto, @Req() req: Request) {
    try {
      const lead = await this.leadService.update(id, updateLeadDto, req);
      return { data: lead, message: responseMessage.updateMessage('Lead') };
    } catch (error) {
      throw error;
    }
  }

  @Post('leadDetail')
  async createLeadDetail(@Body() createLeadDetailsDto: CreateLeadDetailsDto, @Req() req: Request) {
    try {
      const leadDetail = await this.leadService.createLeadDetails(createLeadDetailsDto, req);
      return { data: leadDetail, message: responseMessage.addMessage('Lead Details') };
    } catch (error) {
      throw error;
    }
  }

  @Post('sendOtp')
  async sendOtp(@Body() leadSendOtpDto: LeadSendOtpDto, @Req() req: Request) {
    try {
      await this.leadService.createMailHistory(leadSendOtpDto, req);
      return { message: responseMessage.sentMessage('OTP') };
    } catch (error) {
      throw error;
    }
  }

  @Get()
  async findAll(@Query() getAllLeadDto: GetAllLeadDto) {
    try {
      const { data, totalCount } = await this.leadService.findAll(getAllLeadDto);
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  @UseGuards(AdminPermissionGuard)
  @Get('lead-status')
  @AdminRolePermission([{ module: EAdminModules.LEADS, operation: EAdminOperations.ENABLE }])
  async getLeadsWithStatus(@Query() query: GetAllLeadDto, @Res() res: Response) {
    try {
      const data = await this.leadService.getLeadsWithStatus(query, res);
      if (data) {
        return res.status(HttpStatus.OK).send({
          data: data.data,
          message: responseMessage.fetchMessage('Lead-status'),
          totalCount: data.totalCount,
          status: HttpStatus.OK,
        });
      }
    } catch (error) {
      throw error;
    }
  }
}

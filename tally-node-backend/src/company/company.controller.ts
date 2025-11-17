import { BadRequestException, Body, Controller, Delete, Get, HttpStatus, Param, Post, Put, Query, Req, Res, UseGuards } from '@nestjs/common';
import { ListCompanyDto } from './dto/list-company.dto';
import { Request, Response } from 'express';
import { CompanyService } from './company.service';
import { ApiBearerAuth } from '@nestjs/swagger';
import { PermissionGuard } from 'src/guards/permission.guard';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { ERoleModules, ERoleOperations, EStatus } from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { ActiveInactiveCompanyDto } from './dto/active-inactive-company.dto';
import { GstDetailService } from 'src/common/service/gstDetail.service';
import { TallyMappingDto } from './dto/tallyCompany.dto';
import { GspCredentialCreateDto } from './dto/gsp-credential.dto';

@ApiBearerAuth('authorization')
@Controller('company')
export class CompanyController {
  constructor(
    private readonly companyService: CompanyService,
    private readonly gstDetailsService: GstDetailService,
  ) {}

  @Put('bulkMode/:companyId')
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.EXPENSE_BULK_UPLOAD, operation: ERoleOperations.ENABLE }])
  async updateExcelMode(
    @Param('companyId') id: string,
    @Body() updateCompanyDto: { expenseExcelMode: boolean; salesExcelMode: boolean; invoiceExcelMode: boolean },
    @Req() req: Request,
  ) {
    try {
      const data = await this.companyService.updateExcelMode(+id, updateCompanyDto, req);
      return { data, message: responseMessage.updateMessage('Company') };
    } catch (error) {
      throw error;
    }
  }

  @Put('activeInactive/:companyId')
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.MANAGE_COMPANY, operation: ERoleOperations.EDIT }])
  async activeInactive(@Param('companyId') id: string, @Body() activeInactiveCompanyDto: ActiveInactiveCompanyDto, @Req() req: Request) {
    try {
      await this.companyService.activeInactive(+id, activeInactiveCompanyDto.status, req);
      return {
        message: activeInactiveCompanyDto.status == EStatus.ACTIVE ? responseMessage.activeMessage('Company') : responseMessage.deactivateMessage('Company'),
      };
    } catch (error) {
      throw error;
    }
  }

  @Get('getGSTDetails/:gstNumber')
  async getGSTDetails(@Param('gstNumber') gstNumber: string) {
    try {
      if (!gstNumber) {
        throw new BadRequestException(responseMessage.requiredField('gstNumber'));
      }
      const data = await this.gstDetailsService.getGstData(gstNumber);
      return { data };
    } catch (error) {
      throw error;
    }
  }

  @Post('tallyCompanyMapping')
  async tallyCompanyMapping(@Body() tallyMappingDto: TallyMappingDto, @Req() req: Request) {
    try {
      const tallyCompany = await this.companyService.tallyCompanyMapping(tallyMappingDto, req);
      return {
        data: tallyCompany,
        message: responseMessage.addMessage('Subscription'),
      };
    } catch (error) {
      throw error;
    }
  }

  @Get('add-gst-user-credential/:companyId')
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.MANAGE_COMPANY, operation: ERoleOperations.EDIT }])
  async getGspUserDetails(@Param('companyId') id: string, @Req() req: Request) {
    try {
      const data = await this.companyService.getGspUserDetails(+id);
      return { data };
    } catch (error) {
      throw error;
    }
  }

  @Post('gst-user-credential')
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.MANAGE_COMPANY, operation: ERoleOperations.EDIT }])
  async createOrUpdateGspUser(@Body() gspCredentialCreateDto: GspCredentialCreateDto, @Req() req: Request) {
    try {
      const isUpdated = await this.companyService.createOrUpdateGspUser(gspCredentialCreateDto, req);
      return {
        message: isUpdated ? responseMessage.updateMessage('GSP User') : responseMessage.addMessage('GSP User'),
      };
    } catch (error) {
      throw error;
    }
  }

  @Get()
  async findAll(@Query() listCompanyDto: ListCompanyDto, @Req() req: Request, @Res() res: Response) {
    try {
      const data = await this.companyService.findAllComp(listCompanyDto, req, res);

      if (data) {
        return res.status(HttpStatus.OK).send({
          data: data.data,
          totalCount: data.totalCount,
          status: HttpStatus.OK,
        });
      }
    } catch (error) {
      throw error;
    }
  }

  @Post()
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.MANAGE_COMPANY, operation: ERoleOperations.ADD }])
  async create(@Body() createCompanyDto: CreateCompanyDto, @Req() req: Request) {
    try {
      const company = await this.companyService.create(createCompanyDto, req);

      /** Generate Api Key */
      if (company) {
        await this.companyService.createCompanyApiKey(company, req);
      }

      return { data: company, message: responseMessage.addMessage('Company') };
    } catch (error) {
      throw error;
    }
  }

  @Get(':companyId')
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.MANAGE_COMPANY, operation: ERoleOperations.EDIT }])
  async findById(@Param('companyId') id: string, @Req() req: Request) {
    try {
      const data = await this.companyService.findById(+id, req);
      return { data };
    } catch (error) {
      throw error;
    }
  }

  @Put(':companyId')
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.MANAGE_COMPANY, operation: ERoleOperations.EDIT }])
  async update(@Param('companyId') id: string, @Body() updateCompanyDto: UpdateCompanyDto, @Req() req: Request) {
    try {
      const data = await this.companyService.update(+id, updateCompanyDto, req);
      return { data, message: responseMessage.updateMessage('Company') };
    } catch (error) {
      throw error;
    }
  }

  @Delete(':companyId')
  @UseGuards(PermissionGuard)
  @RolePermission([{ module: ERoleModules.MANAGE_COMPANY, operation: ERoleOperations.DELETE }])
  async delete(@Param('companyId') id: string, @Req() req: Request) {
    try {
      await this.companyService.delete(+id, req);
      return { message: responseMessage.deleteMessage('Company') };
    } catch (error) {
      throw error;
    }
  }
}

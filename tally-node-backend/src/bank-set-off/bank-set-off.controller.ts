import { Body, Controller, Delete, Get, HttpCode, Param, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { CreateBankSetOffDto } from './dto/create-bank-set-off.dto';
import { Request } from 'express';
import { BankSetOffService } from './bank-set-off.service';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { GetSettledAmtDto } from './dto/get-settled-amt.dto';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { ERoleModules, ERoleOperations } from 'src/common/utilities/db.utils';

@ApiBearerAuth('authorization')
@Controller('bank-set-off')
export class BankSetOffController {
  constructor(private readonly bankSetOffService: BankSetOffService) {}

  @Post('/getSettledAmt')
  @HttpCode(200)
  async getSettledAmt(@Query('companyId') companyId: number, @Body() getSettledAmtDto: GetSettledAmtDto) {
    const data = await this.bankSetOffService.getSettledAmt(companyId, getSettledAmtDto);
    return { data };
  }

  @Post(':bankTransactionId')
  async addSetOff(
    @Query('companyId') companyId: string,
    @Param('bankTransactionId') bankTransactionId: string,
    @Body() createBankSetOffDto: CreateBankSetOffDto,
    @Req() req: Request,
  ) {
    await this.bankSetOffService.addSetOff(+companyId, +bankTransactionId, createBankSetOffDto, req);
    return { message: responseMessage.addMessage('Set Off') };
  }

  @Get(':bankTransactionId')
  async getSetOff(@Query('companyId') companyId: string, @Param('bankTransactionId') bankTransactionId: string) {
    const data = await this.bankSetOffService.getSetOff(+companyId, +bankTransactionId);
    return { data };
  }

  @Delete('deleteSetOff/:companyId')
  @RolePermission([{ module: ERoleModules.MANAGE_BANK, operation: ERoleOperations.DELETE }])
  async deleteAllSetOffByCompanyId(@Param('companyId') companyId: string) {
    try {
      await this.bankSetOffService.deleteAllSetOffByCompanyId(+companyId);
      return { message: responseMessage.deleteMessage('Set Off') };
    } catch (error) {
      throw error;
    }
  }
}

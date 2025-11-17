import { Body, Controller, Delete, HttpCode, Param, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { ApiBearerAuth } from '@nestjs/swagger';
import { PermissionGuard } from 'src/guards/permission.guard';
import { BankTransactionService } from './bank-transaction.service';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { ListBankTransactionDto } from './dto/list-bank-transaction.dto';
import { UpdateBankTransactionDto } from './dto/update-bank-transaction.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ERoleModules, ERoleOperations } from 'src/common/utilities/db.utils';
import { UpdateBankTransactionStatusDto } from './dto/update-bank-transaction-status.dto';
import { DeleteBankTransactionDto } from './dto/delete-bank-transaction.dto';
import { BulkUpdateBankTransactionStatusDto } from './dto/bulk-update-bank-transaction-status.dto';

@ApiBearerAuth('authorization')
@Controller('bank-transaction')
@UseGuards(PermissionGuard)
export class BankTransactionController {
  constructor(private readonly bankTransactionService: BankTransactionService) {}

  @Post()
  @HttpCode(200)
  @RolePermission([
    { module: ERoleModules.MANAGE_BANK, operation: ERoleOperations.ENABLE },
    { module: ERoleModules.BANK_INBOX, operation: ERoleOperations.ENABLE },
    { module: ERoleModules.BANK_REVIEW, operation: ERoleOperations.ENABLE },
    { module: ERoleModules.BANK_ARCHIVE, operation: ERoleOperations.ENABLE },
  ])
  async findAllBankTransaction(@Body() listBankTransactionDto: ListBankTransactionDto) {
    try {
      const { data, totalCount } = await this.bankTransactionService.findAllBankTransaction(listBankTransactionDto);

      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  @Put('statusChange')
  @RolePermission([
    { module: ERoleModules.BANK_INBOX, operation: ERoleOperations.PUSH_TO_REVIEW },
    { module: ERoleModules.BANK_REVIEW, operation: ERoleOperations.PUSH_BACK_TO_INBOX },
  ])
  async updateStatus(@Body() updateBankTransactionStatusDto: UpdateBankTransactionStatusDto, @Req() req: Request) {
    try {
      await this.bankTransactionService.updateStatus(updateBankTransactionStatusDto, req);
      return { message: responseMessage.updateMessage('Valid Transaction Status') };
    } catch (error) {
      throw error;
    }
  }

  @Put('bulkUpdate')
  @RolePermission([
    { module: ERoleModules.BANK_INBOX, operation: ERoleOperations.PUSH_TO_REVIEW },
    { module: ERoleModules.BANK_REVIEW, operation: ERoleOperations.PUSH_BACK_TO_INBOX },
  ])
  async updateBulk(@Body() bulkUpdateBankTransactionStatusDto: BulkUpdateBankTransactionStatusDto, @Req() req: Request) {
    try {
      await this.bankTransactionService.updateBulk(bulkUpdateBankTransactionStatusDto, req);
      return { message: responseMessage.updateMessage('Transactions') };
    } catch (error) {
      throw error;
    }
  }

  @Put(':id')
  @RolePermission([{ module: ERoleModules.BANK_INBOX, operation: ERoleOperations.EDIT }])
  async updateBankTransaction(@Param('id') id: string, @Query('companyId') companyId: string, @Body() updateBankTransactionDto: UpdateBankTransactionDto, @Req() req: Request) {
    try {
      const data = await this.bankTransactionService.updateBankTransaction(+id, +companyId, updateBankTransactionDto, req);
      return { data, message: responseMessage.updateMessage('Transaction') };
    } catch (error) {
      throw error;
    }
  }

  @Delete('deleteBankTransaction')
  @RolePermission([{ module: ERoleModules.BANK_INBOX, operation: ERoleOperations.DELETE }])
  async deleteBankTransaction(@Body() deleteBankTransactionDto: DeleteBankTransactionDto) {
    try {
      await this.bankTransactionService.deleteBankTransaction(deleteBankTransactionDto);
      return { message: responseMessage.updateMessage('Transaction Status') };
    } catch (error) {
      throw error;
    }
  }
}

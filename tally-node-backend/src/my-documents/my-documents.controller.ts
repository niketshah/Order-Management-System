import { Controller, Get, Inject, Query, UseGuards } from '@nestjs/common';
import { MyDocumentsService } from './my-documents.service';
import { ApiBearerAuth } from '@nestjs/swagger';
import { PermissionGuard } from 'src/guards/permission.guard';
import { RolePermission } from 'src/common/decorator/role-permission.decorator';
import { ERoleModules, ERoleOperations } from 'src/common/utilities/db.utils';
import { GetDocumentGroupDto } from './dto/get-document-group.dto';
import { GetDocumentListDto } from './dto/get-document-list.dto';

@ApiBearerAuth('authorization')
@UseGuards(PermissionGuard)
@Controller('my-documents')
export class MyDocumentsController {
  @Inject(MyDocumentsService)
  private readonly myDocumentsService: MyDocumentsService;

  @Get()
  @RolePermission([{ module: ERoleModules.MY_DOCUMENTS, operation: ERoleOperations.ENABLE }])
  async getDocumentGroup(@Query() getDocumentGroupDto: GetDocumentGroupDto) {
    const data = await this.myDocumentsService.getDocumentGroup(getDocumentGroupDto);
    return { data };
  }

  @Get('list')
  @RolePermission([{ module: ERoleModules.MY_DOCUMENTS, operation: ERoleOperations.ENABLE }])
  async getDocumentList(@Query() getDocumentListDto: GetDocumentListDto) {
    const data = await this.myDocumentsService.getDocumentList(getDocumentListDto);
    return { ...data };
  }
}

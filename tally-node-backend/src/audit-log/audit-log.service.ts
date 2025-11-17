import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { AuditLog } from 'src/entities/auditLog.entity';
import { In, Repository } from 'typeorm';
import { AuditHistoryDto } from './dto/audit-history.dto';

@Injectable()
export class AuditLogService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogRepository: Repository<AuditLog>,
  ) {}

  async createAuditLog(auditLog: AuditLog) {
    await this.auditLogRepository.save(auditLog);
  }

  async findAllAuditHistory(listCompanyDto: AuditHistoryDto, req: any) {
    try {
      const { page, limit, entityName, sortBy, sortOrder } = listCompanyDto;
      const organizationId = req.userDetails.organizationId;

      if (!organizationId) throw new ConflictException(responseMessage.notFoundMessage('Organization'));

      const condition: any = {
        cache: false,
        where: {
          entityName,
          organizationId,
          companyId: In(req.userDetails.companyId),
        },
        relations: {
          createdBy: true,
        },
      };

      if (sortBy && sortOrder) {
        const sortableColumns = ['entityName', 'action', 'createdAt'];
        if (!sortableColumns.includes(sortBy)) throw new BadRequestException(responseMessage.invalidField('Sort Column'));
        condition.order = { [sortBy]: sortOrder };
      }

      if (page && limit) {
        condition.skip = (+page - 1) * +limit;
        condition.take = +limit;
      }

      const [finalData, totalCount] = await this.auditLogRepository.findAndCount(condition);

      const data: any = finalData;
      for (const item of data) {
        const tempdata = typeof item.newData === 'string' ? JSON.parse(item.newData) : item.newData;

        item.createdName = item.createdBy.displayName;
        if (tempdata.businessName) item.businessName = tempdata.businessName;
        if (tempdata.displayName) item.displayName = tempdata.displayName;
        if (tempdata.roleId?.name) item.roleName = tempdata.roleId.name;
        if (tempdata.fileName) item.fileName = tempdata.fileName;
        if (tempdata.bank) item.bank = tempdata.bank.displayValue;

        item.newData = typeof item.newData === 'string' ? JSON.parse(item.newData) : item.newData;
      }
      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }
}

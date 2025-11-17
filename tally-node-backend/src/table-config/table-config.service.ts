import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { TableConfig } from 'src/entities/tableConfig.entity';
import { Repository } from 'typeorm';
import { CreateTableConfigDto } from './dto/create-table-config.dto';
import { listTableConfigDto } from './dto/list-table-config.dto';
import { CreateTreeTableConfigDto } from './dto/create-tree-table-config.dto';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';

@Injectable()
export class TableConfigService {
  constructor(
    @InjectRepository(TableConfig)
    private readonly tableConfigRepository: Repository<TableConfig>,
  ) {}

  getTableConfig(listTableConfigDto: listTableConfigDto, req: any) {
    const { tableName, companyId } = listTableConfigDto;

    const condition: any = {
      tableName,
    };

    if (companyId) {
      condition.companyId = +companyId;
    } else {
      condition.userId = +req.userDetails.userId;
    }

    return this.tableConfigRepository.findOne({
      where: condition,
    });
  }

  async createTableConfig(createTableConfigDto: CreateTableConfigDto | CreateTreeTableConfigDto, req: ExtendedRequest) {
    const { companyId, tableName } = createTableConfigDto;

    let tableConfigInfo = await this.getTableConfig({ tableName, companyId }, req);

    if (!tableConfigInfo) {
      tableConfigInfo = new TableConfig();
    }

    tableConfigInfo.configuration = createTableConfigDto.configuration;
    tableConfigInfo.tableName = createTableConfigDto.tableName;
    if (companyId) {
      tableConfigInfo.companyId = companyId;
    } else {
      tableConfigInfo.userId = req.userDetails.userId;
    }

    return this.tableConfigRepository.save(tableConfigInfo);
  }
}

import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EReportSequencePrefixType } from 'src/common/utilities/db.utils';
import { ReportSequencePrefixes } from 'src/entities/ReportSequencePrefixes.entity';
import { EntityManager, Repository } from 'typeorm';

@Injectable()
export class ReportSequencePrefixesService {
  constructor(
    @InjectRepository(ReportSequencePrefixes)
    private readonly reportSequencePrefixesRepository: Repository<ReportSequencePrefixes>,
  ) {}

  async upsertPrefix(type: EReportSequencePrefixType, yearMonth: string, manager: EntityManager): Promise<number> {
    let prefix = await this.reportSequencePrefixesRepository.findOne({
      where: { type, yearMonth },
    });

    if (prefix) {
      prefix.monthCount += 1;
    } else {
      prefix = new ReportSequencePrefixes();
      prefix.type = type;
      prefix.yearMonth = yearMonth;
      prefix.monthCount = 1;
    }

    await manager.save(ReportSequencePrefixes, prefix);
    return prefix.monthCount;
  }
}

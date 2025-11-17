import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ESrNoSequenceType } from 'src/common/utilities/db.utils';
import { SrNoSequence } from 'src/entities/srNoSequence.entity';
import { Repository } from 'typeorm';

@Injectable()
export class SrNoSequenceService {
  constructor(
    @InjectRepository(SrNoSequence)
    private readonly srNoSequenceRepository: Repository<SrNoSequence>,
  ) {}

  async getNextSrNo(companyId: number, type: ESrNoSequenceType) {
    const srNoSequenceInfo = await this.srNoSequenceRepository.findOne({ where: { type, companyId } });
    return srNoSequenceInfo ? srNoSequenceInfo.lastSrNo + 1 : 1;
  }

  async updateSrNo(companyId: number, type: ESrNoSequenceType) {
    const srNoSequenceInfo = await this.srNoSequenceRepository.findOne({ where: { type, companyId } });
    if (srNoSequenceInfo) {
      await this.srNoSequenceRepository.increment({ type, companyId }, 'lastSrNo', 1);
    } else {
      const newSrNoSequence = new SrNoSequence();
      newSrNoSequence.companyId = companyId;
      newSrNoSequence.type = type;
      newSrNoSequence.lastSrNo = 1;
      await this.srNoSequenceRepository.insert(newSrNoSequence);
    }
  }
}

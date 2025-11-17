import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateLedgerMasterDto } from './dto/create-ledger-master.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { LedgerMaster } from 'src/entities/ledger-master.entity';
import { ILike, Repository } from 'typeorm';
import { ListLedgerDto } from './dto/list-ledger.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { v4 as uuidv4 } from 'uuid';
import { CommonUtils } from 'src/common/utilities/common.utils';
@Injectable()
export class LedgerMasterService {
  @InjectRepository(LedgerMaster)
  private readonly ledgerMasterRepository: Repository<LedgerMaster>;

  async create(dto: CreateLedgerMasterDto, req: ExtendedRequest) {
    const createdBy: number = req.userDetails?.userId;
    const createdByIp: string = CommonUtils.getIpFromReq(req);
    const tempGuid = `temp_${uuidv4()}`;

    const isExists = await this.ledgerMasterRepository.findOne({ where: { companyId: dto.companyId, ledgerName: ILike(dto.ledgerName) } });
    if (isExists) {
      throw new ConflictException(responseMessage.alreadyExists('Ledger'));
    }

    const ledger = this.ledgerMasterRepository.create({
      ...dto,
      tempGuid,
      createdBy,
      createdByIp,
    });

    const result = await this.ledgerMasterRepository.save(ledger);

    return { data: result };
  }

  async findAllUnSync(listLedgerDto: ListLedgerDto) {
    const { companyId } = listLedgerDto;

    const data = await this.ledgerMasterRepository.find({ where: { companyId: companyId, isSync: false } });

    return data;
  }

  async findById(companyId: number, id: number) {
    try {
      if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));

      const stock = await this.ledgerMasterRepository.findOne({
        where: {
          id,
          companyId: companyId,
        },
      });

      if (!stock) {
        throw new NotFoundException(responseMessage.notFoundMessage('stock'));
      }

      return { data: stock };
    } catch (error) {
      throw error;
    }
  }

  async removeLedger(id: number) {
    if (!id) throw new BadRequestException(responseMessage.requiredField('id'));
    try {
      const ledger = await this.ledgerMasterRepository.findOne({
        where: {
          id,
          isSync: false,
        },
      });
      if (!ledger) {
        throw new NotFoundException(responseMessage.notFoundMessage('Ledger'));
      }
      if (ledger.isSync) {
        throw new BadRequestException(responseMessage.alreadySyncedWithTally('Ledger'));
      }
      await this.ledgerMasterRepository.softDelete({ id });
      return { data: ledger };
    } catch (error) {
      throw error;
    }
  }
}

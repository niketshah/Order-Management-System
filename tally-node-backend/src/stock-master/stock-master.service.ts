import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { CreateStockMasterDto } from './dto/create-stock-master.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, Repository } from 'typeorm';
import { StockMaster } from 'src/entities/stock-master.entity';
import { ListStockDto } from './dto/list-stock.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class StockMasterService {
  @InjectRepository(StockMaster)
  private readonly stockMasterRepository: Repository<StockMaster>;

  async create(dto: CreateStockMasterDto, req: ExtendedRequest) {
    const createdBy: number = req.userDetails?.userId;
    const createdByIp: string = req.userDetails?.userIpAddress;
    const tempGuid = `temp_${uuidv4()}`;

    const isExists = await this.stockMasterRepository.findOne({ where: { companyId: dto.companyId, stockName: ILike(dto.stockName) } });

    if (isExists) {
      throw new ConflictException(responseMessage.alreadyExists('Stock'));
    }

    const ledger = this.stockMasterRepository.create({
      ...dto,
      tempGuid,
      createdBy,
      createdByIp,
    });

    const result = await this.stockMasterRepository.save(ledger);

    return { data: result };
  }

  async findAllUnSync(listStockDto: ListStockDto) {
    const { companyId } = listStockDto;

    const data = await this.stockMasterRepository.find({ where: { companyId: companyId, isSync: false } });

    return data;
  }

  async findById(companyId: number, id: number) {
    try {
      if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));

      const stock = await this.stockMasterRepository.findOne({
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

  async removeStock(id: number) {
    if (!id) throw new BadRequestException(responseMessage.requiredField('id'));
    try {
      const stock = await this.stockMasterRepository.findOne({
        where: {
          id,
          isSync: false,
        },
      });
      if (!stock) {
        throw new NotFoundException(responseMessage.notFoundMessage('Stock'));
      }
      if (stock.isSync) {
        throw new BadRequestException(responseMessage.alreadySyncedWithTally('Stock'));
      }
      await this.stockMasterRepository.softDelete({ id });
      return { data: stock };
    } catch (error) {
      throw error;
    }
  }
}

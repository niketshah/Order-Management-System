import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILedger, IStockItemLedgerDataModel } from 'src/common/models/tally-master-data.model';
import { CommonService } from 'src/common/service/common.service';
import { S3Service } from 'src/common/service/s3.service';
import { EMasterDataType } from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { TallyMasterData } from 'src/entities/tallyMasterData.entity';
import { LedgerMasterService } from 'src/ledger-master/ledger-master.service';
import { StockMasterService } from 'src/stock-master/stock-master.service';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class TallyMasterDataService {
  constructor(
    private s3Service: S3Service,
    private stockMasterService: StockMasterService,
    private ledgerMasterService: LedgerMasterService,
    private commonService: CommonService,
    private dataSource: DataSource,

    @InjectRepository(TallyMasterData)
    private readonly tallyMasterDataRepository: Repository<TallyMasterData>,
  ) {}

  async getTallyMasterData(companyId: number, req: any) {
    if (!req.userDetails && !companyId) {
      throw new BadRequestException(responseMessage.requiredField('companyId'));
    }
    const orConditions: any[] = [];
    if (req.userDetails) {
      orConditions.push({ userId: req.userDetails.userId });
    }
    if (companyId) {
      orConditions.push({ companyId });
    }

    const data = await this.tallyMasterDataRepository.find({ where: orConditions });

    let lastSyncTime = null;
    for (const item of data) {
      const url = await this.s3Service.getFilePathFromUrl(item.filePath, process.env.AWS_MASTER_DATA_BUCKET);
      item.filePath = url;
      if (item.companyId) {
        if (!lastSyncTime) lastSyncTime = item.updatedAt;
        else if (new Date(lastSyncTime).getTime() < new Date(item.updatedAt).getTime()) lastSyncTime = item.updatedAt;
      }
    }
    return { data, lastSyncTime };
  }

  async migrateUnSyncMasterData(companyId: number) {
    try {
      if (!companyId) throw new BadRequestException(responseMessage.requiredField('file'));

      const [unSyncStockData, unSyncLedgerData] = await Promise.all([this.stockMasterService.findAllUnSync({ companyId }), this.ledgerMasterService.findAllUnSync({ companyId })]);

      if (unSyncStockData.length) {
        const tallyMasterData = await this.tallyMasterDataRepository.findOne({
          where: {
            type: EMasterDataType.STOCK_ITEMS,
            companyId: companyId,
          },
          select: {
            filePath: true,
          },
        });

        if (!tallyMasterData) {
          throw new BadRequestException(responseMessage.syncDataMsg('fetching stock item'));
        }
        const stockItems: IStockItemLedgerDataModel[] = await this.commonService.findZipJsonFromS3(tallyMasterData.filePath, process.env.AWS_MASTER_DATA_BUCKET);

        if (stockItems.length) {
          const needToSyncData = [];

          unSyncStockData.forEach(u => {
            const stockItem = stockItems.find(e => e.stockItem?.toLowerCase() === u.stockName?.toLowerCase());
            if (stockItem) {
              needToSyncData.push({
                tempGuid: u.tempGuid,
                newGuid: stockItem.guid,
              });
            }
          });

          if (needToSyncData.length) {
            await this.dataSource.query('CALL UpdateStockItemLedgerWithNewGUIDs(?)', [JSON.stringify(needToSyncData)]);
          }
        }
      }

      if (unSyncLedgerData.length) {
        const tallyMasterData = await this.tallyMasterDataRepository.findOne({
          where: {
            type: EMasterDataType.LEDGERS,
            companyId: companyId,
          },
          select: {
            filePath: true,
          },
        });

        if (!tallyMasterData) {
          throw new BadRequestException(responseMessage.syncDataMsg('fetching stock item'));
        }
        const ledgerWithGroups: { [key: string]: ILedger[] } = await this.commonService.findZipJsonFromS3(tallyMasterData.filePath, process.env.AWS_MASTER_DATA_BUCKET);

        if (ledgerWithGroups) {
          const needToSyncData = [];

          // iterate groups → ledgers
          Object.values(ledgerWithGroups).forEach(ledgers => {
            ledgers.forEach(ledger => {
              const unSyncLedger = unSyncLedgerData.find(u => u.ledgerName?.toLowerCase() === ledger.ledger?.toLowerCase());
              if (unSyncLedger) {
                needToSyncData.push({
                  tempGuid: unSyncLedger.tempGuid,
                  newGuid: ledger.guid,
                });
              }
            });
          });

          if (needToSyncData.length) {
            await this.dataSource.query('CALL UpdateLedgerWithNewGUIDs(?)', [JSON.stringify(needToSyncData)]);
          }
        }
      }
    } catch (error) {
      throw error;
    }
  }
}

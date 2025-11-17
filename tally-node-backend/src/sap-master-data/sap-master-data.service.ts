import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { Workbook } from 'exceljs';
import { InjectRepository } from '@nestjs/typeorm';
import { SapMasterData } from 'src/entities/sapMasterData.entity';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { BulkUpdateSapMasterDataDto } from './dto/bulk-update-sap-master-data.dto';
import { CommonConstants } from 'src/common/constants/common.constant';
import { In, Repository } from 'typeorm';
import { GetAllSapMasterDataDto } from './dto/get-all-sap-master-data.dto';
import { UploadSapMasterDataDto } from './dto/upload-sap-master-data.dto';
import { DeleteSapMasterDataDto } from './dto/delete-sap-master-data.dto';

@Injectable()
export class SapMasterDataService {
  constructor(
    @InjectRepository(SapMasterData)
    private readonly sapMasterDataRepository: Repository<SapMasterData>,
  ) {}

  async upload(file: Express.Multer.File, uploadSapMasterDataDto: UploadSapMasterDataDto, req: ExtendedRequest) {
    if (!req.userDetails.isSapOrganization) {
      throw new BadRequestException(responseMessage.accessDenied());
    }
    const { companyId, type } = uploadSapMasterDataDto;
    if (!companyId) {
      throw new BadRequestException(responseMessage.requiredField('companyId'));
    }
    if (!file) {
      throw new BadRequestException(responseMessage.requiredField('file'));
    }

    const existingMasterData = await this.sapMasterDataRepository.find({ where: { type, companyId }, select: { branchName: true, invoicePrefix: true } });

    const workbook = new Workbook();
    await workbook.xlsx.readFile(file.path);

    const worksheet = workbook.worksheets[0];

    const sapMasterData: SapMasterData[] = [];

    worksheet.eachRow({ includeEmpty: false }, (row, rowNumber) => {
      if (rowNumber === 1) return;

      const branchName = row.getCell(1).value?.toString().trim(); // column A

      if (!branchName) {
        throw new BadRequestException(responseMessage.invalidField('branchName'));
      }

      // Find a matching rule for the description
      const matchingRule = existingMasterData.find(e => e.branchName.toLowerCase() === branchName?.toLowerCase()?.trim() && !e.invoicePrefix);

      if (!matchingRule) {
        const newSapMasterData = new SapMasterData();
        newSapMasterData.branchName = branchName;
        newSapMasterData.companyId = companyId;
        newSapMasterData.type = type;
        newSapMasterData.createdBy = req.userDetails.userId;
        newSapMasterData.createdByIp = CommonUtils.getIpFromReq(req);
        sapMasterData.push(newSapMasterData);
      }
    });

    const chunkSize = 500;
    for (let i = 0; i < sapMasterData.length; i += chunkSize) {
      await this.sapMasterDataRepository.insert(sapMasterData.slice(i, i + chunkSize));
    }
  }

  async updateBulk(companyId: number, bulkUpdateSapMasterDataDto: BulkUpdateSapMasterDataDto, req: ExtendedRequest) {
    if (!companyId) {
      throw new BadRequestException(responseMessage.requiredField('companyId'));
    }

    const { id, type } = bulkUpdateSapMasterDataDto;

    if (id.length > CommonConstants.MAX_ALLOWED_ENTRIES) throw new BadRequestException(responseMessage.maxEntries(CommonConstants.MAX_ALLOWED_ENTRIES));

    const sapMasterDataList = await this.sapMasterDataRepository.find({
      cache: false,
      where: { id: In(id), companyId, type },
    });

    if (sapMasterDataList.length === 0) throw new BadRequestException(responseMessage.notFoundForGiven('Transaction', 'IDs'));

    const updateData = {
      updatedBy: req.userDetails.userId,
      updatedByIp: CommonUtils.getIpFromReq(req),
    };

    if (bulkUpdateSapMasterDataDto.invoicePrefix) {
      updateData['invoicePrefix'] = bulkUpdateSapMasterDataDto.invoicePrefix;
    }

    if (bulkUpdateSapMasterDataDto.saleVoucherType) {
      updateData['saleVoucherType'] = bulkUpdateSapMasterDataDto.saleVoucherType;
      updateData['saleVoucherTypeGUID'] = bulkUpdateSapMasterDataDto.saleVoucherTypeGUID;
    }

    if (bulkUpdateSapMasterDataDto.internalSaleLedger) {
      updateData['internalSaleLedger'] = bulkUpdateSapMasterDataDto.internalSaleLedger;
      updateData['internalSaleLedgerGUID'] = bulkUpdateSapMasterDataDto.internalSaleLedgerGUID;
    }

    if (bulkUpdateSapMasterDataDto.externalSaleLedger) {
      updateData['externalSaleLedger'] = bulkUpdateSapMasterDataDto.externalSaleLedger;
      updateData['externalSaleLedgerGUID'] = bulkUpdateSapMasterDataDto.externalSaleLedgerGUID;
    }

    if (bulkUpdateSapMasterDataDto.gstRegistration) {
      updateData['gstRegistration'] = bulkUpdateSapMasterDataDto.gstRegistration;
      updateData['gstRegistrationGUID'] = bulkUpdateSapMasterDataDto.gstRegistrationGUID;
    }

    if (bulkUpdateSapMasterDataDto.CGSTLedger) {
      updateData['CGSTLedger'] = bulkUpdateSapMasterDataDto.CGSTLedger;
      updateData['CGSTLedgerGUID'] = bulkUpdateSapMasterDataDto.CGSTLedgerGUID;
    }

    if (bulkUpdateSapMasterDataDto.SGSTLedger) {
      updateData['SGSTLedger'] = bulkUpdateSapMasterDataDto.SGSTLedger;
      updateData['SGSTLedgerGUID'] = bulkUpdateSapMasterDataDto.SGSTLedgerGUID;
    }

    if (bulkUpdateSapMasterDataDto.IGSTLedger) {
      updateData['IGSTLedger'] = bulkUpdateSapMasterDataDto.IGSTLedger;
      updateData['IGSTLedgerGUID'] = bulkUpdateSapMasterDataDto.IGSTLedgerGUID;
    }

    if (bulkUpdateSapMasterDataDto.godown) {
      updateData['godown'] = bulkUpdateSapMasterDataDto.godown;
      updateData['godownGUID'] = bulkUpdateSapMasterDataDto.godownGUID;
    }

    if (bulkUpdateSapMasterDataDto.freightDiscountLedger) {
      updateData['freightDiscountLedger'] = bulkUpdateSapMasterDataDto.freightDiscountLedger;
      updateData['freightDiscountLedgerGUID'] = bulkUpdateSapMasterDataDto.freightDiscountLedgerGUID;
    }

    if (bulkUpdateSapMasterDataDto.launchDiscountLedger) {
      updateData['launchDiscountLedger'] = bulkUpdateSapMasterDataDto.launchDiscountLedger;
      updateData['launchDiscountLedgerGUID'] = bulkUpdateSapMasterDataDto.launchDiscountLedgerGUID;
    }

    if (bulkUpdateSapMasterDataDto.roundOfLedger) {
      updateData['roundOfLedger'] = bulkUpdateSapMasterDataDto.roundOfLedger;
      updateData['roundOfLedgerGUID'] = bulkUpdateSapMasterDataDto.roundOfLedgerGUID;
    }

    await this.sapMasterDataRepository
      .createQueryBuilder()
      .update(SapMasterData)
      .set(updateData)
      .where('id IN (:...ids)', { ids: id })
      .andWhere('companyId = :companyId', { companyId: +companyId })
      .execute();
  }

  async getSapMasterData(getAllSapMasterDataDto: GetAllSapMasterDataDto) {
    const { companyId, page, limit, searchBranchName, type } = getAllSapMasterDataDto;

    const queryBuilder = this.sapMasterDataRepository
      .createQueryBuilder('sapMasterData')
      .where('sapMasterData.companyId = :companyId', { companyId })
      .andWhere('sapMasterData.type = :type', { type });

    if (searchBranchName) {
      queryBuilder.andWhere('sapMasterData.branchName LIKE :branchName', {
        branchName: `%${searchBranchName}%`,
      });
    }

    // Pagination
    if (page && limit) {
      queryBuilder.skip((+page - 1) * +limit).take(+limit);
    }

    const [finalData, totalCount] = await queryBuilder.getManyAndCount();

    return { data: finalData, totalCount };
  }

  async delete(deleteSapMasterDataDto: DeleteSapMasterDataDto) {
    const { id, companyId, type } = deleteSapMasterDataDto;

    const sapMasterData = await this.sapMasterDataRepository.find({
      cache: false,
      where: { id: In(id), companyId, type },
      select: { id: true },
    });

    if (sapMasterData.length === 0 || sapMasterData.length !== id.length) throw new NotFoundException(responseMessage.notFoundForGiven('Master Date', 'IDs'));
    await this.sapMasterDataRepository.softDelete({ id: In(id) });
  }
}

import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBulkUploadDto } from './dto/create-bulk-upload.dto';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { InjectRepository } from '@nestjs/typeorm';
import { Company } from 'src/entities/company.entity';
import { FindManyOptions, ILike, Repository } from 'typeorm';
import { BulkUploadHelperService } from './helper/bulk-upload.helper.service';
import { BulkFileHeaderMapper } from 'src/entities/bulkFileHeaderMapper.entity';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { EBulkUploadModule } from 'src/common/utilities/db.utils';
import { ListFileUploadDto } from './dto/list-file-upload.dto';
import { BulkFileUpload } from 'src/entities/bulkFileUpload.entity';
import { S3Service } from 'src/common/service/s3.service';
import { Expense } from 'src/entities/expense.entity';
import { CommonConstants } from 'src/common/constants/common.constant';
import { Sale } from 'src/entities/sale.entity';
import { Invoice } from 'src/entities/invoice.entity';

@Injectable()
export class BulkUploadService {
  @Inject(BulkUploadHelperService)
  bulkUploadHelperService: BulkUploadHelperService;

  @Inject(S3Service)
  s3Service: S3Service;

  @InjectRepository(BulkFileHeaderMapper)
  bulkFileHeaderMapperRepository: Repository<BulkFileHeaderMapper>;

  @InjectRepository(BulkFileUpload)
  bulkFileUploadRepository: Repository<BulkFileUpload>;

  @InjectRepository(Company)
  companyRepository: Repository<Company>;

  @InjectRepository(Expense)
  expenseRepository: Repository<Expense>;

  @InjectRepository(Sale)
  salesRepository: Repository<Sale>;

  @InjectRepository(Invoice)
  invoiceRepository: Repository<Invoice>;

  async create(file: Express.Multer.File, req: ExtendedRequest, companyId: number, createBulkUploadDto: CreateBulkUploadDto) {
    if (!file) throw new BadRequestException(responseMessage.requiredField('File'));
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));

    const company = await this.companyRepository.findOne({ where: { id: companyId }, relations: { userId: { organizationId: true } } });

    if (!company) throw new NotFoundException(responseMessage.notFoundMessage('Company'));

    try {
      await this.bulkUploadHelperService.saveFileAndCreateUpload(file, createBulkUploadDto, company, req);
    } catch (error) {
      throw error;
    }
  }

  async getMappedHeaders(companyId: number, module: EBulkUploadModule, headers: string[]) {
    try {
      if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));

      if (!module) throw new BadRequestException(responseMessage.requiredField('moduleType'));

      if (headers.length < 4) throw new BadRequestException(responseMessage.requiredField('at least 4 headers Required'));

      const flatHeaders = CommonUtils.flatHeaders(headers);

      const mappedFile = await this.bulkFileHeaderMapperRepository.findOne({
        where: { company: { id: companyId }, headers: flatHeaders, moduleType: module },
        select: {
          amount: true,
          branchName: true,
          consigneeName: true,
          destinationRH: true,
          transporterName: true,
          vehicleNumber: true,
          dispatchDocNo: true,
          dispatchThru: true,
          dispatchRH: true,
          CGSTAmount: true,
          CGSTRate: true,
          GSTIN: true,
          hsnCode: true,
          IGSTAmount: true,
          IGSTRate: true,
          invoiceDate: true,
          invoiceNumber: true,
          invoiceType: true,
          partyName: true,
          itemName: true,
          quantity: true,
          rate: true,
          discount: true,
          freightDiscount: true,
          launchDiscount: true,
          moduleType: true,
          total: true,
          SGSTAmount: true,
          SGSTRate: true,
          srNo: true,
          contact: true,
          email: true,
          pan: true,
          address1: true,
          address2: true,
          city: true,
          state: true,
          pinCode: true,
          consigneeGSTIN: true,
          consigneeContact: true,
          consigneeEmail: true,
          consigneePan: true,
          consigneeAddress1: true,
          consigneeAddress2: true,
          consigneeCity: true,
          consigneeState: true,
          consigneePinCode: true,
          itemDescription: true,
          unit: true,
          TCSRate: true,
          TCSAmount: true,
          remarks: true,
          id: true,
        },
      });

      return { data: mappedFile };
    } catch (error) {
      throw error;
    }
  }

  async findAll(listFileUploadDto: ListFileUploadDto) {
    const { page, limit, searchTerm, sortBy, sortOrder, companyId, moduleType } = listFileUploadDto;

    const condition: FindManyOptions<BulkFileUpload> = {
      where: { company: { id: companyId }, moduleType },
      relations: { createdBy: true, updatedBy: true },
      select: {
        id: true,
        originalFileName: true,
        status: true,
        errorMessage: true,
        fileName: true,
        createdAt: true,
        invoiceType: true,
        createdBy: { displayName: true },
        updatedBy: { displayName: true },
      },
      order: { createdAt: 'DESC' },
    };

    const sortableColumns: (keyof BulkFileUpload)[] = ['originalFileName', 'createdAt', 'status'];
    if (sortBy && sortOrder) {
      if (!sortableColumns.includes(sortBy as keyof BulkFileUpload)) {
        throw new BadRequestException(responseMessage.invalidField('Sort Column'));
      }
      condition.order = {
        [sortBy]: sortOrder,
        ...(sortBy !== 'createdAt' && { createdAt: 'DESC' }),
      };
    }

    if (searchTerm) {
      condition.where = {
        ...condition.where,
        originalFileName: ILike(`%${searchTerm}%`),
      };
    }

    if (page && limit) {
      condition.skip = (+page - 1) * +limit;
      condition.take = +limit;
    }

    const [data, totalCount] = await this.bulkFileUploadRepository.findAndCount(condition);
    const fileIds = data.map(d => d.id);

    try {
      let inboxCounts: { bulkFileId: number; count: number }[] = [];
      let reviewCounts: { bulkFileId: number; count: number }[] = [];
      let archiveCounts: { bulkFileId: number; count: number }[] = [];

      type StatusType = { INBOX: string[]; REVIEW: string[]; ARCHIVED: string[] };

      let repo: Repository<Expense> | Repository<Sale> | Repository<Invoice> | null = null;
      let STATUS_TYPE: StatusType | null = null;

      if (moduleType === EBulkUploadModule.EXPENSE) {
        repo = this.expenseRepository;
        STATUS_TYPE = CommonConstants.EXPENSE_STATUS_TYPE;
      } else if (moduleType === EBulkUploadModule.SALES) {
        repo = this.salesRepository;
        STATUS_TYPE = CommonConstants.SALES_STATUS_TYPE;
      } else if (moduleType === EBulkUploadModule.INVOICE) {
        repo = this.invoiceRepository;
      }

      // if (repo && STATUS_TYPE) {
      //   const getStatusCounts = (status: string[]) => {
      //     if (!fileIds.length) return Promise.resolve([]);
      //     return repo!
      //       .createQueryBuilder('record')
      //       .select('record.bulkFileId', 'bulkFileId')
      //       .addSelect('COUNT(*)', 'count')
      //       .where('record.bulkFileId IN (:...fileIds)', { fileIds })
      //       .andWhere('record.processStatus IN (:...status)', { status })
      //       .groupBy('record.bulkFileId')
      //       .getRawMany();
      //   };

      //   [inboxCounts, reviewCounts, archiveCounts] = await Promise.all([
      //     getStatusCounts(STATUS_TYPE.INBOX),
      //     getStatusCounts(STATUS_TYPE.REVIEW),
      //     getStatusCounts(STATUS_TYPE.ARCHIVED),
      //   ]);
      // }
      if (repo) {
        if (moduleType === EBulkUploadModule.INVOICE) {
          // Count all invoices per bulkFileId
          inboxCounts = await repo
            .createQueryBuilder('record')
            .select('record.bulkFileId', 'bulkFileId')
            .addSelect('COUNT(*)', 'count')
            .where('record.bulkFileId IN (:...fileIds)', { fileIds })
            .groupBy('record.bulkFileId')
            .getRawMany();
        } else if (STATUS_TYPE) {
          // Existing Expense/Sales logic
          const getStatusCounts = (status: string[]) => {
            if (!fileIds.length) return Promise.resolve([]);
            return repo!
              .createQueryBuilder('record')
              .select('record.bulkFileId', 'bulkFileId')
              .addSelect('COUNT(*)', 'count')
              .where('record.bulkFileId IN (:...fileIds)', { fileIds })
              .andWhere('record.processStatus IN (:...status)', { status })
              .groupBy('record.bulkFileId')
              .getRawMany();
          };

          [inboxCounts, reviewCounts, archiveCounts] = await Promise.all([
            getStatusCounts(STATUS_TYPE.INBOX),
            getStatusCounts(STATUS_TYPE.REVIEW),
            getStatusCounts(STATUS_TYPE.ARCHIVED),
          ]);
        }
      }

      const inboxMap = new Map(inboxCounts.map(c => [c.bulkFileId, Number(c.count)]));
      const reviewMap = new Map(reviewCounts.map(c => [c.bulkFileId, Number(c.count)]));
      const archiveMap = new Map(archiveCounts.map(c => [c.bulkFileId, Number(c.count)]));

      const s3UrlPromises = data.map(item => this.s3Service.getFilePathFromUrl(item.fileName, process.env.AWS_S3_BUCKET_NAME, 10000));
      const s3Urls = await Promise.all(s3UrlPromises);

      const result = data.map((item, index) => {
        const { fileName, ...rest } = item;
        return {
          ...rest,
          url: s3Urls[index],
          inbox: inboxMap.get(item.id) || 0,
          review: moduleType === EBulkUploadModule.INVOICE ? 0 : reviewMap.get(item.id) || 0,
          archive: moduleType === EBulkUploadModule.INVOICE ? 0 : archiveMap.get(item.id) || 0,
        };
      });

      return { data: result, totalCount };
    } catch (error) {
      throw error;
    }
  }

  async findAllList(listFileUploadDto: ListFileUploadDto) {
    const { companyId, moduleType } = listFileUploadDto;

    const condition: FindManyOptions<BulkFileUpload> = {
      where: { company: { id: companyId }, moduleType },
      select: {
        id: true,
        originalFileName: true,
        fileName: true,
        invoiceType: true,
      },
      order: {
        createdAt: 'DESC',
      },
    };

    try {
      const [data, totalCount] = await this.bulkFileUploadRepository.findAndCount(condition);
      return { data: data, totalCount };
    } catch (error) {
      throw error;
    }
  }
}

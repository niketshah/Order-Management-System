import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateOrganizationInvoiceUploadDto } from './dto/create-organization-invoice-upload.dto';
import { UpdateOrganizationInvoiceUploadDto } from './dto/update-organization-invoice-upload.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { InjectRepository } from '@nestjs/typeorm';
import { OrganizationPlanBalance } from 'src/entities/organizationPlanBalance.entity';
import { EntityManager, FindManyOptions, ILike, Repository } from 'typeorm';
import { CreditService } from 'src/credit/credit.service';
import { EAccomationOcrFileUploadModule, EExpenseProcessStatus, EInvoiceType, EInvoiceUploadModule, EPageType, ESaleProcessStatus } from 'src/common/utilities/db.utils';
import { AccomationOcrService } from 'src/accomation-ocr/accomation-ocr.service';
import { Organization } from 'src/entities/organization.entity';
import { GetAllFilesDto } from './dto/get-all-files.dto';
import { OrganizationInvoiceUpload } from 'src/entities/organizationInvoiceUpload.entity';
import { S3Service } from 'src/common/service/s3.service';
import { CommonConstants } from 'src/common/constants/common.constant';
import { Company } from 'src/entities/company.entity';
import { OrganizationInvoiceUploadHelperService } from './helper/organization-invoice-upload-helper/organization-invoice-upload-helper.service';
import { ExpenseFileUpload } from 'src/entities/expenseFileUpload.entity';
import { SaleFileUpload } from 'src/entities/saleFileUpload.entity';

@Injectable()
export class OrganizationInvoiceUploadService {
  @InjectRepository(OrganizationPlanBalance)
  organizationPlanBalanceRepository: Repository<OrganizationPlanBalance>;

  @InjectRepository(Organization)
  organizationRepository: Repository<Organization>;

  @InjectRepository(OrganizationInvoiceUpload)
  organizationInvoiceUploadRepository: Repository<OrganizationInvoiceUpload>;

  @InjectRepository(Company)
  companyRepository: Repository<Company>;

  @InjectRepository(ExpenseFileUpload)
  expenseFileUploadRepository: Repository<ExpenseFileUpload>;

  @InjectRepository(SaleFileUpload)
  saleFileUploadRepository: Repository<SaleFileUpload>;

  @Inject(CreditService)
  creditService: CreditService;

  @Inject(S3Service)
  s3Service: S3Service;

  @Inject(OrganizationInvoiceUploadHelperService)
  organizationInvoiceUploadHelperService: OrganizationInvoiceUploadHelperService;

  @Inject(AccomationOcrService)
  accomationOcrService: AccomationOcrService;

  @Inject(EntityManager)
  private readonly entityManager: EntityManager;

  async handleFile(file: Express.Multer.File, createOrganizationInvoiceUploadDto: CreateOrganizationInvoiceUploadDto, req: ExtendedRequest) {
    const { organizationId } = req.userDetails;
    if (!file) throw new BadRequestException(responseMessage.requiredField('File'));
    if (!organizationId) throw new BadRequestException(responseMessage.unauthorized());

    const organization = await this.organizationRepository.findOne({ where: { id: organizationId }, relations: { ocrProvider: true } });

    if (!organization) throw new BadRequestException(responseMessage.unauthorized());

    const { pageType, invoiceType, pageCount, fromPage, toPage } = createOrganizationInvoiceUploadDto;
    try {
      const credit = await this.creditService.getOrganizationBalance(organizationId);
      const multiPageCount = pageType === EPageType.MULTI_PAGE ? toPage - fromPage + 1 : pageCount;

      if (credit < multiPageCount) throw new ConflictException(responseMessage.sufficientBalance());

      if (pageType === EPageType.SINGLE_PAGE)
        await this.accomationOcrService.uploadSinglePageOcr(EAccomationOcrFileUploadModule.ORGANIZATION, file, organization, createOrganizationInvoiceUploadDto, req);
      else if (pageType === EPageType.MULTI_PAGE && invoiceType == EInvoiceType.MULTIPLE_INVOICE)
        await this.accomationOcrService.uploadMultiPageMultiBillOcr(EAccomationOcrFileUploadModule.ORGANIZATION, file, organization, createOrganizationInvoiceUploadDto, req);
      else if (pageType === EPageType.MULTI_PAGE && invoiceType == EInvoiceType.SINGLE_INVOICE)
        await this.accomationOcrService.uploadMultiPageSingleBillOcr(EAccomationOcrFileUploadModule.ORGANIZATION, file, organization, createOrganizationInvoiceUploadDto, req);

      await this.entityManager.query('CALL updateOrganizationCreditAvailable(?, ?)', [organizationId, multiPageCount]);
      return;
    } catch (error) {
      throw error;
    }
  }

  async findAll(getAllFilesDto: GetAllFilesDto, req: ExtendedRequest) {
    const { organizationId } = req.userDetails;
    const organization = await this.organizationRepository.findOne({ where: { id: organizationId }, relations: { ocrProvider: true } });

    if (!organization) throw new BadRequestException(responseMessage.unauthorized());
    try {
      const { page, limit, sortBy, sortOrder, search } = getAllFilesDto;

      const condition: FindManyOptions<OrganizationInvoiceUpload> = {
        where: {
          organization: { id: organization.id },
        },
        relations: { accomationOcrJob: { company: true }, createdBy: true },
        select: {
          id: true,
          fileName: true,
          fileType: true,
          createdAt: true,
          processStatus: true,
          originalFileName: true,
          createdBy: { displayName: true },
          accomationOcrJob: { jobId: true, jobStatus: true, company: { businessName: true, id: true }, saleFileUploadId: true, expenseFileUploadId: true },
        },
        order: { createdAt: 'DESC' },
        cache: false,
      };

      /** Sorting */
      if (sortBy && sortOrder) {
        const sortableColumns = ['id', 'createdAt', 'originalFileName', 'processStatus'];
        if (!sortableColumns.includes(sortBy)) throw new BadRequestException(responseMessage.invalidField('Sort Column'));
        condition.order = { [sortBy]: sortOrder };
      }

      /** Searching */
      if (search) {
        condition.where = { ...condition.where, originalFileName: ILike(`%${search}%`) };
      }
      /** Pagination */
      if (page && limit) {
        condition.skip = (+page - 1) * +limit;
        condition.take = +limit;
      }
      /** Fetch Data */
      const [data, totalCount] = await this.organizationInvoiceUploadRepository.findAndCount(condition);

      const finalData = await Promise.all(
        data.map(async item => {
          const obj = {
            ...item,
            S3BucketFileLocation: null,
            originalFileName: item?.originalFileName || null,
            fileType: item?.fileType || null,
            jobId: null,
            jobStatus: null,
            module: null,
          };
          if (item.fileName) {
            const url = await this.s3Service.getFilePathFromUrl(item.fileName, process.env.AWS_S3_BUCKET_NAME, 10000);
            obj.S3BucketFileLocation = url;
            if (item.accomationOcrJob) {
              obj.jobId = item.accomationOcrJob.jobId;
              obj.jobStatus = item.accomationOcrJob.jobStatus;
              obj.module = item.accomationOcrJob.expenseFileUploadId ? EInvoiceUploadModule.EXPENSE : item.accomationOcrJob.saleFileUploadId ? EInvoiceUploadModule.SALES : null;
            }
          }
          return obj;
        }),
      );

      return { data: finalData, totalCount };
    } catch (error) {
      throw error;
    }
  }

  async update(id: number, updateOrganizationInvoiceUploadDto: UpdateOrganizationInvoiceUploadDto, req: ExtendedRequest) {
    const { organizationId } = req.userDetails;
    const organizationInvoice = await this.organizationInvoiceUploadRepository.findOne({
      where: { id: id, organization: { id: organizationId } },
      relations: { accomationOcrJob: { accomationOcrJobResponse: true, expenseFileUpload: { expense: true }, saleFileUpload: { sale: true }, company: true }, createdBy: true },
    });
    try {
      const company = await this.companyRepository.findOne({ where: { id: updateOrganizationInvoiceUploadDto.companyId, organization: { id: organizationId } } });

      if (!organizationInvoice) throw new NotFoundException(responseMessage.notFoundMessage('Invoice'));

      if (!company) throw new NotFoundException(responseMessage.notFoundMessage('Company'));

      if (organizationInvoice.accomationOcrJob.expenseFileUpload) {
        if (!CommonConstants.EXPENSE_STATUS_TYPE.INBOX.includes(organizationInvoice.accomationOcrJob.expenseFileUpload?.expense?.processStatus ?? EExpenseProcessStatus.UPLOADED)) {
          throw new ConflictException('Cannot update review or archive expense');
        }
        await this.organizationInvoiceUploadHelperService.removeExpense(organizationInvoice.accomationOcrJob, organizationInvoice.accomationOcrJob.company);
      } else if (organizationInvoice.accomationOcrJob.saleFileUpload) {
        if (!CommonConstants.SALES_STATUS_TYPE.INBOX.includes(organizationInvoice.accomationOcrJob.saleFileUpload?.sale?.processStatus ?? ESaleProcessStatus.UPLOADED)) {
          throw new ConflictException('Cannot update review or archive sale');
        }
        await this.organizationInvoiceUploadHelperService.removeSale(organizationInvoice.accomationOcrJob, organizationInvoice.accomationOcrJob.company);
      }
      await this.organizationInvoiceUploadHelperService.insertNewEntry(organizationInvoice, company, updateOrganizationInvoiceUploadDto.module, req);
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async remove(id: number, req: ExtendedRequest) {
    const { organizationId } = req.userDetails;
    const organizationInvoice = await this.organizationInvoiceUploadRepository.findOne({
      where: { id: id, organization: { id: organizationId } },
      relations: { accomationOcrJob: { accomationOcrJobResponse: true, expenseFileUpload: { expense: true }, saleFileUpload: { sale: true }, company: true }, createdBy: true },
    });
    try {
      if (!organizationInvoice) throw new NotFoundException(responseMessage.notFoundMessage('Invoice'));

      if (organizationInvoice.accomationOcrJob.expenseFileUpload) {
        if (!CommonConstants.EXPENSE_STATUS_TYPE.INBOX.includes(organizationInvoice.accomationOcrJob.expenseFileUpload?.expense?.processStatus ?? EExpenseProcessStatus.UPLOADED)) {
          throw new ConflictException('Cannot update review or archive expense');
        }
        await this.organizationInvoiceUploadHelperService.removeExpense(organizationInvoice.accomationOcrJob, organizationInvoice.accomationOcrJob.company);
      } else if (organizationInvoice.accomationOcrJob.saleFileUpload) {
        if (!CommonConstants.SALES_STATUS_TYPE.INBOX.includes(organizationInvoice.accomationOcrJob.saleFileUpload?.sale?.processStatus ?? ESaleProcessStatus.UPLOADED)) {
          throw new ConflictException('Cannot update review or archive sale');
        }
        await this.organizationInvoiceUploadHelperService.removeSale(organizationInvoice.accomationOcrJob, organizationInvoice.accomationOcrJob.company);
      }
      await this.organizationInvoiceUploadRepository.softDelete({ id, organization: { id: organizationId } });
    } catch (error) {
      console.log(error);
      throw error;
    }
  }
}

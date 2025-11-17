import { BadRequestException, ConflictException, Injectable } from '@nestjs/common';
import { CreateOcrFileUploadDTO } from './dto/create-ocr-file-upload.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Company } from 'src/entities/company.entity';
import { FindOneOptions, Repository } from 'typeorm';
import { EAccomationOcrFileUploadModule, EAccomationOcrJobStatus, EAppName, EUserTypes } from 'src/common/utilities/db.utils';
import { S3Service } from 'src/common/service/s3.service';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { AccomationOcrJob } from 'src/entities/accomationOcrJob.entity';
import { ExpenseHelperService } from 'src/expense/helper/expense.helper.service';
import { AccomationOcrUtils } from 'src/common/utilities/accomationOcr.utils';
import { OcrProcessManuallyDto } from './dto/ocr-process-manually.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { User } from 'src/entities/user.entity';
import { SaleHelperService } from 'src/sale/helper/sale.helper.service';
import { Expense } from 'src/entities/expense.entity';
import { Sale } from 'src/entities/sale.entity';
import { BankHelperService } from 'src/bank/helper/bank.helper.service';
import { AppNameUtils } from 'src/common/utilities/appName.utils';
import { SocketUtils } from 'src/common/utilities/socket.utils';
import { SocketConstants } from 'src/common/constants/socket.constant';
import { Organization } from 'src/entities/organization.entity';
import { OrganizationInvoiceUploadHelperService } from 'src/organization-invoice-upload/helper/organization-invoice-upload-helper/organization-invoice-upload-helper.service';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { AccomationOcrJobResponse } from 'src/entities/accomationOcrJobResponse.entity';
import { ExpenseApprovalHelperService } from 'src/expense-approval/helper/expense-approval.helper.service';
import { ExpenseApproval } from 'src/entities/expenseApproval.entity';

@Injectable()
export class AccomationOcrService {
  constructor(
    private readonly s3Service: S3Service,
    private readonly expenseHelperService: ExpenseHelperService,
    private readonly saleHelperService: SaleHelperService,
    private readonly bankHelperService: BankHelperService,
    private readonly organizationInvoiceUploadHelperService: OrganizationInvoiceUploadHelperService,
    private readonly expenseApprovalHelperService: ExpenseApprovalHelperService,

    @InjectRepository(AccomationOcrJob)
    private readonly accomationOcrJobRepository: Repository<AccomationOcrJob>,

    @InjectRepository(AccomationOcrJobResponse)
    private readonly accomationOcrJobResponseRepository: Repository<AccomationOcrJobResponse>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Expense)
    private readonly expenseRepository: Repository<Expense>,

    @InjectRepository(ExpenseApproval)
    private readonly expenseApprovalRepository: Repository<ExpenseApproval>,

    @InjectRepository(Sale)
    private readonly salesRepository: Repository<Sale>,
  ) {}

  /**
   * This will be called in Socket server only
   * @param jobWebhookDto
   * @param req
   * @returns
   */
  async jobWebhook(jobWebhookDto: any, req: any) {
    /** Verify that this webhook is for our APP */
    if (req.headers['appname'] === process.env.ACCOMATION_OCR_APP_NAME) {
      /** Verify that we have received job id from req.body */
      if (jobWebhookDto.jobId) {
        /** Find job */
        const accomationOcrJob = await this.accomationOcrJobRepository.findOne({
          where: { jobId: jobWebhookDto.jobId },
          relations: { accomationOcrJobResponse: true },
        });
        if (accomationOcrJob) {
          try {
            if (!accomationOcrJob.accomationOcrJobResponse) {
              const ocrResponse = this.accomationOcrJobResponseRepository.create({
                accomationOcrJobId: accomationOcrJob.id,
                processData: JSON.stringify(jobWebhookDto.parsedData),
              });
              await this.accomationOcrJobResponseRepository.save(ocrResponse);
            }
            await this.verifyAndSaveJob(accomationOcrJob.id, 'success', jobWebhookDto.parsedData, jobWebhookDto.failure_reason, req);
            await this.sendSocketBroadcast(accomationOcrJob);
          } catch (error) {
            console.log(error);
            return;
          }
        }
      }
    }
    return;
  }

  async uploadSinglePageOcr(
    moduleName: EAccomationOcrFileUploadModule,
    file: Express.Multer.File,
    organization: Organization,
    createOcrFileUploadDTO: CreateOcrFileUploadDTO,
    req: ExtendedRequest,
    company?: Company,
  ) {
    try {
      const userId = req.userDetails.userId;
      let fileS3Path: string;
      if (company) {
        fileS3Path = `${company.userId.organizationId.name}-${company.userId.organizationId.id}/${company.businessName}-${company.id}/${moduleName}/${file.filename}`;
      } else {
        fileS3Path = `${organization.name}-${organization.id}/${moduleName}/${file.filename}`;
      }

      // Step 1: Save the ExpenseFileUpload in the first transaction
      await this.s3Service.uploadS3File(file, process.env.AWS_S3_BUCKET_NAME, fileS3Path);

      // Step 2: Save File in Respective Table
      switch (moduleName) {
        case EAccomationOcrFileUploadModule.EXPENSE:
          const { savedExpenseFileInfo, savedExpenseInfo } = await this.expenseHelperService.saveExpenseFileUpload(fileS3Path, file, createOcrFileUploadDTO, company, req);
          try {
            await this.saveAccomationOcrJob(
              file,
              organization.id,
              company.id,
              userId,
              company.organization.ocrProvider.actualValue,
              req,
              savedExpenseFileInfo.id,
              null,
              null,
              null,
            );
          } catch (error) {
            console.error(error);
            await this.expenseHelperService.setExpenseErrorStatus(savedExpenseInfo);
          }
          break;
        case EAccomationOcrFileUploadModule.SALE:
          const { savedSaleFileInfo, savedSaleInfo } = await this.saleHelperService.saveSaleFileUpload(fileS3Path, file, createOcrFileUploadDTO, company, req);
          try {
            await this.saveAccomationOcrJob(file, organization.id, company.id, userId, company.organization.ocrProvider.actualValue, req, null, savedSaleFileInfo.id, null, null);
          } catch (error) {
            console.error(error);
            await this.saleHelperService.setSaleErrorStatus(savedSaleInfo);
          }
          break;
        case EAccomationOcrFileUploadModule.ORGANIZATION:
          const { savedOrganizationFileInfo } = await this.organizationInvoiceUploadHelperService.saveOrganizationFileUpload(
            fileS3Path,
            file,
            createOcrFileUploadDTO,
            organization,
            req,
          );
          try {
            await this.saveAccomationOcrJob(
              file,
              organization.id,
              company?.id ?? undefined,
              userId,
              organization.ocrProvider.actualValue,
              req,
              null,
              null,
              savedOrganizationFileInfo.id,
              null,
            );
          } catch (error) {
            console.error(error);
            await this.organizationInvoiceUploadHelperService.setErrorStatus(savedOrganizationFileInfo);
          }
          break;
        case EAccomationOcrFileUploadModule.EXPENSE_APPROVAL:
          const { savedExpenseApprovalFileInfo, savedExpenseApprovalInfo } = await this.expenseApprovalHelperService.saveExpenseApprovalFileUpload(
            fileS3Path,
            file,
            createOcrFileUploadDTO,
            company,
            req,
          );
          try {
            await this.saveAccomationOcrJob(
              file,
              organization.id,
              company.id,
              userId,
              company.organization.ocrProvider.actualValue,
              req,
              null,
              null,
              null,
              savedExpenseApprovalFileInfo.id,
            );
          } catch (error) {
            console.error(error);
            await this.expenseApprovalHelperService.setExpenseApprovalErrorStatus(savedExpenseApprovalInfo);
          }
          break;
        default:
          break;
      }
      return;
    } catch (error) {
      throw error;
    }
  }

  async uploadMultiPageMultiBillOcr(
    moduleName: EAccomationOcrFileUploadModule,
    file: Express.Multer.File,
    organization: Organization,
    createOcrFileUploadDTO: CreateOcrFileUploadDTO,
    req: ExtendedRequest,
    company?: Company,
  ) {
    try {
      const UPLOADS_DIR = process.env.UPLOADS_DIR || 'uploads';

      const filePagesPath = await CommonUtils.splitPdfFilePages(file, createOcrFileUploadDTO.fromPage, createOcrFileUploadDTO.toPage);

      for (const fileName of filePagesPath) {
        // Step 3: Upload one by one page into S3
        const filePage = { ...file, path: `${UPLOADS_DIR}/${fileName}`, filename: fileName, originalname: fileName };
        await this.uploadSinglePageOcr(moduleName, filePage, organization, createOcrFileUploadDTO, req, company);
        CommonUtils.removeFile(filePage);
      }

      return;
    } catch (error) {
      throw error;
    }
  }

  async uploadMultiPageSingleBillOcr(
    moduleName: EAccomationOcrFileUploadModule,
    file: Express.Multer.File,
    organization: Organization,
    createOcrFileUploadDTO: CreateOcrFileUploadDTO,
    req: ExtendedRequest,
    company?: Company,
  ) {
    try {
      const trimmedFile = await CommonUtils.trimPdfFilePages(file, createOcrFileUploadDTO.fromPage, createOcrFileUploadDTO.toPage, createOcrFileUploadDTO.fromPage, undefined);

      await this.uploadSinglePageOcr(moduleName, trimmedFile, organization, createOcrFileUploadDTO, req, company);
      CommonUtils.removeFile(trimmedFile);
      return;
    } catch (error) {
      throw error;
    }
  }

  async saveAccomationOcrJob(
    file: Express.Multer.File,
    organizationId: number,
    companyId: number | undefined,
    userId: number,
    ocrVersion: string,
    req: any,
    expenseFileUploadId: number | null,
    saleFileUploadId: number | null,
    organizationInvoiceUploadId: number | null,
    expenseApprovalFileUploadId: number | null,
  ) {
    try {
      // Step 3: Fetch Ocr From Accomation
      const response = await AccomationOcrUtils.fetchOcrFromAccomation(file.path, ocrVersion, req);

      // Step 4: Save Job Id in Accomation Job Id Table
      if (response?.data?.data) {
        const newAccomationOcrJob = new AccomationOcrJob();
        newAccomationOcrJob.expenseFileUploadId = expenseFileUploadId;
        newAccomationOcrJob.organizationInvoiceUploadId = organizationInvoiceUploadId;
        newAccomationOcrJob.saleFileUploadId = saleFileUploadId;
        newAccomationOcrJob.expenseApprovalFileUploadId = expenseApprovalFileUploadId;
        newAccomationOcrJob.jobId = response.data.data;
        newAccomationOcrJob.companyId = companyId;
        newAccomationOcrJob.organizationId = organizationId;
        newAccomationOcrJob.createdBy = userId;
        newAccomationOcrJob.createdByIp = CommonUtils.getIpFromReq(req);
        await this.accomationOcrJobRepository.save(newAccomationOcrJob);

        if (AccomationOcrUtils.isAccomationOcrTest(req)) {
          await this.processManually({ jobId: response.data.data }, companyId, req);
        }
      } else {
        throw new BadRequestException('Job id not found from OCR!');
      }
    } catch (error) {
      // Step 5: Update SaleMasterData processStatus if accomation send error;
      throw error;
    }
  }

  async processManually(ocrProcessManuallyDto: OcrProcessManuallyDto, companyId: number, req: any) {
    const organizationId = req.userDetails?.organizationId;
    if (!companyId && !organizationId) throw new BadRequestException(responseMessage.requiredField('companyId'));

    const condition: FindOneOptions<AccomationOcrJob> = { where: { jobId: ocrProcessManuallyDto.jobId, organizationId: organizationId } };

    if (companyId) {
      condition.where = { ...condition.where, companyId: companyId };
    }
    /** Find job */
    const accomationOcrJob = await this.accomationOcrJobRepository.findOne(condition);

    if (!accomationOcrJob) throw new ConflictException(responseMessage.notFoundMessage('Job'));

    if (accomationOcrJob.jobStatus !== EAccomationOcrJobStatus.PROCESSING) throw new ConflictException(responseMessage.alreadyProceed('Job'));

    try {
      const response = await AccomationOcrUtils.fetchOcrJobStatus(AccomationOcrUtils.isAccomationOcrTest(req) ? 61075 : accomationOcrJob.jobId);

      if (response?.data?.data?.parsedData) {
        const ocrResponse = this.accomationOcrJobResponseRepository.create({
          accomationOcrJobId: accomationOcrJob.id,
          processData: JSON.stringify(response.data.data.parsedData),
        });
        await this.accomationOcrJobResponseRepository.save(ocrResponse);
        return await this.verifyAndSaveJob(accomationOcrJob.id, 'success', response.data.data.parsedData, response.data.data.failure_reason, req);
      } else {
        throw new ConflictException(response?.data?.message || responseMessage.notFoundMessage('Job Status response'));
      }
    } catch (error) {
      throw error;
    }
  }

  async verifyAndSaveJob(accomationOcrJobId: number, status: string, parsedData: any, failureReason: string, req: any) {
    if (!req.userDetails) {
      const userDetails = await this.userRepository.findOne({
        where: { userTypeId: { name: EUserTypes.SYSTEM } },
        relations: { organizationId: true, userTypeId: true },
        select: {
          organizationId: { id: true, name: true },
          userTypeId: { name: true },
        },
      });

      if (!userDetails) {
        throw new ConflictException(responseMessage.notFoundMessage('userDetails'));
      }

      req.userDetails = {
        userId: userDetails.id,
        userIpAddress: CommonUtils.getIpFromReq(req),
        organizationId: userDetails.organizationId.id,
        organizationName: userDetails.organizationId.name,
        userType: userDetails.userTypeId.name,
      };
    }
    const accomationOcrJob = await this.accomationOcrJobRepository.findOne({
      where: { id: accomationOcrJobId },
      relations: { company: true, accomationOcrJobResponse: true },
      cache: false,
    });
    /** Verify that this job is in processing state */
    if (accomationOcrJob?.jobStatus === EAccomationOcrJobStatus.PROCESSING) {
      /** Verify that this job ocr is processed successfully */
      if (status === 'success') {
        /** If accomationOcrJob has saleFileUploadId it means this data is for Sale Module  */
        if (accomationOcrJob.saleFileUploadId && !accomationOcrJob.organizationInvoiceUploadId) {
          await this.saleHelperService.processBillFromAccomationOcrJob(accomationOcrJob.saleFileUploadId, parsedData, false, req);
        } else if (accomationOcrJob.expenseFileUploadId && !accomationOcrJob.organizationInvoiceUploadId) {
          /** If accomationOcrJob has expenseFileUploadId it means this data is for Expense Module  */

          await this.expenseHelperService.processInvoiceFromAccomationOcrJob(accomationOcrJob.expenseFileUploadId, parsedData, false, req);
        } else if (accomationOcrJob.bankFileUploadId && !accomationOcrJob.organizationInvoiceUploadId) {
          /** If accomationOcrJob has bankFileUploadId it means this data is for Bank Module  */

          await this.bankHelperService.processTransactionFromAccomationOcrJob(accomationOcrJob.bankFileUploadId, parsedData, false, req);
        } else if (accomationOcrJob.organizationInvoiceUploadId) {
          /** If accomationOcrJob has organizationInvoiceUploadId it means this data is for organizationInvoiceUpload Module  */

          await this.organizationInvoiceUploadHelperService.processInvoiceFromOcrResponse(accomationOcrJob, parsedData, false, req);
        } else if (accomationOcrJob.expenseApprovalFileUploadId) {
          /** If accomationOcrJob has expenseApprovalFileUploadId it means this data is for expenseApproval Module  */

          await this.expenseApprovalHelperService.processInvoiceFromAccomationOcrJob(accomationOcrJob.expenseApprovalFileUploadId, parsedData, false, req);
        }

        /** Save AccomationOcrJob Entity in DB */
        await this.accomationOcrJobRepository.update({ id: accomationOcrJob.id }, { jobStatus: EAccomationOcrJobStatus.COMPLETED });

        return {
          message: responseMessage.fetchMessage('Ocr Data'),
          success: true,
        };
      } else if (status !== 'processing') {
        /** If accomationOcrJob has saleFileUploadId it means this data is for Sale Module and update error in sale module */
        if (accomationOcrJob.saleFileUploadId) {
          await this.saleHelperService.processBillFromAccomationOcrJob(accomationOcrJob.saleFileUploadId, null, true, req);
        } else if (accomationOcrJob.expenseFileUploadId) {
          /** If accomationOcrJob has expenseFileUploadId it means this data is for Expense Module and update error in expense module */

          await this.expenseHelperService.processInvoiceFromAccomationOcrJob(accomationOcrJob.expenseFileUploadId, null, true, req);
        } else if (accomationOcrJob.bankFileUploadId) {
          /** If accomationOcrJob has bankFileUploadId it means this data is for Bank Module and update error in bank module */

          await this.bankHelperService.processTransactionFromAccomationOcrJob(accomationOcrJob.bankFileUploadId, null, true, req);
        } else if (accomationOcrJob.organizationInvoiceUploadId) {
          /** If accomationOcrJob has bankFileUploadId it means this data is for Bank Module and update error in bank module */

          await this.organizationInvoiceUploadHelperService.processInvoiceFromOcrResponse(accomationOcrJob, null, true, req);
        } else if (accomationOcrJob.expenseApprovalFileUploadId) {
          /** If accomationOcrJob has expenseApprovalFileUploadId it means this data is for expenseApproval Module and update error in expenseApproval module */

          await this.expenseApprovalHelperService.processInvoiceFromAccomationOcrJob(accomationOcrJob.expenseApprovalFileUploadId, null, true, req);
        }

        /** if job ocr is not processed successfully then put our job entity is in error state*/
        accomationOcrJob.jobStatus = EAccomationOcrJobStatus.ERROR;
        accomationOcrJob.errorMsg = failureReason;

        /** Save AccomationOcrJob Entity in DB */
        await this.accomationOcrJobRepository.save(accomationOcrJob);

        throw new BadRequestException(responseMessage.errorOccurred(failureReason || 'fetching data'));
      } else {
        throw new BadRequestException(responseMessage.processing('Data'));
      }
    }
  }

  async sendSocketBroadcast(accomationOcrJob: AccomationOcrJob) {
    if (AppNameUtils.appName === EAppName.TALLY_SOCKET) {
      let moduleName = null;
      let id = null;
      if (accomationOcrJob.expenseFileUploadId) {
        moduleName = EAccomationOcrFileUploadModule.EXPENSE;
        const expenseInfo = await this.expenseRepository.findOne({ where: { expenseFileUploadId: accomationOcrJob.expenseFileUploadId }, select: { id: true } });
        if (expenseInfo) {
          id = expenseInfo.id;
        }
      } else if (accomationOcrJob.saleFileUploadId) {
        moduleName = EAccomationOcrFileUploadModule.SALE;
        const saleInfo = await this.salesRepository.findOne({ where: { saleFileUploadId: accomationOcrJob.saleFileUploadId }, select: { id: true } });
        if (saleInfo) {
          id = saleInfo.id;
        }
      } else if (accomationOcrJob.bankFileUploadId) {
        moduleName = EAccomationOcrFileUploadModule.BANK;
        id = accomationOcrJob.bankFileUploadId;
      } else if (accomationOcrJob.expenseApprovalFileUploadId) {
        moduleName = EAccomationOcrFileUploadModule.EXPENSE_APPROVAL;
        const expenseApprovalInfo = await this.expenseApprovalRepository.findOne({
          where: { expenseApprovalFileUploadId: accomationOcrJob.expenseApprovalFileUploadId },
          select: { id: true },
        });
        if (expenseApprovalInfo) {
          id = expenseApprovalInfo.id;
        }
      }
      if (moduleName && id) {
        SocketUtils.sendIoResponseToRoom(SocketUtils.getCompanyRoomId(accomationOcrJob.companyId), {
          event: SocketConstants.EVENT_TYPE.ACCOMATION_OCR_COMPLETE,
          data: {
            moduleName,
            id,
          },
          message: responseMessage.fetchMessage('Ocr'),
        });
      }
      if (accomationOcrJob.organizationId) {
        SocketUtils.sendIoResponseToRoom(SocketUtils.getOrganizationRoomId(accomationOcrJob.organizationId), {
          event: SocketConstants.EVENT_TYPE.ACCOMATION_OCR_COMPLETE,
          data: {
            moduleName: EAccomationOcrFileUploadModule.ORGANIZATION,
            id: accomationOcrJob.organizationInvoiceUploadId,
          },
          message: responseMessage.fetchMessage('Ocr'),
        });
      }
    }
  }
}

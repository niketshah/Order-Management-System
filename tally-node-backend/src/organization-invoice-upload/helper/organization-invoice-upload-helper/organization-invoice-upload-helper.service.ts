import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateOcrFileUploadDTO } from 'src/accomation-ocr/dto/create-ocr-file-upload.dto';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { EAccomationOcrJobStatus, EInvoiceUploadModule, EOrganizationProcessStatus } from 'src/common/utilities/db.utils';
import { AccomationOcrJob } from 'src/entities/accomationOcrJob.entity';
import { AccomationOcrJobResponse } from 'src/entities/accomationOcrJobResponse.entity';
import { Company } from 'src/entities/company.entity';
import { Expense } from 'src/entities/expense.entity';
import { ExpenseFileUpload } from 'src/entities/expenseFileUpload.entity';
import { Organization } from 'src/entities/organization.entity';
import { OrganizationInvoiceUpload } from 'src/entities/organizationInvoiceUpload.entity';
import { Sale } from 'src/entities/sale.entity';
import { SaleFileUpload } from 'src/entities/saleFileUpload.entity';
import { ExpenseHelperService } from 'src/expense/helper/expense.helper.service';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { SaleHelperService } from 'src/sale/helper/sale.helper.service';
import { Repository } from 'typeorm';

@Injectable()
export class OrganizationInvoiceUploadHelperService {
  @InjectRepository(OrganizationInvoiceUpload)
  organizationInvoiceUploadRepository: Repository<OrganizationInvoiceUpload>;

  @InjectRepository(Company)
  companyRepository: Repository<Company>;

  @InjectRepository(AccomationOcrJobResponse)
  accomationOcrJobResponseRepository: Repository<AccomationOcrJobResponse>;

  @InjectRepository(AccomationOcrJob)
  accomationOcrJobRepository: Repository<AccomationOcrJob>;

  @InjectRepository(Expense)
  expenseRepository: Repository<Expense>;

  @InjectRepository(ExpenseFileUpload)
  expenseFileUploadRepository: Repository<ExpenseFileUpload>;

  @InjectRepository(Sale)
  saleRepository: Repository<Sale>;

  @InjectRepository(SaleFileUpload)
  saleFileUploadRepository: Repository<SaleFileUpload>;

  @Inject(ExpenseHelperService)
  expenseHelperService: ExpenseHelperService;

  @Inject(SaleHelperService)
  saleHelperService: SaleHelperService;

  async saveOrganizationFileUpload(fileS3Path: string, file: Express.Multer.File, createOcrFileUploadDTO: CreateOcrFileUploadDTO, organization: Organization, req: any) {
    const userIpAddress = CommonUtils.getIpFromReq(req);

    const organizationInvoiceUpload = new OrganizationInvoiceUpload();
    organizationInvoiceUpload.fileName = fileS3Path;
    organizationInvoiceUpload.originalFileName = file.originalname;
    organizationInvoiceUpload.fileType = createOcrFileUploadDTO.fileType;
    organizationInvoiceUpload.pageType = createOcrFileUploadDTO.pageType;
    organizationInvoiceUpload.invoiceType = createOcrFileUploadDTO.invoiceType;
    organizationInvoiceUpload.pageCount = createOcrFileUploadDTO.pageCount;
    organizationInvoiceUpload.fromPage = createOcrFileUploadDTO.fromPage;
    organizationInvoiceUpload.toPage = createOcrFileUploadDTO.toPage;
    organizationInvoiceUpload.createdBy = req.userDetails.userId;
    organizationInvoiceUpload.createdByIp = userIpAddress;
    organizationInvoiceUpload.organization = organization;

    const savedOrganizationFileInfo = await this.organizationInvoiceUploadRepository.save(organizationInvoiceUpload);

    return { savedOrganizationFileInfo };
  }

  async setErrorStatus(organizationInvoiceUpload: OrganizationInvoiceUpload) {
    organizationInvoiceUpload.processStatus = EOrganizationProcessStatus.ERROR;
    return this.organizationInvoiceUploadRepository.save(organizationInvoiceUpload);
  }

  async processInvoiceFromOcrResponse(accomationOcrJob: AccomationOcrJob, parsedData: any, isError: boolean, req: ExtendedRequest) {
    /** File Expense by expenseFileUploadId*/
    const organizationUpload = await this.organizationInvoiceUploadRepository.findOne({
      where: { id: accomationOcrJob.organizationInvoiceUploadId, accomationOcrJob: { jobStatus: EAccomationOcrJobStatus.PROCESSING } },
      relations: { createdBy: true, accomationOcrJob: { accomationOcrJobResponse: true } },
      cache: false,
    });

    /** if we found expense then we need to update our data based on parsedData*/
    if (organizationUpload) {
      if (isError) {
        /** update processStatus to error if there is any error while fetching data from ocr */
        this.setErrorStatus(organizationUpload);
      } else if (parsedData) {
        /** Save ParsedData File Upload */

        const sellerGSTIN = parsedData?.seller_details?.seller_gst ?? null;
        const buyerGSTIN = parsedData?.buyer_details?.buyer_gst ?? null;
        const buyerCompany = buyerGSTIN
          ? await this.companyRepository.findOne({ where: { gstNumber: buyerGSTIN, organization: { id: accomationOcrJob.organizationId } } })
          : undefined;
        const sellerCompany = sellerGSTIN
          ? await this.companyRepository.findOne({ where: { gstNumber: sellerGSTIN, organization: { id: accomationOcrJob.organizationId } } })
          : undefined;
        if (buyerCompany) {
          this.insertNewEntry(organizationUpload, buyerCompany, EInvoiceUploadModule.EXPENSE, req);
        }
        if (sellerCompany && !buyerCompany) {
          this.insertNewEntry(organizationUpload, sellerCompany, EInvoiceUploadModule.SALES, req);
        }
        await this.organizationInvoiceUploadRepository.update({ id: accomationOcrJob.organizationInvoiceUploadId }, { processStatus: EOrganizationProcessStatus.COMPLETED });
      }
    }
  }

  async removeExpense(accomationOcrJob: AccomationOcrJob, company: Company) {
    try {
      if (accomationOcrJob.expenseFileUpload.expense) {
        await this.expenseRepository.softDelete({ id: accomationOcrJob.expenseFileUpload.expense.id, company });
      }
      await this.expenseFileUploadRepository.softDelete({ id: accomationOcrJob.expenseFileUploadId, company });
      await this.accomationOcrJobRepository.update({ id: accomationOcrJob.id }, { expenseFileUploadId: null, companyId: null });
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async removeSale(accomationOcrJob: AccomationOcrJob, company: Company) {
    try {
      if (accomationOcrJob.saleFileUpload.sale) {
        await this.saleRepository.softDelete({ id: accomationOcrJob.saleFileUpload.sale.id, company });
      }
      await this.saleFileUploadRepository.softDelete({ id: accomationOcrJob.saleFileUploadId, company });
      await this.accomationOcrJobRepository.update({ id: accomationOcrJob.id }, { saleFileUploadId: null, companyId: null });
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  async insertNewEntry(organizationInvoiceUpload: OrganizationInvoiceUpload, company: Company, module: EInvoiceUploadModule, req: ExtendedRequest) {
    if (module == EInvoiceUploadModule.EXPENSE) {
      const { savedExpenseFileInfo } = await this.expenseHelperService.saveExpenseFileUploadFromOrganization(organizationInvoiceUpload, company);
      await this.expenseHelperService.processInvoiceFromAccomationOcrJob(
        savedExpenseFileInfo.id,
        organizationInvoiceUpload.accomationOcrJob.accomationOcrJobResponse.processData,
        false,
        req,
      );

      await this.accomationOcrJobRepository.update({ id: organizationInvoiceUpload.accomationOcrJob.id }, { expenseFileUploadId: savedExpenseFileInfo.id, companyId: company.id });
    } else if (module === EInvoiceUploadModule.SALES) {
      const { savedSaleFileInfo } = await this.saleHelperService.saveSaleFileUploadFromOrganizationUpload(organizationInvoiceUpload, company);
      await this.saleHelperService.processBillFromAccomationOcrJob(
        savedSaleFileInfo.id,
        organizationInvoiceUpload.accomationOcrJob.accomationOcrJobResponse.processData,
        false,
        req,
      );
      await this.accomationOcrJobRepository.update({ id: organizationInvoiceUpload.accomationOcrJob.id }, { saleFileUploadId: savedSaleFileInfo.id, companyId: company.id });
    }
  }
}

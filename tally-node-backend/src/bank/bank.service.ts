import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { S3Service } from 'src/common/service/s3.service';
import { Between, ILike, In, Not, Repository } from 'typeorm';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { User } from 'src/entities/user.entity';
import { Company } from 'src/entities/company.entity';
import { CreateBankDto } from './dto/create-bank.dto';
import { Bank } from 'src/entities/bank.entity';
import { LookupMasterData } from 'src/entities/lookupMasterData.entity';
import { UpdateBankDto } from './dto/update-bank.dto';
import { EBankFileStatus, EBankFileType, EPageType, EUploadBankFile } from 'src/common/utilities/db.utils';
import { ListBankDto } from './dto/list-bank.dto';
import { UploadHistoryDto } from './dto/upload-history.dto';
import { BankFileUpload } from 'src/entities/bankFileUpload.entity';
import { BankTransaction } from 'src/entities/bank-transaction.entity';
import { UploadBankStatement } from './dto/upload-statement.dto';
import { CreditService } from 'src/credit/credit.service';
import { CommonConstants } from 'src/common/constants/common.constant';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { Organization } from 'src/entities/organization.entity';
import { AccomationOcrJob } from 'src/entities/accomationOcrJob.entity';
import { AccomationOcrUtils } from 'src/common/utilities/accomationOcr.utils';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';

@Injectable()
export class BankService {
  constructor(
    private readonly s3Service: S3Service,
    private readonly creditService: CreditService,

    @InjectRepository(Bank)
    private readonly bankRepository: Repository<Bank>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,

    @InjectRepository(Organization)
    private readonly organizationRepository: Repository<Organization>,

    @InjectRepository(LookupMasterData)
    private readonly lookupMasterDataRepository: Repository<LookupMasterData>,

    @InjectRepository(BankFileUpload)
    private readonly bankFileUploadRepository: Repository<BankFileUpload>,

    @InjectRepository(BankTransaction)
    private readonly bankTransactionRepository: Repository<BankTransaction>,

    @InjectRepository(AccomationOcrJob)
    private readonly accomationOcrJobJobRepository: Repository<AccomationOcrJob>,
  ) {}

  // ----- Manage Bank -----

  // Add Bank
  async createBank(createBankDto: CreateBankDto, req: any): Promise<Bank> {
    try {
      const userId = req.userDetails.userId;
      const { bankId, companyId, bankLedger, bankLedgerGUID, ...ledgerData } = createBankDto;

      const user = await this.userRepository.findOne({ where: { id: userId } });
      if (!user) throw new NotFoundException(responseMessage.notFoundMessage('User'));

      const bank = await this.lookupMasterDataRepository.findOne({ where: { id: bankId } });
      if (!bank) throw new NotFoundException(responseMessage.notFoundMessage('Bank'));

      const existingAcc = await this.bankRepository.findOne({ where: { bank: { id: bankId }, accountNumber: ledgerData.accountNumber } });
      if (existingAcc) throw new ConflictException(responseMessage.alreadyExists('Account Number'));

      const company = await this.companyRepository.findOne({ where: { id: companyId } });
      if (!company) throw new NotFoundException(responseMessage.notFoundMessage('Company'));

      const newBank = new Bank();
      Object.assign(newBank, ledgerData);
      newBank.bank = bank;
      newBank.company = company;
      newBank.createdBy = req.userDetails.userId;
      newBank.bankLedger = bankLedger;
      newBank.bankLedgerGUID = bankLedgerGUID;
      if (req.userDetails.userIpAddress) newBank.createdByIp = req.userDetails.userIpAddress;

      const createNewBank = await this.bankRepository.save(newBank);
      return createNewBank;
    } catch (error) {
      throw error;
    }
  }

  //  Get All Bank
  async findAllBank(listBankDto: ListBankDto) {
    try {
      const {
        page,
        limit,
        sortBy = 'createdAt',
        sortOrder = 'DESC',
        companyId,
        searchBank,
        searchBankLedgerGUID,
        searchCompany,
        searchAccountNumber,
        searchAccountName,
        isArchive,
      } = listBankDto;

      // Base query condition
      const condition: any = {
        cache: false,
        where: {},
        relations: { bank: true, company: true, createdByUser: true },
        select: {
          company: {
            businessName: true,
          },
          createdByUser: {
            displayName: true,
          },
        },
        withDeleted: isArchive ? true : false,
      };

      // Set sorting condition
      const sortableColumns = ['accountName', 'accountNumber', 'createdAt', 'companyId', 'bankId'];
      if (sortBy && sortOrder) {
        if (!sortableColumns.includes(sortBy)) throw new BadRequestException(responseMessage.invalidField('Sort Column'));
        // Handle sorting by related entities
        if (sortBy === 'companyId') {
          condition.order = { company: { id: sortOrder } }; // Adjusted for company ID sorting
        } else if (sortBy === 'bankId') {
          condition.order = { bank: { id: sortOrder } }; // Adjusted for bank ID sorting
        } else {
          condition.order = { [sortBy]: sortOrder };
        }
      }

      // Dynamic filters based on search fields
      const whereConditions: any = {
        company: { id: +companyId }, // Company filter from request
      };

      if (searchCompany) {
        whereConditions.company = { ...whereConditions.company, businessName: ILike(`%${searchCompany}%`) };
      }
      if (searchBank) {
        whereConditions.bank = { ...whereConditions.bank, displayName: ILike(`%${searchBank}%`) };
      }
      if (searchBankLedgerGUID) {
        whereConditions.bankLedgerGUID = searchBankLedgerGUID;
      }
      if (searchAccountNumber) {
        whereConditions.accountNumber = ILike(`%${searchAccountNumber}%`);
      }
      if (searchAccountName) {
        whereConditions.accountName = ILike(`%${searchAccountName}%`);
      }

      // Attach filters to the main condition
      condition.where = whereConditions;

      // Pagination
      if (page && limit) {
        condition.skip = (+page - 1) * +limit;
        condition.take = +limit;
      }
      // Query with filters and pagination
      const [data, totalCount] = await this.bankRepository.findAndCount(condition);
      const bankIds = data.map(bank => bank.id);
      let result = [];
      if (bankIds.length) {
        const counts = await this.bankFileUploadRepository
          .createQueryBuilder('file')
          .leftJoin('file.transactions', 'transaction')
          .select('file.bankId', 'bankId')
          .addSelect(`COUNT(CASE WHEN transaction.processStatus IN (:...inboxStatuses) THEN transaction.id ELSE NULL END)`, 'inboxCount')
          .addSelect(`COUNT(CASE WHEN transaction.processStatus IN (:...reviewStatuses) THEN transaction.id ELSE NULL END)`, 'reviewCount')
          .where('file.bankId IN (:...bankIds)', { bankIds })
          .setParameters({
            inboxStatuses: CommonConstants.BANK_STATUS_TYPE.INBOX,
            reviewStatuses: CommonConstants.BANK_STATUS_TYPE.REVIEW,
          })
          .groupBy('file.bankId')
          .getRawMany();

        // Map counts to bank data
        result = data.map(bank => {
          const matchingCount = counts.find(count => count.bankId === bank.id);

          return {
            ...bank,
            inboxCount: parseInt(matchingCount?.inboxCount, 10) || 0,
            reviewCount: parseInt(matchingCount?.reviewCount, 10) || 0,
          };
        });
      }
      return { data: result, totalCount };
    } catch (error) {
      throw error;
    }
  }

  //  update bank
  async updateBank(id: number, updateBanDto: UpdateBankDto, req: any) {
    try {
      const { bankLedger, bankLedgerGUID, accountName, accountNumber, companyId, bankId } = updateBanDto;
      const updateBank = await this.bankRepository.findOne({ where: { id }, relations: { bank: true } });

      const userId = req.userDetails.userId;
      const user = await this.userRepository.findOne({ where: { id: userId } });
      if (!user) throw new NotFoundException(responseMessage.notFoundMessage('User'));

      const bank = await this.lookupMasterDataRepository.findOne({ where: { id: bankId } });
      if (!bank) throw new NotFoundException(responseMessage.notFoundMessage('Bank'));

      const company = await this.companyRepository.findOne({ where: { id: companyId } });
      if (!company) throw new NotFoundException(responseMessage.notFoundMessage('Company'));

      updateBank.updatedBy = req.userDetails.userId;
      if (req.userDetails.userIpAddress) updateBank.updatedByIp = req.userDetails.userIpAddress;
      updateBank.bank = bank;
      updateBank.accountNumber = accountNumber;
      updateBank.bankLedger = bankLedger;
      updateBank.bankLedgerGUID = bankLedgerGUID;
      updateBank.accountName = accountName;

      const updatedBankLedger = await this.bankRepository.save(updateBank);
      return updatedBankLedger;
    } catch (error) {
      throw error;
    }
  }

  //  Delete Bank
  async deleteBank(id: number): Promise<void> {
    try {
      const uploadFiles = await this.bankFileUploadRepository.findBy({
        bank: { id },
      });

      const ids = uploadFiles.map(file => file.id);
      await Promise.all([
        this.bankTransactionRepository.softDelete({
          bankFile: In(ids),
          processStatus: Not(In(CommonConstants.BANK_STATUS_TYPE.ARCHIVED)),
        }),
        this.bankFileUploadRepository.softDelete({ id: In(ids) }),
        this.bankRepository.softDelete({ id }),
      ]);
      return;
    } catch (error) {
      throw error;
    }
  }

  // Upload History
  async findAllBankUpload(uploadHistoryDto: UploadHistoryDto, req: ExtendedRequest) {
    try {
      const { page = 1, limit = 10, bankId, fromDate, toDate, fileName, sortBy = 'createdAt', sortOrder = 'DESC', type, isArchive } = uploadHistoryDto;

      // Validate sort column
      const sortableColumns = ['createdAt'];
      if (sortBy && !sortableColumns.includes(sortBy)) {
        throw new BadRequestException(responseMessage.invalidField('Sort Column'));
      }

      // Validate date range
      if (fromDate && toDate) {
        const from = new Date(fromDate);
        const to = new Date(toDate);
        if (isNaN(from.getTime()) || isNaN(to.getTime())) {
          throw new BadRequestException('Invalid date format');
        }
      }

      const qb = this.bankFileUploadRepository
        .createQueryBuilder('bankFile')
        .leftJoinAndSelect('bankFile.createdBy', 'createdBy')
        .leftJoinAndSelect('bankFile.accomationOcrJob', 'accomationOcrJob')
        .where('bankFile.bankId = :bankId', { bankId })
        .select([
          'bankFile.id',
          'bankFile.originalFileName',
          'bankFile.fileName',
          'bankFile.fromDate',
          'bankFile.toDate',
          'bankFile.uploadStatus',
          'bankFile.createdAt',
          'bankFile.deletedAt',
          'createdBy.displayName',
          'accomationOcrJob.jobId',
          'accomationOcrJob.jobStatus',
        ])
        .orderBy(`bankFile.${sortBy}`, sortOrder as 'ASC' | 'DESC');

      if (req.userDetails.userId === 50) {
        /** this is temporary and only for debug external 2 ocr response */
        qb.leftJoinAndSelect('accomationOcrJob.accomationOcrJobResponse', 'accomationOcrJobResponse');
      }

      if (isArchive) {
        qb.withDeleted();
      }

      if (fileName) {
        qb.andWhere('bankFile.fileName ILIKE :fileName', { fileName: `%${fileName}%` });
      }

      if (fromDate && toDate) {
        qb.andWhere('bankFile.createdAt BETWEEN :from AND :to', { from: fromDate, to: toDate });
      }

      if (type) {
        qb.andWhere('bankFile.uploadStatus = :type', { type });
      }

      qb.skip((page - 1) * limit).take(limit);

      const [finalData, totalCount] = await qb.getManyAndCount();

      // Preload counts in one grouped query
      const fileIds = finalData.map(f => f.id);
      const counts = fileIds.length
        ? await this.bankTransactionRepository
            .createQueryBuilder('txn')
            .select('txn.bankFileId', 'bankFileId')
            .addSelect(`SUM(CASE WHEN txn.processStatus IN (:...inbox) THEN 1 ELSE 0 END)`, 'countInbox')
            .addSelect(`SUM(CASE WHEN txn.processStatus IN (:...review) THEN 1 ELSE 0 END)`, 'countReview')
            .addSelect(`SUM(CASE WHEN txn.processStatus IN (:...archived) THEN 1 ELSE 0 END)`, 'countArchive')
            .where('txn.bankFileId IN (:...ids)', { ids: fileIds })
            .setParameters({
              inbox: CommonConstants.BANK_STATUS_TYPE.INBOX,
              review: CommonConstants.BANK_STATUS_TYPE.REVIEW,
              archived: CommonConstants.BANK_STATUS_TYPE.ARCHIVED,
            })
            .groupBy('txn.bankFileId')
            .getRawMany()
        : [];

      const countMap = counts.reduce(
        (acc, row) => {
          acc[row.bankFileId] = {
            countInbox: +row.countInbox,
            countReview: +row.countReview,
            countArchive: +row.countArchive,
          };
          return acc;
        },
        {} as Record<number, any>,
      );

      // Fetch S3 URLs in parallel
      const data = await Promise.all(
        finalData.map(async item => {
          const url = item.fileName ? await this.s3Service.getFilePathFromUrl(item.fileName, process.env.AWS_BANK_FILE_BUCKET, 10000) : '';

          return {
            ...item,
            countInbox: +countMap[item.id]?.countInbox || 0,
            countReview: +countMap[item.id]?.countReview || 0,
            countArchive: +countMap[item.id]?.countArchive || 0,
            S3BucketFileLocation: url,
            jobId: item.accomationOcrJob?.jobId,
            jobStatus: item.accomationOcrJob?.jobStatus,
            processData: item.accomationOcrJob?.accomationOcrJobResponse?.processData,
            accomationOcrJob: undefined,
          };
        }),
      );

      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  //  Find Bank By Id
  async findBankById(id: number): Promise<Bank> {
    try {
      const getBank = await this.bankRepository.findOne({ where: { id }, relations: { bank: true } });
      if (!getBank) throw new NotFoundException(responseMessage.notFoundMessage('Bank'));

      return getBank;
    } catch (error) {
      throw error;
    }
  }

  // Upload Statement
  async handleFile(file: Express.Multer.File, uploadBankStatement: UploadBankStatement, req: ExtendedRequest) {
    if (!file) throw new BadRequestException(responseMessage.requiredField('File'));

    if (file.originalname.includes('#')) file.originalname = file.originalname.split('#').join('_');

    try {
      const userId = req.userDetails.userId;
      const organizationId = req.userDetails.organizationId;

      const { bankId, fromDate, toDate, companyId, fromPage, headerPageNo, toPage, pageType, filePassword } = uploadBankStatement;
      const credit = await this.creditService.getBalance(req, +companyId);

      if (+credit <= 0) throw new ConflictException(responseMessage.sufficientBalance());

      const [user, bank, company, organization] = await Promise.all([
        this.userRepository.findOne({ where: { id: userId } }),
        this.bankRepository.findOne({ where: { id: +bankId }, relations: { company: true } }),
        this.companyRepository.findOne({ where: { id: +companyId } }),
        this.organizationRepository.findOne({
          where: { id: +organizationId },
          select: { bankOcrProvider: { actualValue: true } },
          relations: { bankOcrProvider: true },
        }),
      ]);

      if (!user) throw new NotFoundException(responseMessage.notFoundMessage('User'));
      if (!bank) throw new NotFoundException(responseMessage.notFoundMessage('Bank'));
      if (!company) throw new NotFoundException(responseMessage.notFoundMessage('Company'));
      if (!organization) throw new NotFoundException(responseMessage.notFoundMessage('Organization'));

      /** Trim/decrypt page if pdf is multi page */
      let trimmedFile: Express.Multer.File | null = null;
      if (pageType === EPageType.MULTI_PAGE) {
        trimmedFile = await CommonUtils.trimPdfFilePages(file, +fromPage, +toPage, +headerPageNo, filePassword ?? undefined);
      }

      /** Prepare file Name and File path */
      const originalName = file.originalname;
      const extension = originalName.split('.').pop().toLowerCase(); // Get the file extension
      const baseName = originalName.substring(0, originalName.lastIndexOf('.')); // Get the base name without extension
      const sanitizedBaseName = baseName.replace(/[#\s]/g, '_');
      const folder = extension == 'pdf' ? 'files/' : 'xls-2/';

      /** Save bank file upload in db */
      const newBankFileUpload = new BankFileUpload();
      newBankFileUpload.bank = bank;
      newBankFileUpload.company = company;
      newBankFileUpload.fromDate = fromDate;
      newBankFileUpload.toDate = toDate;
      newBankFileUpload.createdBy = user;
      if (extension === 'pdf') {
        newBankFileUpload.fileType = EBankFileType.PDF;
      } else {
        newBankFileUpload.fileType = EBankFileType.XLS;
      }
      if (req.userDetails.userIpAddress) newBankFileUpload.createdByIp = req.userDetails.userIpAddress;
      const createdNewBankFileUpload = await this.bankFileUploadRepository.save(newBankFileUpload);

      /** Create s3 file name with createdNewBankFileUpload id, companyId and createdBy Id */
      const newFileName = `${folder}${sanitizedBaseName}F#${createdNewBankFileUpload.id}F#_B#${companyId}B#_C#${userId}C#.${extension}`;

      /** Again save/update file upload in db with lambdaprocess and fileName*/
      createdNewBankFileUpload.fileName = newFileName;
      createdNewBankFileUpload.originalFileName = originalName;
      createdNewBankFileUpload.lamdaProcess = 1;

      await this.bankFileUploadRepository.save(createdNewBankFileUpload);

      /** Upload file on s3 to trigger lambda */
      await this.s3Service.uploadS3File(trimmedFile || file, process.env.AWS_BANK_FILE_BUCKET, newFileName);

      if (extension == 'pdf') {
        await this.saveAccomationOcrJob(trimmedFile || file, organizationId, +companyId, userId, organization.bankOcrProvider.actualValue, req, createdNewBankFileUpload.id);
      }

      if (trimmedFile) CommonUtils.removeFile(trimmedFile);
      return createdNewBankFileUpload;
    } catch (error) {
      throw error;
    } finally {
    }
  }

  async saveAccomationOcrJob(file: Express.Multer.File, organizationId: number, companyId: number, userId: number, ocrVersion: string, req: any, bankFileUploadId: number) {
    try {
      // Step 3: Fetch Ocr From Accomation
      const response = await AccomationOcrUtils.fetchBankOcrFromAccomation(file.path, ocrVersion, req);

      // Step 4: Save Job Id in Accomation Job Id Table
      if (response?.data?.data) {
        const newAccomationOcrJob = new AccomationOcrJob();
        newAccomationOcrJob.bankFileUploadId = bankFileUploadId;
        newAccomationOcrJob.jobId = response.data.data;
        newAccomationOcrJob.companyId = companyId;
        newAccomationOcrJob.organizationId = organizationId;
        newAccomationOcrJob.createdBy = userId;
        newAccomationOcrJob.createdByIp = CommonUtils.getIpFromReq(req);
        await this.accomationOcrJobJobRepository.save(newAccomationOcrJob);
      } else {
        throw new BadRequestException('Job id not found from OCR!');
      }
    } catch (error) {
      await this.bankFileUploadRepository.update({ id: bankFileUploadId }, { uploadStatus: EUploadBankFile.ERROR });
      // Step 5: Update SaleMasterData processStatus if accomation send error;
      throw error;
    }
  }

  async deleteBankUpload(transactionId: number) {
    try {
      await Promise.all([
        this.bankFileUploadRepository.softDelete({ id: transactionId }),
        this.bankTransactionRepository
          .createQueryBuilder()
          .softDelete()
          .where('bankFileId = :transactionId', { transactionId })
          .andWhere('processStatus != :archivedStatus', { archivedStatus: EBankFileStatus.ARCHIVED })
          .execute(),
      ]);
    } catch (err) {
      throw err;
    }
  }
}

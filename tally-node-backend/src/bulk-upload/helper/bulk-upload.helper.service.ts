import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateBulkUploadDto } from '../dto/create-bulk-upload.dto';
import { EBulkUploadModule } from 'src/common/utilities/db.utils';
import { Company } from 'src/entities/company.entity';
import { S3Service } from 'src/common/service/s3.service';
import { BulkFileUpload } from 'src/entities/bulkFileUpload.entity';
import { DataSource, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { User } from 'src/entities/user.entity';
import { BulkFileHeaderMapper } from 'src/entities/bulkFileHeaderMapper.entity';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import * as AWS from 'aws-sdk';

@Injectable()
export class BulkUploadHelperService {
  @Inject(DataSource)
  dataSource: DataSource;

  @Inject(S3Service)
  s3Service: S3Service;

  @InjectRepository(BulkFileUpload)
  bulkFileUploadRepository: Repository<BulkFileUpload>;

  @InjectRepository(BulkFileHeaderMapper)
  bulkFileHeaderMapperRepository: Repository<BulkFileHeaderMapper>;

  @InjectRepository(User)
  userRepository: Repository<User>;

  async saveFileAndCreateUpload(file: Express.Multer.File, createBulkUploadDto: CreateBulkUploadDto, company: Company, req: ExtendedRequest) {
    const { module } = createBulkUploadDto;
    try {
      const moduleName =
        module === EBulkUploadModule.EXPENSE ? 'expense' : module === EBulkUploadModule.SALES ? 'sale' : module === EBulkUploadModule.INVOICE ? 'invoice' : undefined;

      const fileS3Path = `${company.userId.organizationId.name}-${company.userId.organizationId.id}/${company.businessName}-${company.id}/${moduleName}/${file.filename}`;

      await this.s3Service.uploadS3File(file, process.env.AWS_S3_BUCKET_NAME, fileS3Path);

      await this.CreateBulkUpload(req, company, file, fileS3Path, createBulkUploadDto);
    } catch (error) {
      throw error;
    }
  }

  async CreateBulkUpload(req: ExtendedRequest, company: Company, file: Express.Multer.File, fileS3Path: string, createBulkUploadDto: CreateBulkUploadDto) {
    const { userId } = req.userDetails;
    const userIpAddress = CommonUtils.getIpFromReq(req);
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();

    await queryRunner.startTransaction();
    try {
      const user = await this.userRepository.findOne({ where: { id: userId } });
      if (!user) {
        throw new NotFoundException(responseMessage.notFoundMessage('User'));
      }
      const mappedId = createBulkUploadDto.id ? +createBulkUploadDto.id : null;
      let mappedFile: BulkFileHeaderMapper;
      if (mappedId) {
        mappedFile = await this.bulkFileHeaderMapperRepository.findOne({ where: { id: +createBulkUploadDto.id } });
      }
      if (mappedId && !mappedFile) {
        throw new NotFoundException(responseMessage.notFoundMessage('Mapped File'));
      }
      if (!mappedId) {
        const bulkMapper = new BulkFileHeaderMapper();
        Object.assign(bulkMapper, createBulkUploadDto);
        bulkMapper.createdBy = user;
        bulkMapper.invoiceType = createBulkUploadDto.invoiceType;
        bulkMapper.createdByIp = userIpAddress;
        bulkMapper.company = company;
        bulkMapper.moduleType = createBulkUploadDto.module;
        bulkMapper.headers = CommonUtils.flatHeaders(createBulkUploadDto.headers);
        mappedFile = await queryRunner.manager.save(BulkFileHeaderMapper, bulkMapper);
      } else {
        const { module, ...rest } = createBulkUploadDto;
        this.setMapperNull(mappedFile);
        Object.assign(mappedFile, rest);
        mappedFile.updatedBy = user;
        mappedFile.invoiceType = createBulkUploadDto.invoiceType;
        mappedFile.updatedByIp = userIpAddress;
        mappedFile.moduleType = createBulkUploadDto.module;
        mappedFile.headers = CommonUtils.flatHeaders(createBulkUploadDto.headers);
        await queryRunner.manager.update(BulkFileHeaderMapper, { id: mappedFile.id }, mappedFile);
      }

      const bulkUpload = new BulkFileUpload();
      bulkUpload.createdBy = user;
      bulkUpload.createdByIp = userIpAddress;
      bulkUpload.company = company;
      bulkUpload.originalFileName = file.originalname;
      bulkUpload.fileName = fileS3Path;
      bulkUpload.invoiceType = createBulkUploadDto.invoiceType;
      bulkUpload.moduleType = createBulkUploadDto.module;
      bulkUpload.mapper = mappedFile;

      const uploadedFile = await queryRunner.manager.save(BulkFileUpload, bulkUpload);

      const lambdaPayload = {
        id: uploadedFile.id,
      };

      const lambdaParams = {
        FunctionName: process.env.AWS_LAMBDA_FUNCTION_NAME,
        InvocationType: 'Event',
        Payload: JSON.stringify(lambdaPayload),
      };

      const lambda = new AWS.Lambda();

      await lambda.invoke(lambdaParams).promise();

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  setMapperNull(mappedFile: BulkFileHeaderMapper) {
    mappedFile.CGSTAmount = null;
    mappedFile.CGSTRate = null;
    mappedFile.GSTIN = null;
    mappedFile.IGSTAmount = null;
    mappedFile.IGSTRate = null;
    mappedFile.SGSTAmount = null;
    mappedFile.SGSTRate = null;
    mappedFile.amount = null;
    mappedFile.branchName = null;
    mappedFile.consigneeName = null;
    mappedFile.destinationRH = null;
    mappedFile.discount = null;
    mappedFile.dispatchDocNo = null;
    mappedFile.dispatchRH = null;
    mappedFile.dispatchThru = null;
    mappedFile.freightDiscount = null;
    mappedFile.hsnCode = null;
    mappedFile.invoiceDate = null;
    mappedFile.invoiceNumber = null;
    mappedFile.itemName = null;
    mappedFile.launchDiscount = null;
    mappedFile.partyName = null;
    mappedFile.quantity = null;
    mappedFile.rate = null;
    mappedFile.total = null;
    mappedFile.transporterName = null;
    mappedFile.vehicleNumber = null;
    mappedFile.srNo = null;
    mappedFile.contact = null;
    mappedFile.email = null;
    mappedFile.pan = null;
    mappedFile.contact = null;
    mappedFile.address1 = null;
    mappedFile.address2 = null;
    mappedFile.city = null;
    mappedFile.state = null;
    mappedFile.pinCode = null;
    mappedFile.consigneeAddress1 = null;
    mappedFile.consigneeAddress2 = null;
    mappedFile.consigneeCity = null;
    mappedFile.consigneeState = null;
    mappedFile.consigneePinCode = null;
    mappedFile.consigneePan = null;
    mappedFile.consigneeEmail = null;
    mappedFile.consigneeContact = null;
    mappedFile.consigneeGSTIN = null;
  }
}

import { BadRequestException, Injectable } from '@nestjs/common';
import { FileUploadDto, GetFileBySignedUrlDto } from './dto/file-upload-dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Files } from 'src/entities/file.entity';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { Company } from 'src/entities/company.entity';
import { extname } from 'path';
import axios from 'axios';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { EFileUploadModule } from 'src/common/utilities/db.utils';
import { S3Service } from 'src/common/service/s3.service';

@Injectable()
export class FileService {
  constructor(
    private dataSource: DataSource,
    private readonly s3Service: S3Service,

    @InjectRepository(Files)
    private readonly fileRepository: Repository<Files>,

    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
  ) {}

  async uploadFile(file: Express.Multer.File, fileUploadDto: FileUploadDto, req: any) {
    if (!file) throw new BadRequestException(responseMessage.requiredField('File'));
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      let oldFile;
      let filePath;
      switch (fileUploadDto.moduleName) {
        case EFileUploadModule.COMPANY:
          oldFile = await this.companyRepository.findOne({ where: { [fileUploadDto.fieldName]: Not(IsNull()) }, select: { [fileUploadDto.fieldName]: true } });
          filePath = `${req.userDetails.organizationName}/${fileUploadDto.moduleName}/${file.filename}`;
          break;
        default:
          filePath = `${req.userDetails.organizationName}/${req.userDetails.companyName}/${fileUploadDto.moduleName}/${file.filename}`;
          break;
      }

      const newFile = new Files();
      newFile.fileName = file.filename;
      newFile.originalFileName = file.originalname;
      newFile.mimetype = file.mimetype;
      newFile.filePath = filePath;
      newFile.fileExtension = extname(file.originalname);
      newFile.fileSize = file.size;
      newFile.moduleName = fileUploadDto.moduleName;
      newFile.refId = fileUploadDto.refId;
      newFile.createdBy = req.userDetails.userId;
      newFile.createdByIp = req.userDetails.userIpAddress;

      try {
        await queryRunner.startTransaction();

        const promises = [];
        promises.push(this.fileRepository.save(newFile));
        promises.push(this.s3Service.uploadS3File(file, process.env.AWS_S3_BUCKET_NAME, filePath));
        if (oldFile) {
          promises.push(this.fileRepository.softDelete({ id: oldFile[fileUploadDto.fieldName] }));
        }
        const [savedFile] = await Promise.all(promises);
        switch (fileUploadDto.moduleName) {
          case EFileUploadModule.COMPANY:
            await this.companyRepository.update(
              { id: fileUploadDto.refId },
              { [fileUploadDto.fieldName]: savedFile.id, updatedBy: req.userDetails.userId, updatedByIp: req.userDetails.userIpAddress },
            );
            break;
          default:
            break;
        }
        await queryRunner.commitTransaction();
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw error;
      }
    } catch (error) {
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async getFileBySignedUrl(getFileBySignedUrlDto: GetFileBySignedUrlDto) {
    try {
      return axios.get(getFileBySignedUrlDto.signedUrl, { responseType: 'arraybuffer' });
    } catch (error) {
      throw error;
    }
  }
}

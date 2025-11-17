import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateTallyXmlDto } from './dto/create-tally-xml.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { extname } from 'path';
import { FindManyOptions, Repository } from 'typeorm';
import { S3Service } from 'src/common/service/s3.service';
import { TallyXml } from 'src/entities/tallyXml.entity';
import { SocketConstants } from 'src/common/constants/socket.constant';
import { ListXmlUploadHistoryDto } from './dto/list-xml-upload-history';

@Injectable()
export class TallyXmlService {
  constructor(
    private readonly S3Service: S3Service,

    @InjectRepository(TallyXml)
    private readonly tallyXmlRepository: Repository<TallyXml>,
  ) {}

  async create(file: Express.Multer.File, createTallyXmlDto: CreateTallyXmlDto) {
    if (!file) throw new BadRequestException(responseMessage.requiredField('file'));

    const fileExtension = extname(file.filename);

    if ('.xml' !== fileExtension?.toLowerCase()) {
      throw new BadRequestException(responseMessage.requiredField('Xml file'));
    }

    const filePath = `${createTallyXmlDto.xmlType}_${file.filename}`;
    await this.S3Service.uploadS3File(file, process.env.AWS_XML_BUCKET, filePath);

    let tallyXmlInfo = await this.tallyXmlRepository.findOne({ where: { xmlType: createTallyXmlDto.xmlType } });

    if (tallyXmlInfo) {
      await this.S3Service.deleteS3File(process.env.AWS_XML_BUCKET, tallyXmlInfo.filePath);
    } else {
      tallyXmlInfo = new TallyXml();
    }

    tallyXmlInfo.xmlType = createTallyXmlDto.xmlType;
    tallyXmlInfo.filePath = filePath;

    await this.tallyXmlRepository.save(tallyXmlInfo);

    return;
  }

  async getXmlFileType() {
    const fileType = Object.entries(SocketConstants.XML_FILE_TYPE).map(([key, value]) => ({ key, value }));
    return fileType;
  }

  async xmlUploadHistory(listXmlUploadHistoryDto: ListXmlUploadHistoryDto) {
    try {
      const { page, limit } = listXmlUploadHistoryDto;
      const condition: FindManyOptions<TallyXml> = {
        cache: false,
      };

      if (page && limit) {
        condition.skip = (+page - 1) * +limit;
        condition.take = +limit;
      }

      const [data, totalCount] = await this.tallyXmlRepository.findAndCount(condition);

      const updatedData = await Promise.all(
        data.map(async item => {
          const signedUrl = await this.S3Service.getFilePathFromUrl(item.filePath, process.env.AWS_XML_BUCKET, 3600);
          return {
            ...item,
            signedUrl,
          };
        }),
      );

      return { data: updatedData, totalCount };
    } catch (error) {
      throw error;
    }
  }
}

import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { OrderStockMaster } from 'src/entities/orderStockMaster.entity';
import { FindOptionsWhere, Like, Repository } from 'typeorm';
import { CreateOrderStockMasterDTO } from './dto/create-order-stock-master.dto';
import { UpdateOrderStockMasterDTO } from './dto/update-order-stock-master.dto';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { S3Service } from 'src/common/service/s3.service';
import { GetAllOrderStockMasterDto } from './dto/get-all-order-stock-master.dto';

@Injectable()
export class OrderStockMasterService {
  constructor(
    private readonly s3Service: S3Service,

    @InjectRepository(OrderStockMaster)
    private readonly orderStockMasterRepository: Repository<OrderStockMaster>,
  ) {}

  async findAll(getAllOrderStockMasterDto: GetAllOrderStockMasterDto) {
    const { companyId, limit, page, searchName, sortBy, sortOrder } = getAllOrderStockMasterDto;

    const queryBuilder = this.orderStockMasterRepository
      .createQueryBuilder('osm')
      .where('osm.companyId = :companyId', { companyId: companyId })
      .leftJoin('osm.createdByUser', 'createdByUser')
      .leftJoin('osm.updatedByUser', 'updatedByUser')
      .select([
        'osm.id',
        'osm.name',
        'osm.guid',
        'osm.unit',
        'osm.rate',
        'osm.qty',
        'osm.assets',
        'createdByUser.displayName',
        'updatedByUser.displayName',
        'osm.createdAt',
        'osm.updatedAt',
      ]);

    if (searchName) {
      queryBuilder.andWhere('osm.name LIKE :searchName', { searchName: `%${searchName}%` });
    }

    const sortableColumns = ['name', 'createdAt'];

    if (sortableColumns.includes(sortBy)) {
      queryBuilder.orderBy(`osm.${sortBy}`, sortOrder);
    } else {
      // Default sorting if column is not recognized
      queryBuilder.orderBy('osm.id', 'DESC');
    }

    // Pagination
    if (page && limit) {
      queryBuilder.skip((+page - 1) * +limit).take(+limit);
    }

    const [orderStockMasters, totalCount] = await queryBuilder.getManyAndCount();

    const data = await Promise.all(
      orderStockMasters.map(async item => {
        const assetsUrls = await Promise.all(
          item.assets.map(async file => {
            const url = await this.s3Service.getFilePathFromUrl(file, process.env.AWS_S3_BUCKET_NAME, 10000);
            return url;
          }),
        );
        return { ...item, assetsUrls };
      }),
    );

    return { data, totalCount };
  }

  async findOne(companyId: number, id: number) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
    const rec = await this.orderStockMasterRepository.findOne({ where: { id, companyId } });
    if (!rec) throw new NotFoundException(responseMessage.notFoundMessage('Order stock master'));
    const assetsUrls = await Promise.all(
      rec.assets.map(async file => {
        const url = await this.s3Service.getFilePathFromUrl(file, process.env.AWS_S3_BUCKET_NAME, 10000);
        return url;
      }),
    );
    return { ...rec, assetsUrls };
  }

  async create(files: Express.Multer.File[], createOrderStockMasterDTO: CreateOrderStockMasterDTO, req: ExtendedRequest) {
    const promises = [];
    const assets = [];
    if (files.length) {
      files.forEach(file => {
        const fileS3Path = `${req.userDetails.organizationName}-${req.userDetails.organizationId}/${req.userDetails.companyName}-${createOrderStockMasterDTO.companyId}/orderStockMaster/${file.filename}`;
        assets.push(fileS3Path);
        promises.push(this.s3Service.uploadS3File(file, process.env.AWS_S3_BUCKET_NAME, fileS3Path));
      });

      await Promise.all(promises);
    }

    const rec = this.orderStockMasterRepository.create({
      ...createOrderStockMasterDTO,
      assets,
      createdByIp: CommonUtils.getIpFromReq(req),
      createdBy: req.userDetails.userId,
    });
    await this.orderStockMasterRepository.save(rec);
  }

  async update(id: number, files: Express.Multer.File[], updateOrderStockMasterDTO: UpdateOrderStockMasterDTO, req: ExtendedRequest) {
    const rec = await this.orderStockMasterRepository.findOne({ where: { id, companyId: updateOrderStockMasterDTO.companyId } });
    if (!rec) throw new NotFoundException(responseMessage.notFoundMessage('Order stock master'));

    const newAssets: string[] = [];
    const uploadPromises = [];
    if (!updateOrderStockMasterDTO.assets) updateOrderStockMasterDTO.assets = [];

    // Upload new files (if any)
    if (files && files.length) {
      files.forEach(file => {
        const fileS3Path = `${req.userDetails.organizationName}-${req.userDetails.organizationId}/${req.userDetails.companyName}-${rec.companyId}/orderStockMaster/${file.filename}`;
        newAssets.push(fileS3Path);
        uploadPromises.push(this.s3Service.uploadS3File(file, process.env.AWS_S3_BUCKET_NAME, fileS3Path));
      });

      await Promise.all(uploadPromises);
    }

    if (rec.assets?.length) {
      const removedAssets = rec.assets.filter(ee => !updateOrderStockMasterDTO.assets.some(ne => ne === ee));
      if (removedAssets.length) {
        const removePromises = [];
        removedAssets.forEach(r => {
          removePromises.push(this.s3Service.deleteS3File(process.env.AWS_S3_BUCKET_NAME, r));
        });
        await Promise.all(removePromises);
      }
    }

    Object.assign(rec, updateOrderStockMasterDTO);
    rec.assets = [...rec.assets, ...newAssets];
    rec.updatedByIp = CommonUtils.getIpFromReq(req);
    rec.updatedBy = req.userDetails.userId;

    await this.orderStockMasterRepository.update({ id }, rec);
  }

  async delete(companyId: number, id: number) {
    if (!companyId) throw new BadRequestException(responseMessage.requiredField('companyId'));
    const rec = await this.findOne(companyId, id);
    await this.orderStockMasterRepository.softRemove(rec);
  }
}

import { BadRequestException, ConflictException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateOperationDto, UpdateOperationDto } from './dto/create-operation.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Operation } from 'src/entities/operation.entity';
import { DataSource, FindManyOptions, FindOperator, ILike, Repository } from 'typeorm';
import { ListOperationDto } from './dto/list-operation.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { ERoleOperations } from 'src/common/utilities/db.utils';

@Injectable()
export class OperationsService {
  @InjectRepository(Operation)
  operationRepository: Repository<Operation>;
  @Inject(DataSource) dataSource: DataSource;

  async create(createOperationDto: CreateOperationDto, req: any) {
    const { operationName } = createOperationDto;
    const createdBy: number = req.userDetails.userId;
    const createdByIp: string = req.userDetails.userIpAddress;

    if (!operationName) throw new BadRequestException(responseMessage.requiredField('Operation Name'));
    const existingOperation = await this.operationRepository.findOne({
      where: { name: operationName as ERoleOperations },
    });

    if (existingOperation) throw new ConflictException(responseMessage.alreadyExists('Operation'));

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try {
      await queryRunner.startTransaction();
      const operation = new Operation();
      operation.name = operationName as ERoleOperations;
      operation.createdBy = createdBy;
      operation.createdByIp = createdByIp;

      await queryRunner.manager.save(Operation, operation);
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAllOperations() {
    const query = this.operationRepository.createQueryBuilder('op').select('op.name as name, op.id as id');

    const data = await query.getRawMany();

    return { data };
  }

  async findAll(listOperationDto: ListOperationDto) {
    const { page, limit, search, sortBy, sortOrder } = listOperationDto;

    const condition: FindManyOptions<Operation> = {
      where: {},
      relations: { createdByUser: true, updatedByUser: true },
      select: { createdByUser: { displayName: true }, updatedByUser: { displayName: true } },
    };

    /** Sorting */
    if (sortBy && sortOrder) {
      const sortableColumns = ['name', 'createdAt'];
      if (!sortableColumns.includes(sortBy)) throw new BadRequestException(responseMessage.invalidField('Sort Column'));
      condition.order = { [sortBy]: sortOrder };
    }

    /** Searching */
    if (search) {
      condition.where = { ...condition.where, name: ILike(`%${search}%`) as FindOperator<ERoleOperations> };
    }

    /** Pagination */
    if (page && limit) {
      condition.skip = (+page - 1) * +limit;
      condition.take = +limit;
    }
    /** Fetch Data */
    const [data, totalCount] = await this.operationRepository.findAndCount(condition);

    return { data, totalCount };
  }

  async findOne(id: number) {
    const operation = await this.operationRepository.findOne({
      where: { id },
    });

    if (!operation) throw new NotFoundException(responseMessage.notFoundMessage('Operation'));

    return { data: operation };
  }

  async update(id: number, updateOperationDto: UpdateOperationDto, req: any) {
    const { operationName } = updateOperationDto;
    const updatedBy: number = req.userDetails.userId;
    const updatedByIp: string = req.userDetails.userIpAddress;

    if (!operationName) throw new BadRequestException(responseMessage.requiredField('Operation Name'));
    const existingOperation = await this.operationRepository.findOne({
      where: { id },
    });

    if (!existingOperation) throw new NotFoundException(responseMessage.notFoundMessage('Operation'));

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    try {
      await queryRunner.startTransaction();
      existingOperation.name = operationName as ERoleOperations;
      existingOperation.updatedBy = updatedBy;
      existingOperation.updatedByIp = updatedByIp;
      await queryRunner.manager.update(Operation, { id: existingOperation.id }, existingOperation);
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async remove(id: number) {
    const operation = await this.operationRepository.findOne({ where: { id } });
    if (!operation) throw new NotFoundException(responseMessage.notFoundMessage('Operation'));

    return this.operationRepository.softDelete({ id });
  }
}

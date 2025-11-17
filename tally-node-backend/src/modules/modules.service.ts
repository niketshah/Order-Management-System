import { BadRequestException, ConflictException, Inject, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateModuleDto } from './dto/create-module.dto';
import { UpdateModuleDto } from './dto/update-module.dto';
import { ListModulesDto } from './dto/list-modules.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { DataSource, FindManyOptions, ILike, Repository } from 'typeorm';
import { Module } from 'src/entities/module.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { ModuleOperation } from 'src/entities/moduleOperations.entity';

@Injectable()
export class ModulesService {
  @InjectRepository(Module)
  moduleRepository: Repository<Module>;
  @InjectRepository(ModuleOperation)
  moduleOperationsRepository: Repository<ModuleOperation>;
  @Inject(DataSource) dataSource: DataSource;

  async create(createModuleDto: CreateModuleDto, req: any) {
    const { description, moduleName, operations, parentModule } = createModuleDto;
    if (!moduleName) throw new BadRequestException(responseMessage.requiredField('Module Name'));

    const { userId: createdBy, userIpAddress: createdByIp } = req.userDetails;

    // Check if module already exists
    const existingModule = await this.moduleRepository.findOne({ where: { name: moduleName } });
    if (existingModule) throw new ConflictException(responseMessage.alreadyExists('Module'));

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const module = this.moduleRepository.create({
        name: moduleName,
        description,
        parentModuleId: parentModule || null,
        createdBy,
        createdByIp,
      });

      const insertedModule = await queryRunner.manager.save(Module, module);

      if (operations?.length) {
        const moduleOperationsArray: ModuleOperation[] = operations.map(op =>
          this.moduleOperationsRepository.create({
            createdBy,
            createdByIp,
            moduleId: { id: insertedModule.id },
            operationId: op,
          }),
        );

        await queryRunner.manager.insert(ModuleOperation, moduleOperationsArray);
      }
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException('Failed to create module', error.message);
    } finally {
      await queryRunner.release();
    }
  }

  async findAllParent() {
    const query = this.moduleRepository.createQueryBuilder('module').select('module.name as name, module.id as id').where('module.parentModuleId is NULL');

    const data = await query.getRawMany();

    return { data };
  }

  async findAll(listModulesDto: ListModulesDto) {
    const { page, limit, search, sortBy, sortOrder } = listModulesDto;

    const condition: FindManyOptions<Module> = {
      where: {},
      relations: { createdByUser: true, updatedByUser: true, parentModule: true, operation: { operation: true } },
      select: { createdByUser: { displayName: true }, updatedByUser: { displayName: true }, parentModule: { name: true, id: true } },
    };

    /** Sorting */
    if (sortBy && sortOrder) {
      const sortableColumns = ['name', 'createdAt'];
      if (!sortableColumns.includes(sortBy)) throw new BadRequestException(responseMessage.invalidField('Sort Column'));
      condition.order = { [sortBy]: sortOrder };
    }

    /** Searching */
    if (search) {
      condition.where = { ...condition.where, name: ILike(`%${search}%`) };
    }

    /** Pagination */
    if (page && limit) {
      condition.skip = (+page - 1) * +limit;
      condition.take = +limit;
    }
    /** Fetch Data */
    const [data, totalCount] = await this.moduleRepository.findAndCount(condition);
    data.forEach(mo => (mo.operation = mo.operation.map(op => ({ name: op.operation.name, id: op.operation.id }) as unknown as ModuleOperation)));
    return { data, totalCount };
  }

  async findOne(id: number) {
    const module = await this.moduleRepository.findOne({
      where: { id },
      relations: { parentModule: true, operation: { operation: true } },
      select: { parentModule: { name: true, id: true } },
    });

    if (!module) throw new NotFoundException(responseMessage.notFoundMessage('Module'));
    module.operation = module.operation.map(op => ({ name: op.operation.name, id: op.operation.id }) as unknown as ModuleOperation);
    return { data: module };
  }

  async update(id: number, updateModuleDto: UpdateModuleDto, req) {
    const { description, moduleName, operations, parentModule } = updateModuleDto;
    if (!moduleName) throw new BadRequestException(responseMessage.requiredField('Module Name'));

    const { userId: updatedBy, userIpAddress: updatedByIp } = req.userDetails;

    const existingModule = await this.moduleRepository.findOne({ where: { id } });
    if (!existingModule) throw new NotFoundException(responseMessage.notFoundMessage('Module'));

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      await this.moduleRepository.update(id, {
        name: moduleName,
        description,
        parentModuleId: parentModule,
        updatedBy,
        updatedByIp,
      });
      await this.moduleOperationsRepository.delete({ moduleId: { id } });
      if (operations?.length) {
        const moduleOperationsArray: ModuleOperation[] = operations.map(op =>
          this.moduleOperationsRepository.create({
            createdBy: updatedBy,
            createdByIp: updatedByIp,
            updatedBy,
            updatedByIp,
            moduleId: { id },
            operationId: op,
          }),
        );

        await queryRunner.manager.insert(ModuleOperation, moduleOperationsArray);
      }

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException('Failed to update module', error.message);
    } finally {
      await queryRunner.release();
    }
  }

  async remove(id: number) {
    const operation = await this.moduleRepository.findOne({ where: { id } });
    if (!operation) throw new NotFoundException(responseMessage.notFoundMessage('Module'));
    await this.moduleOperationsRepository.softDelete({ moduleId: { id } });
    return this.moduleRepository.softDelete({ id });
  }
}

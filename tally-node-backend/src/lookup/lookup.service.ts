import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EUserTypes } from 'src/common/utilities/db.utils';
import { Industry } from 'src/entities/industry.entity';
import { Plan } from 'src/entities/plan.entity';
import { UserType } from 'src/entities/user-type.entity';
import { In, IsNull, Not, Repository } from 'typeorm';
import { ListPlanDto } from './dto/list-plan.dto';
import { Module } from 'src/entities/module.entity';

@Injectable()
export class LookupService {
  constructor(
    @InjectRepository(Industry)
    private readonly industryRepository: Repository<Industry>,

    @InjectRepository(UserType)
    private readonly userTypeRepository: Repository<UserType>,

    @InjectRepository(Plan)
    private readonly planRepository: Repository<Plan>,

    @InjectRepository(Module)
    private readonly moduleRepository: Repository<Module>,
  ) {}

  async getUserType(): Promise<UserType[]> {
    try {
      return this.userTypeRepository.find({
        where: { name: In([EUserTypes.BUSINESS_USER, EUserTypes.ACCOUNTING_FIRM]) },
        select: { id: true, name: true, description: true },
      });
    } catch (error) {
      throw error;
    }
  }

  async getIndustry(): Promise<Industry[]> {
    try {
      return this.industryRepository.find({
        select: { id: true, name: true, description: true },
      });
    } catch (error) {
      throw error;
    }
  }

  async getPlans(listPlanDto: ListPlanDto): Promise<Plan[]> {
    try {
      return this.planRepository.find({
        where: {
          userTypeId: +listPlanDto.userTypeId,
          ...(listPlanDto.planType && { planType: listPlanDto.planType }),
          isPrivate: false,
        },
      });
    } catch (error) {
      throw error;
    }
  }

  async getAllPlans(): Promise<Plan[]> {
    try {
      return this.planRepository.find({
        select: {
          id: true,
          name: true,
        },
      });
    } catch (error) {
      throw error;
    }
  }

  async getModules(): Promise<Module[]> {
    try {
      return this.moduleRepository.find({
        where: {
          parentModuleId: IsNull(),
        },
        relations: {
          childModule: {
            operation: {
              operation: true,
            },
          },
          operation: {
            operation: true,
          },
        },
        select: {
          id: true,
          name: true,
          childModule: {
            id: true,
            name: true,
            operation: {
              id: true,
              operation: {
                id: true,
                name: true,
              },
            },
          },
          operation: {
            id: true,
            operation: {
              id: true,
              name: true,
            },
          },
        },
      });
    } catch (error) {
      throw error;
    }
  }

  async getPlanModules() {
    try {
      const data = await this.moduleRepository.find({
        select: {
          id: true,
          name: true,
          parentModuleId: true,
          parentModule: {
            name: true,
          },
        },
        relations: {
          parentModule: true,
        },
      });
      return data.map(e => ({
        ...e,
        parentModule: e.parentModule?.name || null,
      }));
    } catch (error) {
      throw error;
    }
  }
}

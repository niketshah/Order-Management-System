import { Injectable } from '@nestjs/common';
import { DataSource, Repository } from 'typeorm';
import { data } from './seeder';
import { User } from 'src/entities/user.entity';
import * as bcrypt from 'bcrypt';
import { Organization } from 'src/entities/organization.entity';
import { Industry } from 'src/entities/industry.entity';
import { UserType } from 'src/entities/user-type.entity';
import { Plan } from 'src/entities/plan.entity';
import { Operation } from 'src/entities/operation.entity';
import { Module } from 'src/entities/module.entity';
import { ModuleOperation } from 'src/entities/moduleOperations.entity';
import { Role } from 'src/entities/role.entity';
import { RolePermission } from 'src/entities/rolePermission.entity';
import { RolePermissionOperation } from 'src/entities/rolePermissionOperation.entity';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { Request } from 'express';
import { PlanModule } from 'src/entities/planModule.entity';
import { LookupMasterData } from 'src/entities/lookupMasterData.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { join } from 'path';
import * as fs from 'fs-extra';
import archiver from 'archiver';
import { City } from 'src/entities/city.entity';
import { State } from 'src/entities/state.entity';
import { Country } from 'src/entities/country.entity';
import { AdminRole } from 'src/entities/adminRoles.entity';
import { AgentCode } from 'src/entities/agentCode.entity';
import { UserAssignedAgentCode } from 'src/entities/userAssignedAgentCode.entity';
import moment from 'moment';
import { NetworkFirewall } from 'aws-sdk';
import { EReportSeries } from 'src/common/utilities/db.utils';

@Injectable()
export class SeedService {
  constructor(
    private dataSource: DataSource,

    @InjectRepository(LookupMasterData)
    private readonly lookupMasterDataRepository: Repository<LookupMasterData>,
  ) {}
  async seed(req: Request) {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const systemUser = data.system;
      let findDefaultSystemUser = await queryRunner.manager.findOne(User, { where: { email: systemUser.email } });
      if (!findDefaultSystemUser) {
        const hashedPassword = await bcrypt.hash('admin', 10);
        const newUser = new User();
        newUser.displayName = systemUser.displayName;
        newUser.email = systemUser.email;
        newUser.password = hashedPassword;
        newUser.createdAt = new Date();
        newUser.updatedAt = new Date();
        newUser.createdByIp = CommonUtils.getIpFromReq(req);
        findDefaultSystemUser = await queryRunner.manager.save(User, newUser);
      }

      const defaultSuperRole = data.adminRole;
      let findDefaultSuperRole = await queryRunner.manager.findOne(AdminRole, { relations: {}, where: { name: defaultSuperRole.name } });
      if (!findDefaultSuperRole) {
        const adminRole = new AdminRole();
        adminRole.name = defaultSuperRole.name;
        adminRole.permissions = defaultSuperRole.permissions;
        adminRole.defaultRole = true;
        adminRole.createdBy = findDefaultSystemUser.id;
        adminRole.createdByIp = CommonUtils.getIpFromReq(req);
        findDefaultSuperRole = await queryRunner.manager.save(AdminRole, adminRole);
      }

      const userData = data.user;
      let findDefaultUser = await queryRunner.manager.findOne(User, { where: { email: userData.email } });
      if (!findDefaultUser) {
        const hashedPassword = await bcrypt.hash('admin', 10);
        const newUser = new User();
        newUser.displayName = userData.displayName;
        newUser.email = userData.email;
        newUser.password = hashedPassword;
        newUser.createdAt = new Date();
        newUser.updatedAt = new Date();
        newUser.adminRoleId = findDefaultSuperRole.id;
        newUser.createdByIp = CommonUtils.getIpFromReq(req);
        findDefaultUser = await queryRunner.manager.save(User, newUser);
      }

      const defaultAgentRole = data.agentRole;
      let findDefaultAgentRole = await queryRunner.manager.findOne(AdminRole, { relations: {}, where: { name: defaultAgentRole.name } });
      if (!findDefaultAgentRole) {
        const adminRole = new AdminRole();
        adminRole.name = defaultAgentRole.name;
        adminRole.permissions = defaultAgentRole.permissions;
        adminRole.defaultRole = true;
        adminRole.createdBy = findDefaultUser.id;
        adminRole.createdByIp = CommonUtils.getIpFromReq(req);
        findDefaultAgentRole = await queryRunner.manager.save(AdminRole, adminRole);
      }

      const agentUser = data.agent;
      let findAgentUser = await queryRunner.manager.findOne(User, { where: { email: agentUser.email } });
      if (!findAgentUser) {
        const hashedPassword = await bcrypt.hash('agent', 10);
        const newUser = new User();
        newUser.displayName = agentUser.displayName;
        newUser.email = agentUser.email;
        newUser.password = hashedPassword;
        newUser.createdAt = new Date();
        newUser.updatedAt = new Date();
        newUser.adminRoleId = findDefaultAgentRole.id;
        newUser.createdByIp = CommonUtils.getIpFromReq(req);
        findAgentUser = await queryRunner.manager.save(User, newUser);
      }

      const defaultCode = data.agentCode;
      let findAgentCode = await queryRunner.manager.findOne(AgentCode, { where: { agentCode: defaultCode.agentCode } });
      if (!findAgentCode) {
        const newCode = new AgentCode();
        newCode.name = defaultCode.name;
        newCode.description = defaultCode.description;
        newCode.agentCode = defaultCode.agentCode;
        newCode.isDefault = true;
        newCode.createdBy = findDefaultUser.id;
        newCode.createdByIp = CommonUtils.getIpFromReq(req);
        await queryRunner.manager.save(AgentCode, newCode);

        const userAssignedAgentCode = new UserAssignedAgentCode();
        userAssignedAgentCode.user = findAgentUser;
        userAssignedAgentCode.agentCode = newCode;
        userAssignedAgentCode.createdBy = findDefaultUser.id;
        userAssignedAgentCode.createdByIp = CommonUtils.getIpFromReq(req);
        await queryRunner.manager.save(UserAssignedAgentCode, userAssignedAgentCode);
      }

      const apiKeyUser = data.apiKey;
      let findDefaultApiKey = await queryRunner.manager.findOne(User, { where: { email: apiKeyUser.email } });
      if (!findDefaultApiKey) {
        const hashedPassword = await bcrypt.hash('admin', 10);
        const newUser = new User();
        newUser.displayName = apiKeyUser.displayName;
        newUser.email = apiKeyUser.email;
        newUser.password = hashedPassword;
        newUser.createdAt = new Date();
        newUser.updatedAt = new Date();
        newUser.createdByIp = CommonUtils.getIpFromReq(req);
        findDefaultApiKey = await queryRunner.manager.save(User, newUser);
      }

      const organizationData = data.organization;
      let findDefaultOrg = await queryRunner.manager.findOne(Organization, { where: { name: organizationData.name } });
      const yearMonth = moment(new Date()).format('YYYYMM');
      const prefix = `${EReportSeries.INSTALLATION}-${yearMonth}-001-0001`;

      if (!findDefaultOrg) {
        const newOrg = new Organization();
        newOrg.name = organizationData.name;
        newOrg.description = organizationData.description;
        newOrg.createdBy = findDefaultUser.id;
        newOrg.createdByIp = CommonUtils.getIpFromReq(req);
        newOrg.agentCode = findAgentCode;
        newOrg.agentCodeId = findAgentCode.id;
        newOrg.createdAt = new Date();
        newOrg.updatedAt = new Date();
        newOrg.intReportPrefix = prefix;

        findDefaultOrg = await queryRunner.manager.save(Organization, newOrg);
      }

      // const industryData = data.industry;
      // let findDefaultIndustry = await queryRunner.manager.findOne(Industry, { where: { name: industryData.name } });
      // if (!findDefaultIndustry) {
      //   const newOrg = new Industry();
      //   newOrg.name = industryData.name;
      //   newOrg.description = industryData.description;
      //   newOrg.createdBy = findDefaultUser.id;
      //   newOrg.createdByIp = CommonUtils.getIpFromReq(req);
      //   newOrg.createdAt = new Date();
      //   newOrg.updatedAt = new Date();
      //   findDefaultIndustry = await queryRunner.manager.save(Industry, newOrg);
      // }

      const lookupMasterData = data.lookupMasterData;
      for (const lookupMasterDataItem of lookupMasterData) {
        const findDefaultMasterData = await queryRunner.manager.findOne(LookupMasterData, {
          where: { type: lookupMasterDataItem.type, actualValue: lookupMasterDataItem.actualValue },
        });
        if (!findDefaultMasterData) {
          const newLookupMasterDetail = new LookupMasterData();
          newLookupMasterDetail.displayOrder = lookupMasterDataItem.displayOrder;
          newLookupMasterDetail.displayName = lookupMasterDataItem.displayName;
          newLookupMasterDetail.displayValue = lookupMasterDataItem.displayValue;
          newLookupMasterDetail.actualValue = lookupMasterDataItem.actualValue;
          newLookupMasterDetail.type = lookupMasterDataItem.type;
          newLookupMasterDetail.createdByIp = CommonUtils.getIpFromReq(req);
          // newLookupMasterDetail.createdBy = findDefaultUser.id;

          await queryRunner.manager.save(LookupMasterData, newLookupMasterDetail);
        }
      }

      const userTypes = data.userTypes;
      for (const userTypeData of userTypes) {
        const findDefaultUserTypes = await queryRunner.manager.findOne(UserType, { where: { name: userTypeData.name } });
        if (!findDefaultUserTypes) {
          const newUserType = new UserType();
          newUserType.name = userTypeData.name;
          newUserType.description = userTypeData.description;
          newUserType.createdBy = findDefaultUser.id;
          newUserType.createdByIp = CommonUtils.getIpFromReq(req);
          newUserType.createdAt = new Date();
          newUserType.updatedAt = new Date();
          await queryRunner.manager.save(UserType, newUserType);
        }
      }

      const allUserTypes = await queryRunner.manager.find(UserType, { cache: false });

      const operation = data.operation;
      for (const operations of operation) {
        const findDefaultOperation = await queryRunner.manager.findOne(Operation, { where: { name: operations.name } });
        if (!findDefaultOperation) {
          const newOperation = new Operation();
          newOperation.name = operations.name;
          newOperation.createdBy = findDefaultUser.id;
          newOperation.createdByIp = CommonUtils.getIpFromReq(req);
          newOperation.createdAt = new Date();
          newOperation.updatedAt = new Date();
          await queryRunner.manager.save(Operation, newOperation);
        }
      }

      const module = data.modules;
      const allOperations = await queryRunner.manager.find(Operation, { cache: false });
      for (const modules of module) {
        let findDefaultModule = await queryRunner.manager.findOne(Module, { where: { name: modules.name } });
        if (!findDefaultModule) {
          const newModule = new Module();
          newModule.name = modules.name;
          newModule.description = modules.description;
          newModule.icon = modules.icon;
          newModule.path = modules.path;
          newModule.menuName = modules.menuName;
          newModule.createdBy = findDefaultUser.id;
          newModule.createdByIp = CommonUtils.getIpFromReq(req);
          newModule.createdAt = new Date();
          newModule.updatedAt = new Date();
          findDefaultModule = await queryRunner.manager.save(Module, newModule);
        }
        for (const operation of modules.operation) {
          const findOperation = allOperations.find(op => op.name == operation);
          if (findOperation) {
            let findDefaultModuleOperation = await queryRunner.manager.findOne(ModuleOperation, {
              where: { moduleId: { id: findDefaultModule.id }, operation: { id: findOperation.id } },
            });
            if (!findDefaultModuleOperation) {
              const newModuleOperation = new ModuleOperation();
              newModuleOperation.createdBy = findDefaultUser.id;
              newModuleOperation.createdByIp = CommonUtils.getIpFromReq(req);
              newModuleOperation.createdAt = new Date();
              newModuleOperation.updatedAt = new Date();
              newModuleOperation.moduleId = findDefaultModule;
              newModuleOperation.operation = findOperation;
              await queryRunner.manager.save(ModuleOperation, newModuleOperation);
            }
          }
        }
        if (modules.childModules) {
          for (const childModule of modules.childModules) {
            let findDefaultChildModule = await queryRunner.manager.findOne(Module, { where: { name: childModule.name } });
            if (!findDefaultChildModule) {
              const newModule = new Module();
              newModule.name = childModule.name;
              newModule.description = childModule.description;
              newModule.icon = childModule.icon;
              newModule.path = childModule.path;
              newModule.menuName = childModule.menuName;
              newModule.createdBy = findDefaultUser.id;
              newModule.createdByIp = CommonUtils.getIpFromReq(req);
              newModule.parentModuleId = findDefaultModule.id;
              newModule.createdAt = new Date();
              newModule.updatedAt = new Date();
              findDefaultChildModule = await queryRunner.manager.save(Module, newModule);
            }
            for (const operation of childModule.operation) {
              const findOperation = allOperations.find(op => op.name == operation);
              if (findOperation) {
                let findDefaultModuleOperation = await queryRunner.manager.findOne(ModuleOperation, {
                  where: { moduleId: { id: findDefaultChildModule.id }, operation: { id: findOperation.id } },
                });
                if (!findDefaultModuleOperation) {
                  const newModuleOperation = new ModuleOperation();
                  newModuleOperation.createdBy = findDefaultUser.id;
                  newModuleOperation.createdByIp = CommonUtils.getIpFromReq(req);
                  newModuleOperation.createdAt = new Date();
                  newModuleOperation.updatedAt = new Date();
                  newModuleOperation.moduleId = findDefaultChildModule;
                  newModuleOperation.operation = findOperation;
                  await queryRunner.manager.save(ModuleOperation, newModuleOperation);
                }
              }
            }
          }
        }
      }

      const roles = data.roles;
      const allModules = await queryRunner.manager.find(Module, { cache: false });
      const allModuleOperation = await queryRunner.manager.find(ModuleOperation, { relations: { operation: true, moduleId: true } });

      for (const role of roles) {
        let findDefaultRole = await queryRunner.manager.findOne(Role, { where: { name: role.name, defaultRole: true } });
        if (!findDefaultRole) {
          const userType = allUserTypes.find(ut => ut.name == role.userType);
          if (userType) {
            const newRole = new Role();
            newRole.name = role.name;
            newRole.defaultRole = true;
            newRole.userTypeId = userType;
            newRole.createdBy = findDefaultUser.id;
            newRole.createdByIp = CommonUtils.getIpFromReq(req);
            newRole.createdAt = new Date();
            newRole.updatedAt = new Date();
            findDefaultRole = await queryRunner.manager.save(Role, newRole);

            for (const module of role.modules) {
              const findModule = allModules.find(md => md.name == module.name);
              if (findModule) {
                const rolePermission = new RolePermission();
                rolePermission.moduleId = findModule.id;
                rolePermission.roleId = findDefaultRole;
                rolePermission.createdAt = new Date();
                rolePermission.updatedAt = new Date();
                rolePermission.createdBy = findDefaultUser.id;
                rolePermission.createdByIp = CommonUtils.getIpFromReq(req);
                const defaultRolePermission = await queryRunner.manager.save(RolePermission, rolePermission);
                const allOperation = allModuleOperation.filter(op => op.moduleId.id == findModule.id);

                for (const operation of allOperation) {
                  if (module.operation.includes(operation.operation.name)) {
                    const newRolePermissionOperation = new RolePermissionOperation();
                    newRolePermissionOperation.operationId = operation.operation.id;
                    newRolePermissionOperation.rolePermissionId = defaultRolePermission;
                    newRolePermissionOperation.createdAt = new Date();
                    newRolePermissionOperation.updatedAt = new Date();
                    newRolePermissionOperation.createdBy = findDefaultUser.id;
                    newRolePermissionOperation.createdByIp = CommonUtils.getIpFromReq(req);
                    await queryRunner.manager.save(RolePermissionOperation, newRolePermissionOperation);
                  }
                }
              }
            }
          }
        }
      }

      const plans = data.plans;
      for (const plan of plans) {
        const findDefaultPlan = await queryRunner.manager.findOne(Plan, { where: { name: plan.name } });
        const userType = allUserTypes.find(ut => ut.name == plan.userType);

        if (!findDefaultPlan && userType) {
          const newPlan = new Plan();
          newPlan.name = plan.name;
          newPlan.description = plan.description;
          newPlan.isPrivate = plan.isPrivate;
          newPlan.noOfUser = plan.noOfUser;
          newPlan.noOfCredit = plan.noOfCredit;
          newPlan.noOfDays = plan.noOfDays;
          newPlan.noOfBusiness = plan.noOfBusiness;
          newPlan.startDate = new Date(plan.startDate);
          newPlan.endDate = new Date(plan.endDate);
          newPlan.amount = plan.amount;
          newPlan.features = plan.features;
          newPlan.order = plan.order;
          newPlan.description = plan.description;
          newPlan.createdBy = findDefaultUser.id;
          newPlan.createdByIp = CommonUtils.getIpFromReq(req);
          newPlan.createdAt = new Date();
          newPlan.updatedAt = new Date();
          newPlan.userTypeId = userType.id;
          newPlan.planType = plan.planType;
          const savedNewPlan = await queryRunner.manager.save(Plan, newPlan);

          if (plan.modules?.length) {
            for (const planModule of plan.modules) {
              const findModule = allModules.find(md => md.name == planModule);
              if (findModule) {
                const newPlanModule = new PlanModule();
                newPlanModule.moduleId = findModule.id;
                newPlanModule.planId = savedNewPlan.id;
                newPlanModule.createdByIp = CommonUtils.getIpFromReq(req);
                newPlanModule.createdBy = findDefaultUser.id;
                await queryRunner.manager.save(PlanModule, newPlanModule);
              }
            }
          }
        }
      }

      const countries = data.countries;
      for (const country of countries) {
        let findCountry = await queryRunner.manager.findOne(Country, { where: { name: country.name } });
        if (!findCountry) {
          const newCountry = new Country();
          newCountry.name = country.name;
          findCountry = await queryRunner.manager.save(Country, newCountry);
        }
        if (country.states?.length) {
          for (const state of country.states) {
            let findState = await queryRunner.manager.findOne(State, { where: { stateCode: state.stateCode } });
            if (!findState) {
              const newState = new State();
              newState.name = state.name;
              newState.gstCode = state.gstCode;
              newState.stateCode = state.stateCode;
              newState.country = findCountry;
              findState = await queryRunner.manager.save(State, newState);
            }
            if (state.cities?.length) {
              for (const city of state.cities) {
                const findCity = await queryRunner.manager.findOne(City, { where: { name: city.name } });
                if (!findCity) {
                  const newCity = new City();
                  newCity.name = city.name;
                  newCity.state = findState;
                  await queryRunner.manager.save(City, newCity);
                }
              }
            }
          }
        }
      }

      const findDefaultUserOrg = await queryRunner.manager.findOne(Organization, { where: { name: userData.organization } });
      const findDefaultUserType = await queryRunner.manager.findOne(UserType, { where: { name: userData.userType } });
      const findSystemUserType = await queryRunner.manager.findOne(UserType, { where: { name: systemUser.userType } });
      const findApiKeyUserType = await queryRunner.manager.findOne(UserType, { where: { name: apiKeyUser.userType } });
      const findAgentUserType = await queryRunner.manager.findOne(UserType, { where: { name: agentUser.userType } });

      if (findDefaultUserOrg) {
        findDefaultUser.organizationId = findDefaultUserOrg;
        findDefaultSystemUser.organizationId = findDefaultUserOrg;
        findDefaultApiKey.organizationId = findDefaultUserOrg;
        findAgentUser.organizationId = findDefaultUserOrg;
      }
      if (findDefaultUserType) findDefaultUser.userTypeId = findDefaultUserType;
      if (findSystemUserType) findDefaultSystemUser.userTypeId = findSystemUserType;
      if (findApiKeyUserType) findDefaultApiKey.userTypeId = findApiKeyUserType;
      if (findAgentUserType) findAgentUser.userTypeId = findAgentUserType;
      await queryRunner.manager.save(User, findDefaultUser);
      await queryRunner.manager.save(User, findDefaultSystemUser);

      await queryRunner.commitTransaction();
      return;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async generateLookupMasterDataZip() {
    try {
      const UPLOADS_DIR = process.env.UPLOADS_DIR || 'uploads';

      const [data, totalCount] = await this.lookupMasterDataRepository.findAndCount({ cache: false });

      const jsonFilePath = join(UPLOADS_DIR, `lookupMasterData.json`);
      const zipFilePath = join(UPLOADS_DIR, `lookupMasterData.zip`);

      await fs.writeJson(jsonFilePath, { data, totalCount });

      const output = fs.createWriteStream(zipFilePath);
      const archive = archiver('zip', { zlib: { level: 9 } });

      output.on('close', () => {
        console.log(`Archive created with ${archive.pointer()} total bytes`);
      });

      archive.on('warning', err => {
        if (err.code === 'ENOENT') {
          console.warn('Warning:', err);
        } else {
          throw err;
        }
      });

      archive.on('error', err => {
        throw err;
      });

      archive.pipe(output);

      archive.file(jsonFilePath, { name: 'lookupMasterData.json' });

      await archive.finalize();

      await fs.remove(jsonFilePath);
    } catch (error) {
      throw error;
    }
  }
}

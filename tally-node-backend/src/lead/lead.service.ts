import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MailerService } from 'src/common/service/mailer.service';
import { Industry } from 'src/entities/industry.entity';
import { Lead } from 'src/entities/lead.entity';
import { LeadDetails } from 'src/entities/leadDetails.entity';
import { MailHistory } from 'src/entities/mailHistory.entity';
import { UserType } from 'src/entities/user-type.entity';
import { User } from 'src/entities/user.entity';
import { Between, DataSource, FindManyOptions, ILike, LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';
import { CreateLeadDto } from './dto/create-lead.dto';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import { AuditLog } from 'src/entities/auditLog.entity';
import { EAuditType, EEmailHTMLTemplate } from 'src/common/utilities/db.utils';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { CreateLeadDetailsDto } from './dto/create-lead-details.dto';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { LeadSendOtpDto } from './dto/lead-send-otp.dto';
import { GetAllLeadDto } from './dto/get-all-lead.dto';
import { CommonConstants } from 'src/common/constants/common.constant';
import { ExcelUtils } from 'src/common/utilities/excel.utils';
import { Response } from 'express';

@Injectable()
export class LeadService {
  constructor(
    private dataSource: DataSource,
    private auditLogService: AuditLogService,

    @InjectRepository(Lead)
    private readonly leadRepository: Repository<Lead>,

    @InjectRepository(LeadDetails)
    private readonly leadDetailsRepository: Repository<LeadDetails>,

    @InjectRepository(UserType)
    private readonly userTypeRepository: Repository<UserType>,

    @InjectRepository(Industry)
    private readonly industryRepository: Repository<Industry>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    private readonly mailerService: MailerService,
  ) {}

  async create(createLeadDto: CreateLeadDto, req: any) {
    const { userTypeId, ...userData } = createLeadDto;

    try {
      const existingLead = await this.findByEmail(createLeadDto.email);

      if (existingLead) {
        const updatedLead = await this.update(existingLead.id, createLeadDto, req);
        const returnObj = {
          data: updatedLead,
          step: existingLead.leadDetails && existingLead.leadDetails.id ? 3 : 2,
          message: '',
        };
        return returnObj;
      }

      let userType: UserType | undefined;
      if (userTypeId) {
        userType = await this.userTypeRepository.findOne({
          where: { id: userTypeId },
        });
        if (!userType) {
          throw new NotFoundException(`UserType with ID ${userTypeId} not found.`);
        }
      }

      const newLead = new Lead();
      Object.assign(newLead, userData);

      if (userType) {
        newLead.userTypeId = userType;
      }
      newLead.createdByIp = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
      const updatedLead = await this.leadRepository.save(newLead);

      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.CREATE;
      newAuditLog.entityName = this.leadRepository.metadata.tableName;
      newAuditLog.p_key = updatedLead.id;
      newAuditLog.newData = JSON.stringify(updatedLead);
      this.auditLogService.createAuditLog(newAuditLog);

      const returnObj = {
        data: updatedLead,
        message: responseMessage.addMessage('Lead'),
        step: null,
      };
      return returnObj;
    } catch (error) {
      throw error;
    }
  }

  async update(id: number, updateLeadDto: UpdateLeadDto, req: any): Promise<Lead> {
    try {
      const { userTypeId, ...updateData } = updateLeadDto;

      const lead = await this.leadRepository.findOne({
        where: { id: id },
        relations: ['leadDetails'],
      });
      const oldLead = Object.assign({}, lead);

      if (!lead) {
        throw new NotFoundException(`Lead with ID ${id} not found.`);
      }

      const findUser = await this.userRepository.findOne({
        where: { email: updateData.email },
      });

      if (findUser) {
        throw new ConflictException(`Email is already registered!`);
      }

      if (userTypeId) {
        const userType = await this.userTypeRepository.findOne({
          where: { id: userTypeId },
        });
        if (!userType) {
          throw new NotFoundException(`UserType with ID ${userTypeId} not found.`);
        }
        lead.userTypeId = userType;
      }

      Object.assign(lead, updateData);
      lead.updatedByIp = req.headers['x-forwarded-for'] || req.connection.remoteAddress;

      const updatedLead = await this.leadRepository.save(lead);

      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.UPDATE;
      newAuditLog.entityName = this.leadRepository.metadata.tableName;
      newAuditLog.p_key = id;
      newAuditLog.newData = JSON.stringify(updatedLead);
      newAuditLog.oldData = JSON.stringify(oldLead);
      this.auditLogService.createAuditLog(newAuditLog);

      return updatedLead;
    } catch (error) {
      throw error;
    }
  }

  async createLeadDetails(createLeadDetailsDto: CreateLeadDetailsDto, req: any): Promise<LeadDetails> {
    const { industryId, leadId, ...leadData } = createLeadDetailsDto;
    try {
      let industry: Industry | undefined;
      if (industryId) {
        industry = await this.industryRepository.findOne({
          where: { id: industryId },
        });
        if (!industry) {
          throw new NotFoundException(`Industry with ID ${industryId} not found.`);
        }
      }

      let lead: Lead | undefined;
      if (leadId) {
        lead = await this.leadRepository.findOne({ where: { id: leadId }, relations: { leadDetails: true } });
        if (!lead) {
          throw new NotFoundException(`Lead with ID ${leadId} not found.`);
        }
      }

      const newLeadDetail = lead.leadDetails ? lead.leadDetails : new LeadDetails();
      Object.assign(newLeadDetail, leadData);

      if (industry) {
        newLeadDetail.industryId = industry;
      }

      if (lead) {
        newLeadDetail.leadId = lead;
      }
      newLeadDetail.createdByIp = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
      const createdLeadDetails = await this.leadDetailsRepository.save(newLeadDetail);

      const newAuditLog = new AuditLog();
      newAuditLog.action = EAuditType.CREATE;
      newAuditLog.entityName = this.leadDetailsRepository.metadata.tableName;
      newAuditLog.p_key = createdLeadDetails.id;
      newAuditLog.newData = JSON.stringify(createdLeadDetails);
      this.auditLogService.createAuditLog(newAuditLog);
      return createdLeadDetails;
    } catch (error) {
      throw error;
    }
  }

  async createMailHistory(leadSendOtpDto: LeadSendOtpDto, req: any): Promise<MailHistory> {
    const { email, leadId } = leadSendOtpDto;
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();

    try {
      const otp = CommonUtils.generateRandomNumber(6);

      const findUser = await this.userRepository.findOne({ where: { email } });
      if (findUser) throw new ConflictException(`Email is already registered!`);

      let lead: Lead | undefined;
      if (leadId) {
        lead = await this.leadRepository.findOne({ where: { id: leadId } });
        if (!lead) throw new NotFoundException(`Lead with ID ${leadId} not found!`);
      }

      const now = new Date();
      const otpExpiry = new Date(now.getTime() + 10 * 60 * 1000); // 10 minutes from now

      lead.otp = otp;
      lead.otpExpiry = otpExpiry;
      lead.email = email;
      lead.updatedByIp = req.headers['x-forwarded-for'] || req.connection.remoteAddress;

      const newMailHistory = new MailHistory();

      if (lead) {
        newMailHistory.leadId = lead;
      }

      const html = this.mailerService.getHtmlTextForMail(EEmailHTMLTemplate.OTP_VERIFICATION, { email: email, otp });
      await this.mailerService.sendMail(email, CommonConstants.MailSubject.OTP_VERIFICATION, '', html);
      newMailHistory.createdByIp = req.headers['x-forwarded-for'] || req.connection.remoteAddress;

      try {
        await queryRunner.startTransaction();
        await queryRunner.manager.save(Lead, lead);
        const createdMailHistory = await queryRunner.manager.save(MailHistory, newMailHistory);
        await queryRunner.commitTransaction();
        return createdMailHistory;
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

  async findOne(leadId: number): Promise<Lead> {
    try {
      return await this.leadRepository.findOne({
        where: { id: leadId },
        relations: ['leadDetails'],
      });
    } catch (error) {
      throw error;
    }
  }

  async findByEmail(email: string): Promise<Lead> {
    try {
      const findUser = await this.userRepository.findOne({
        where: { email: email },
      });
      if (findUser) {
        throw new ConflictException(`Email is already registered!`);
      }

      return await this.leadRepository.findOne({
        where: { email: email },
        relations: ['leadDetails', 'userTypeId'],
      });
    } catch (error) {
      throw error;
    }
  }

  async findAll(getAllLeadDto: GetAllLeadDto): Promise<{ data: Lead[]; totalCount: number }> {
    try {
      const { page, limit, search } = getAllLeadDto;
      const query = this.leadRepository.createQueryBuilder('lead').leftJoinAndSelect('lead.userTypeId', 'userType');

      if (search) {
        query.andWhere('lead.name LIKE :search', { search: `%${search}%` });
      }

      if (+page && +limit) query.skip((+page - 1) * +limit).take(+limit);

      const [data, totalCount] = await query.getManyAndCount();

      return { data, totalCount };
    } catch (error) {
      throw error;
    }
  }

  async getLeadsWithStatus({ page, limit, search, name, email, organizationName, fromDate, toDate, exportData, exportFileType }: GetAllLeadDto, res: Response) {
    const condition: FindManyOptions<Lead> = {
      where: {},
      relations: {
        leadDetails: {
          industryId: true,
        },
        organization: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        number: true,
        organizationName: true,
        createdAt: true,
        updatedAt: true,
        leadDetails: {
          noOfAcc: true,
          currAccSoftware: true,
        },
        organization: {
          id: true,
        },
      },
      order: {
        createdAt: 'DESC',
        updatedAt: 'DESC',
      },
    };
    const baseWhere: any = {};

    if (name) baseWhere.name = ILike(`%${name}%`);
    if (email) baseWhere.email = ILike(`%${email}%`);
    if (organizationName) baseWhere.organizationName = ILike(`%${organizationName}%`);

    if (fromDate && toDate) {
      baseWhere.createdAt = Between(new Date(fromDate), new Date(toDate));
    }
    if (fromDate && toDate) {
      baseWhere.createdAt = Between(new Date(fromDate), new Date(toDate));
    } else if (fromDate) {
      baseWhere.createdAt = MoreThanOrEqual(new Date(fromDate));
    } else if (toDate) {
      baseWhere.createdAt = LessThanOrEqual(new Date(toDate));
    }
    if (search && !search.includes('=') && !search.includes('&')) {
      if (Object.keys(baseWhere).length) {
        condition.where = [{ name: ILike(`%${search}%`) }, { email: ILike(`%${search}%`) }, { organizationName: ILike(`%${search}%`) }, baseWhere];
      } else {
        condition.where = [{ name: ILike(`%${search}%`) }, { email: ILike(`%${search}%`) }, { organizationName: ILike(`%${search}%`) }];
      }
    } else {
      condition.where = baseWhere;
    }

    if (page && limit) {
      condition.skip = (+page - 1) * +limit;
      condition.take = +limit;
    }

    const [data, totalCount] = await this.leadRepository.findAndCount(condition);

    const result = data.map(lead => ({
      ...lead,
      status: lead.organization ? 'yes' : 'no',
    }));

    if (CommonUtils.toBoolean(exportData)) {
      const exportResponse = [];
      result.forEach(item => {
        exportResponse.push({
          Name: item.name,
          Email: item.email,
          'Mobile Number': item.number,
          'Organization Name': item.organizationName,
          'No. of Acc': item?.leadDetails?.noOfAcc ?? null,
          'Current Software': item?.leadDetails?.currAccSoftware ?? null,
          'Industry Name': item?.leadDetails?.industryId?.name ?? null,
          Status: item.status,
        });
      });

      await ExcelUtils.generateExcel(exportResponse, 'Subscription', exportFileType || 'xlsx', res);
    } else {
      return { data: result, totalCount };
    }
  }
}

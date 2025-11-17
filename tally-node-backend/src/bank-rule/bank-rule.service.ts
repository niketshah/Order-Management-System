import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import moment from 'moment';
import { CreateRuleDto } from 'src/bank-rule/dto/create-rule.dto';
import { ListRuleDto } from 'src/bank-rule/dto/list-rule.dto';
import { UpdateRuleDto } from 'src/bank-rule/dto/update-rule.dto';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { Company } from 'src/entities/company.entity';
import { RuleMaster } from 'src/entities/ruleMaster.entity';
import { User } from 'src/entities/user.entity';
import { EntityManager, ILike, Repository } from 'typeorm';

@Injectable()
export class BankRuleService {
  constructor(
    private entityManager: EntityManager,

    @InjectRepository(RuleMaster)
    private readonly ruleMasterRepository: Repository<RuleMaster>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
  ) {}

  async createRule(createRuleDto: CreateRuleDto, req: any) {
    try {
      const userId = req.userDetails.userId;

      const existingRuleMaster = await this.ruleMasterRepository.findOne({
        where: {
          description: createRuleDto.description,
          company: { id: createRuleDto.companyId },
        },
      });

      if (existingRuleMaster && createRuleDto?.type) {
        const isConflict = createRuleDto?.type.some(type => existingRuleMaster.type.includes(type));

        if (isConflict) {
          throw new ConflictException(responseMessage.alreadyExists('Rule with Same Description and Type'));
        }
      }

      const user = await this.userRepository.findOne({ where: { id: userId } });
      if (!user) throw new NotFoundException(responseMessage.notFoundMessage('User'));

      const company = await this.companyRepository.findOne({ where: { id: createRuleDto.companyId } });
      if (!company) throw new NotFoundException(responseMessage.notFoundMessage('Company'));

      const newRuleMaster = new RuleMaster();
      newRuleMaster.company = company;
      Object.assign(newRuleMaster, createRuleDto);
      newRuleMaster.createdBy = req.userDetails.userId;
      newRuleMaster.createdByIp = CommonUtils.getIpFromReq(req);

      const createdNewRuleMaster = await this.ruleMasterRepository.save(newRuleMaster);

      /** Instant apply new rule in this bank file statement */
      if (createRuleDto.bankFileId) {
        await this.entityManager.query('CALL UpdateBankTransactionWithRules(?, ?)', [createRuleDto.companyId, createRuleDto.bankFileId]);
      }

      return createdNewRuleMaster;
    } catch (error) {
      throw error;
    }
  }

  async findAllRule(listRuleDto: ListRuleDto) {
    try {
      const {
        companyId,
        page,
        limit,
        searchAccountNumber,
        searchFromDate,
        searchToDate,
        searchDescription,
        searchPaymentMode,
        searchType,
        searchFromAmount,
        searchToAmount,
        searchPartyLedger,
      } = listRuleDto;

      const condition: any = {
        cache: false,
        where: {},
      };

      const whereConditions: any = {
        company: { id: +companyId }, // Company filter from request
      };

      if (searchAccountNumber) {
        whereConditions.accountNumber = ILike(`%${searchAccountNumber}%`);
      }

      if (searchFromDate || searchToDate) {
        const fromDate1 = searchFromDate ? moment(searchFromDate).format('YYYY-MM-DD') : null;
        const toDate1 = searchToDate ? moment(searchToDate).format('YYYY-MM-DD') : null;
        if (fromDate1) {
          whereConditions.fromDate = fromDate1;
        }
        if (toDate1) {
          whereConditions.toDate = toDate1;
        }
      }

      if (searchDescription) {
        whereConditions.description = ILike(`%${searchDescription}%`);
      }

      if (searchPaymentMode) {
        whereConditions.paymentMode = ILike(`%${searchPaymentMode}%`);
      }
      if (searchType) {
        whereConditions.type = ILike(`%${searchType}%`);
      }
      if (searchFromAmount) {
        whereConditions.fromAmount = ILike(`%${searchFromAmount}%`);
      }
      if (searchToAmount) {
        whereConditions.toAmount = ILike(`%${searchToAmount}%`);
      }
      if (searchPartyLedger) {
        whereConditions.partyLedger = ILike(`%${searchPartyLedger}%`);
      }

      if (page && limit) {
        condition.skip = (+page - 1) * +limit;
        condition.take = +limit;
      }

      condition.where = whereConditions;

      // ✅ Fetch Data
      const [data, totalCount] = await this.ruleMasterRepository.findAndCount(condition);

      return { data, totalCount };
    } catch (error) {
      console.error('Error occurred while fetching rules:', error);
      throw error;
    }
  }

  // Update Rule
  async updateRule(id: number, updateRuleDto: UpdateRuleDto, req: any) {
    try {
      const { accountNumber, fromDate, toDate, description, paymentMode, type, fromAmount, toAmount, partyLedger, partyLedgerGUID, companyId } = updateRuleDto;

      const ruleMaster = await this.ruleMasterRepository.findOne({ where: { id, company: { id: companyId } } });

      ruleMaster.accountNumber = accountNumber;
      ruleMaster.fromDate = fromDate || null;
      ruleMaster.toDate = toDate || null;
      ruleMaster.description = description;
      ruleMaster.paymentMode = paymentMode;
      ruleMaster.type = type;
      ruleMaster.fromAmount = fromAmount;
      ruleMaster.toAmount = toAmount;
      ruleMaster.partyLedgerGUID = partyLedgerGUID;
      ruleMaster.partyLedger = partyLedger;
      ruleMaster.updatedBy = req.userDetails.userId;
      ruleMaster.updatedByIp = req.userDetails.userIpAddress;

      await this.ruleMasterRepository.save(ruleMaster);
    } catch (error) {
      throw error;
    }
  }

  // Delete Rule
  async deleteRule(id: number): Promise<void> {
    try {
      await this.ruleMasterRepository.softDelete({ id });
      return;
    } catch (error) {
      throw error;
    }
  }
}

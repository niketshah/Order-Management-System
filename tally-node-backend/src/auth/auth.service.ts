import { ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { RegisterUserDto } from './dto/register-user.dto';
import { DataSource, MoreThanOrEqual, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Lead } from 'src/entities/lead.entity';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { User } from 'src/entities/user.entity';
import { UserType } from 'src/entities/user-type.entity';
import * as generatePassword from 'generate-password';
import * as bcrypt from 'bcrypt';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { Organization } from 'src/entities/organization.entity';
import { Role } from 'src/entities/role.entity';
import { UserRole } from 'src/entities/userRole.entity';
import { Plan } from 'src/entities/plan.entity';
import { OrganizationPlanHistory } from 'src/entities/organizationPlanHistory.entity';
import { OrganizationPlanBalance } from 'src/entities/organizationPlanBalance.entity';
import moment from 'moment';
import { OrganizationCreditTransaction } from 'src/entities/organizationCreditTransaction.entity';
import { EAuditType, EEmailHTMLTemplate, EPlanType, EReportPadStart, EReportSequencePrefixType, EReportSeries, ETransactionType, EUserTypes } from 'src/common/utilities/db.utils';
import * as jwt from 'jsonwebtoken';
import { MailerService } from 'src/common/service/mailer.service';
import { LoginUserDto } from './dto/login-user.dto';
import { LoginHistory } from 'src/entities/loginHistory.entity';
import { LogoutUserDto } from './dto/logout-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { SendOtpDto } from './dto/send-otp.dto';
import { UserVerification } from 'src/entities/userVerification.entity';
import { VerifyOtpDto } from './dto/verify-otp.dto';
import { ForgotPasswordChangePasswordDto } from './dto/forgot-password-change-password.dto';
import { AuditLog } from 'src/entities/auditLog.entity';
import { AuditLogService } from 'src/audit-log/audit-log.service';
import { LookupMasterData } from 'src/entities/lookupMasterData.entity';
import { LookupMasterDataConstant } from 'src/common/constants/lookup-master-data.constant';
import { CommonConstants } from 'src/common/constants/common.constant';
import { DateUtil } from 'src/common/utilities/date.utils';
import { AgentCode } from 'src/entities/agentCode.entity';
import { data } from 'src/seed/seeder';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { UserTermsAndConditions } from 'src/entities/userTermsAndConditions.entity';
import { ReportSequencePrefixesService } from 'src/report-sequence-prefixes/report-sequence-prefixes.service';

@Injectable()
export class AuthService {
  constructor(
    private dataSource: DataSource,
    private readonly mailerService: MailerService,
    private readonly auditLogService: AuditLogService,
    private readonly reportSequencePrefixService: ReportSequencePrefixesService,

    @InjectRepository(Lead)
    private readonly leadRepository: Repository<Lead>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(UserType)
    private readonly userTypeRepository: Repository<UserType>,

    @InjectRepository(LookupMasterData)
    private readonly lookupMasterData: Repository<LookupMasterData>,

    @InjectRepository(OrganizationPlanHistory)
    private readonly organizationPlanHistoryRepository: Repository<OrganizationPlanHistory>,

    @InjectRepository(LoginHistory)
    private readonly loginHistoryRepository: Repository<LoginHistory>,

    @InjectRepository(UserVerification)
    private readonly userVerificationRepository: Repository<UserVerification>,

    @InjectRepository(AgentCode)
    private readonly agentCodeRepository: Repository<AgentCode>,
  ) {}

  async register(registerUserDto: RegisterUserDto, req: any) {
    const { leadId, userTypeId, code, ...userData } = registerUserDto;
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    try {
      const lead = await this.leadRepository.findOne({ where: { id: leadId } });

      if (!lead || !lead.otp || !lead.otpExpiry) throw new NotFoundException(responseMessage.notFoundMessage('Lead'));

      if (new Date() > new Date(lead.otpExpiry) || +registerUserDto.otp != +lead.otp) throw new NotFoundException(responseMessage.invalidField('OTP'));

      const [findUser, findUserType, ocrProvider] = await Promise.all([
        this.userRepository.findOne({ where: { email: userData.email } }),
        this.userTypeRepository.findOne({ where: { id: userTypeId } }),
        this.lookupMasterData.findOne({ where: { actualValue: LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.OCR_PROVIDER.ACCOMATION } }),
      ]);

      if (findUser) throw new ConflictException(responseMessage.alreadyExists('Email'));

      if (!findUserType) throw new ConflictException(responseMessage.notFoundMessage('User Type'));

      if (!ocrProvider) throw new ConflictException(responseMessage.notFoundMessage('OCR Provider'));

      const generatedPassword = generatePassword.generate({
        length: 8,
        numbers: true,
        uppercase: true,
        lowercase: true,
      });

      const hashedPassword = await bcrypt.hash(generatedPassword, 10);

      const yearMonth = moment(new Date()).format('YYYYMM');

      const currentMonthCount = await this.reportSequencePrefixService.upsertPrefix(EReportSequencePrefixType.USER_INFO, yearMonth, queryRunner.manager);

      const totalCount = await this.reportSequencePrefixService.upsertPrefix(EReportSequencePrefixType.USER_INFO, 'Total', queryRunner.manager);

      const prefix = `${EReportSeries.USER_INFO}-${yearMonth}-${String(currentMonthCount).padStart(EReportPadStart.monthCount, '0')}-${String(totalCount).padStart(EReportPadStart.totalCount, '0')}`;

      const newUser = new User();
      Object.assign(newUser, userData);
      newUser.password = hashedPassword;
      newUser.displayName = userData.name;
      newUser.userTypeId = findUserType;
      newUser.createdByIp = CommonUtils.getIpFromReq(req);
      newUser.leadId = leadId;
      newUser.userReportPrefix = prefix;
      let tokenData;

      try {
        await queryRunner.startTransaction();

        let agentCode = await this.agentCodeRepository.findOne({ where: { agentCode: code } });

        if (!agentCode) {
          agentCode = await this.agentCodeRepository.findOne({ where: { agentCode: data.agentCode.agentCode } });
        }

        lead.otp = null;
        lead.otpExpiry = null;
        lead.updatedByIp = CommonUtils.getIpFromReq(req);
        await queryRunner.manager.save(Lead, lead);

        const yearMonth = moment(new Date()).format('YYYYMM');

        const currentMonthCount = await this.reportSequencePrefixService.upsertPrefix(EReportSequencePrefixType.INSTALLATION, yearMonth, queryRunner.manager);

        const totalCount = await this.reportSequencePrefixService.upsertPrefix(EReportSequencePrefixType.INSTALLATION, 'Total', queryRunner.manager);

        const prefix = `${EReportSeries.INSTALLATION}-${yearMonth}-${String(currentMonthCount).padStart(EReportPadStart.monthCount, '0')}-${String(totalCount).padStart(EReportPadStart.totalCount, '0')}`;

        const newOrganization = new Organization();
        newOrganization.name = lead.organizationName;
        newOrganization.ocrProvider = ocrProvider;
        newOrganization.bankOcrProvider = ocrProvider;
        newOrganization.createdByIp = CommonUtils.getIpFromReq(req);
        newOrganization.leadId = leadId;
        newOrganization.agentCode = agentCode;
        newOrganization.agentCodeId = agentCode.id;
        newOrganization.intReportPrefix = prefix;
        const createdOrg = await queryRunner.manager.save(Organization, newOrganization);

        newUser.organizationId = createdOrg;
        newUser.createdByIp = CommonUtils.getIpFromReq(req);
        const createdUser = await queryRunner.manager.save(User, newUser);

        createdOrg.createdBy = createdUser.id;
        createdOrg.createdByIp = CommonUtils.getIpFromReq(req);
        await queryRunner.manager.save(Organization, createdOrg);

        const newUserTermsAndCondition = new UserTermsAndConditions();
        newUserTermsAndCondition.userId = newUser.id;
        newUserTermsAndCondition.isTermAndConditionAccepted = true;
        newUserTermsAndCondition.createdByIp = CommonUtils.getIpFromReq(req);
        await queryRunner.manager.save(UserTermsAndConditions, newUserTermsAndCondition);

        const findRole = await queryRunner.manager.findOne(Role, { where: { userTypeId: { id: userTypeId }, defaultRole: true } });

        const newUserRole = new UserRole();
        newUserRole.roleId = findRole;
        newUserRole.userId = createdUser;
        newUserRole.createdBy = newUser.id;
        newUserRole.createdByIp = CommonUtils.getIpFromReq(req);
        await queryRunner.manager.save(UserRole, newUserRole);

        const findPlan = await queryRunner.manager.findOne(Plan, { where: { id: registerUserDto.planId } });

        if (findPlan && findPlan.amount === 0) {
          const yearMonth = moment(new Date()).format('YYYYMM');

          const currentMonthCount = await this.reportSequencePrefixService.upsertPrefix(EReportSequencePrefixType.SUBSCRIPTION, yearMonth, queryRunner.manager);

          const totalCount = await this.reportSequencePrefixService.upsertPrefix(EReportSequencePrefixType.SUBSCRIPTION, 'Total', queryRunner.manager);

          const prefix = `${EReportSeries.SUBSCRIPTION}-${yearMonth}-${String(currentMonthCount).padStart(EReportPadStart.monthCount, '0')}-${String(totalCount).padStart(EReportPadStart.totalCount, '0')}`;

          const newOrgPlanHistory = new OrganizationPlanHistory();
          newOrgPlanHistory.organizationId = createdOrg.id;
          newOrgPlanHistory.planId = findPlan.id;
          newOrgPlanHistory.endDate = moment().add(findPlan.noOfDays, 'days').format('YYYY-MM-DD');
          newOrgPlanHistory.createdBy = createdUser.id;
          newOrgPlanHistory.createdByIp = CommonUtils.getIpFromReq(req);
          newOrgPlanHistory.subReportPrefix = prefix;
          await queryRunner.manager.save(OrganizationPlanHistory, newOrgPlanHistory);

          const newOrgPlan = new OrganizationPlanBalance();
          newOrgPlan.noOfUser = findPlan.noOfUser;
          newOrgPlan.noOfCredit = findPlan.noOfCredit;
          newOrgPlan.noOfBusiness = findPlan.noOfBusiness;
          newOrgPlan.creditBalance = findPlan.noOfCredit;
          newOrgPlan.organization = createdOrg;
          newOrgPlan.createdBy = createdUser.id;
          newOrgPlan.createdByIp = CommonUtils.getIpFromReq(req);
          await queryRunner.manager.save(OrganizationPlanBalance, newOrgPlan);

          const newOrganizationCreditTransaction = new OrganizationCreditTransaction();
          newOrganizationCreditTransaction.creditValue = findPlan.noOfCredit;
          newOrganizationCreditTransaction.transactionType = ETransactionType.CREDIT;
          newOrganizationCreditTransaction.closingCredit = findPlan.noOfCredit;
          newOrganizationCreditTransaction.createdBy = createdUser.id;
          newOrganizationCreditTransaction.organizationPlanBalance = newOrgPlan;
          newOrganizationCreditTransaction.createdByIp = CommonUtils.getIpFromReq(req);
          await queryRunner.manager.save(OrganizationCreditTransaction, newOrganizationCreditTransaction);
        }

        await queryRunner.commitTransaction();

        const token = {
          userId: createdUser.id,
          email: createdUser.email,
          name: createdUser.displayName,
          userTypeId: findUserType.id,
          userType: findUserType.name,
          organizationId: newOrganization.id,
          role: findRole.name,
          tokenVersion: createdUser.tokenVersion,
        };

        tokenData = jwt.sign({ token }, process.env.JWT_SECRET, {
          expiresIn: DateUtil.getTimeDifferentOf12Am(),
        });

        const AuditUser = {
          email: createdUser.email,
          number: createdUser.number,
          organizationId: createdUser.organizationId.name,
          userType: createdUser.userTypeId.name,
          displayName: createdUser.displayName,
          createdByIp: createdUser.createdByIp,
          id: createdUser.id,
          status: createdUser.status,
        };
        const newAuditLog = new AuditLog();
        newAuditLog.action = EAuditType.CREATE;
        newAuditLog.createdBy = createdUser;
        newAuditLog.entityName = this.userRepository.metadata.tableName;
        newAuditLog.p_key = createdUser.id;
        newAuditLog.newData = JSON.stringify(AuditUser);
        newAuditLog.organizationId = createdOrg.id;
        this.auditLogService.createAuditLog(newAuditLog);
      } catch (e) {
        await queryRunner.rollbackTransaction();
        throw e;
      }

      const html = this.mailerService.getHtmlTextForMail(EEmailHTMLTemplate.SIGNUP_CONFIRMATION, {
        email: newUser.email,
        password: generatedPassword,
        userType: findUserType.name,
      });
      await this.mailerService.sendMail(newUser.email, CommonConstants.MailSubject.SIGNUP_CONFIRMATION, '', html);

      return {
        token: tokenData,
        isExpiredPlan: true,
      };
    } catch (error) {
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async login(loginUserDTO: LoginUserDto, req: any) {
    try {
      const user = await this.userRepository.findOne({
        where: { email: loginUserDTO.email },
        relations: {
          lead: {
            userTypeId: true,
          },
          organizationId: true,
          userTypeId: true,
          userRoles: { roleId: true },
        },
      });

      if (!user) throw new UnauthorizedException(responseMessage.invalidField('username/email or password'));

      if (bcrypt.compareSync(loginUserDTO.password, user.password)) {
        const token = {
          userId: user.id,
          email: user.email,
          name: user.displayName,
          userTypeId: user.userTypeId.id,
          userType: user.userTypeId.name,
          organizationId: user.organizationId?.id,
          role: user.userRoles?.length ? user.userRoles[0].roleId.name : '',
          loginFrom: loginUserDTO.loginFrom,
          isSapOrganization: user.organizationId?.isSapOrganization,
          tokenVersion: user.tokenVersion,
        };

        // expire every token at 12:00 AM
        const tokenData = jwt.sign({ token }, process.env.JWT_SECRET, {
          expiresIn: DateUtil.getTimeDifferentOf12Am(),
        });

        const resObj = {
          token: tokenData,
        };

        if (EUserTypes.SUPER_ADMIN !== user.userTypeId.name) {
          const activePlan = await this.organizationPlanHistoryRepository.findOne({
            where: {
              organizationId: user.organizationId.id,
              endDate: MoreThanOrEqual(moment().format('YYYY-MM-DD')),
              plan: {
                planType: EPlanType.BASE_PLAN,
              },
            },
          });
          if (!activePlan) {
            return {
              token: tokenData,
              isExpiredPlan: true,
            };
          }
        }

        const loginHistory = new LoginHistory();
        loginHistory.loginFrom = loginUserDTO.loginFrom;
        loginHistory.createdBy = user;
        loginHistory.createdByIp = CommonUtils.getIpFromReq(req);
        loginHistory.token = tokenData;
        loginHistory.createdAt = new Date();
        loginHistory.updatedAt = new Date();
        await this.loginHistoryRepository.save(loginHistory);

        return resObj;
      }

      throw new UnauthorizedException(responseMessage.invalidField('username/email or password'));
    } catch (error) {
      throw error;
    }
  }

  async logout(logoutUserDto: LogoutUserDto, req: ExtendedRequest) {
    try {
      const { token } = logoutUserDto;
      const loginHistory = await this.loginHistoryRepository.findOne({
        where: { token },
      });

      if (loginHistory) {
        await this.loginHistoryRepository.softDelete({
          token,
        });
      }
      await this.userRepository.increment({ id: req.userDetails.userId }, 'tokenVersion', 1);
      return;
    } catch (error) {
      throw error;
    }
  }

  async changePassword(changePasswordDto: ChangePasswordDto, req: any) {
    try {
      const userId = req.userDetails.userId;
      if (!userId) throw new NotFoundException(responseMessage.notFoundMessage('User'));

      const userData = await this.userRepository.findOne({
        where: { id: userId },
      });
      if (!userData) throw new NotFoundException(responseMessage.notFoundMessage('User'));

      if (!bcrypt.compareSync(changePasswordDto.oldPassword, userData.password)) throw new NotFoundException(responseMessage.invalidField('Old Password'));

      if (bcrypt.compareSync(changePasswordDto.newPassword, userData.password)) throw new NotFoundException('Old password & new password cannot be same!');

      const hashedPassword = await bcrypt.hash(changePasswordDto.newPassword, 10);

      userData.password = hashedPassword;
      userData.updatedByIp = CommonUtils.getIpFromReq(req);
      await this.userRepository.save(userData);
    } catch (error) {
      throw error;
    }
  }

  async sendOtp(sendOtpDto: SendOtpDto, req: any) {
    const { email } = sendOtpDto;
    try {
      const userData = await this.userRepository.findOne({ where: { email } });
      if (!userData) throw new NotFoundException(responseMessage.notFoundMessage('User'));

      let userVerification = await this.userVerificationRepository.findOne({
        where: { email },
      });

      if (!userVerification) userVerification = new UserVerification();

      const otp = CommonUtils.generateRandomNumber(6);
      const now = new Date();
      const otpExpiry = new Date(now.getTime() + 10 * 60 * 1000); // 10 minutes from now

      userVerification.otp = otp;
      userVerification.email = email;
      userVerification.otpExpiry = otpExpiry;
      userVerification.createdAt = now;
      userVerification.updatedAt = now;
      userVerification.createdBy = userData;
      userVerification.userId = userData;
      userVerification.isVerified = false;
      if (!userVerification) userVerification.createdByIp = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
      if (userVerification) userVerification.updatedByIp = req.headers['x-forwarded-for'] || req.connection.remoteAddress;

      const html = this.mailerService.getHtmlTextForMail(EEmailHTMLTemplate.OTP_VERIFICATION, { email: userData.email, otp });
      await this.mailerService.sendMail(userData.email, CommonConstants.MailSubject.OTP_VERIFICATION, '', html);

      await this.userVerificationRepository.save(userVerification);
    } catch (error) {
      throw error;
    }
  }

  async verifyForgotPassowrdOtp(verifyOtpDto: VerifyOtpDto) {
    try {
      const { email, otp } = verifyOtpDto;
      const userData = await this.userRepository.findOne({ where: { email } });
      if (!userData) throw new NotFoundException(responseMessage.notFoundMessage('User'));

      const verificationData = await this.userVerificationRepository.findOne({
        where: { email },
      });
      if (!verificationData || !otp) throw new NotFoundException(responseMessage.invalidField('OTP'));

      if (new Date() < new Date(verificationData.otpExpiry) && verificationData.otp === +otp) {
        await this.userVerificationRepository.update({ id: verificationData.id }, { isVerified: true });
        return;
      }

      throw new NotFoundException(responseMessage.invalidField('OTP'));
    } catch (error) {
      throw error;
    }
  }

  async changeVerifiedPassword(forgotPasswordChangePasswordDto: ForgotPasswordChangePasswordDto, req: any) {
    try {
      const { email, newPassword, otp } = forgotPasswordChangePasswordDto;
      const userData = await this.userRepository.findOne({ where: { email } });
      if (!userData) throw new NotFoundException(responseMessage.notFoundMessage('User'));

      const verificationData = await this.userVerificationRepository.findOne({
        where: { email, otp: +otp, isVerified: true },
      });
      if (!verificationData) throw new NotFoundException(responseMessage.invalidField('OTP'));

      const hashedPassword = await bcrypt.hash(newPassword, 10);
      userData.password = hashedPassword;
      userData.updatedByIp = req.headers['x-forwarded-for'] || req.connection.remoteAddress;

      const queryRunner = this.dataSource.createQueryRunner();
      await queryRunner.connect();

      try {
        await queryRunner.startTransaction();
        await Promise.all([queryRunner.manager.remove(UserVerification, verificationData), queryRunner.manager.save(User, userData)]);
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw error;
      } finally {
        await queryRunner.release();
      }

      return;
    } catch (error) {
      throw error;
    }
  }
}

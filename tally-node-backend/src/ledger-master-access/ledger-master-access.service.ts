import { BadRequestException, ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LedgerMasterAccess } from 'src/entities/ledger-master-access.entity';
import { Repository } from 'typeorm';
import { GiveLedgerMasterAccessDto } from './dto/give-ledger-master-access.dto';
import { ExtendedRequest } from 'src/middleware/verify-token.middleware';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import * as bcrypt from 'bcrypt';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { LedgerMasterAccessLoginDto } from './dto/ledger-master-access-login.dto';
import * as jwt from 'jsonwebtoken';
import { DateUtil } from 'src/common/utilities/date.utils';

@Injectable()
export class LedgerMasterAccessService {
  @InjectRepository(LedgerMasterAccess)
  private readonly ledgerMasterAccessRepository: Repository<LedgerMasterAccess>;

  async giveLedgerMasterAccess(companyId: number, giveLedgerMasterAccessDto: GiveLedgerMasterAccessDto, req: ExtendedRequest) {
    if (!companyId) {
      throw new BadRequestException(responseMessage.requiredField('companyId'));
    }

    const { guid, mobileNo } = giveLedgerMasterAccessDto;

    const isAccessAlreadyExists = await this.ledgerMasterAccessRepository.findOne({
      where: { mobileNo },
      select: { id: true },
    });

    if (isAccessAlreadyExists) {
      throw new ConflictException(responseMessage.alreadyExists('Ledger access with this mobile'));
    }

    const hashedPassword = await bcrypt.hash(mobileNo, 10);
    const ledgerAccess = this.ledgerMasterAccessRepository.create({
      companyId,
      guid,
      mobileNo,
      password: hashedPassword,
      createdBy: req.userDetails.userId,
      createdByIp: CommonUtils.getIpFromReq(req),
    });

    await this.ledgerMasterAccessRepository.save(ledgerAccess);
  }

  async login(ledgerMasterAccessLoginDto: LedgerMasterAccessLoginDto) {
    const { mobileNo, password } = ledgerMasterAccessLoginDto;

    const ledgerMaster = await this.ledgerMasterAccessRepository.findOne({
      where: {
        mobileNo,
      },
    });

    if (!ledgerMaster) throw new UnauthorizedException(responseMessage.invalidField('mobile number or password'));

    if (bcrypt.compareSync(password, ledgerMaster.password)) {
      const token = {
        companyId: ledgerMaster.companyId,
        ledgerMasterAccessId: ledgerMaster.id,
      };

      // expire every token at 12:00 AM
      const tokenData = jwt.sign({ token }, process.env.JWT_SECRET, {
        expiresIn: DateUtil.getTimeDifferentOf12Am(),
      });

      const resObj = {
        token: tokenData,
        partyGUID: ledgerMaster.guid,
        companyId: ledgerMaster.companyId,
      };
      return resObj;
    }
    throw new UnauthorizedException(responseMessage.invalidField('mobile number or password'));
  }
}

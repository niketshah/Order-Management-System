import { HttpStatus, Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import * as jwt from 'jsonwebtoken';
import { EUserTypes } from '../common/utilities/db.utils';
import { UsersService } from 'src/users/users.service';
import { CompanyService } from 'src/company/company.service';
import { IUserDetails } from 'src/common/models/common.model';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { LedgerMasterAccess } from 'src/entities/ledger-master-access.entity';

export interface ExtendedRequest extends Request {
  userDetails?: IUserDetails;
  ledgerMasterAccess?: {
    companyId: number;
    ledgerMasterAccessId: number;
  };
}

@Injectable()
export class VerifyTokenMiddleware implements NestMiddleware {
  constructor(
    private readonly usersService: UsersService,
    private readonly companyService: CompanyService,
  ) {}

  async use(req: ExtendedRequest, res: Response, next: NextFunction) {
    try {
      await this.verifyToken(req, res, next);
    } catch (err) {
      console.error('Error in token verification:', err);
      return res.status(HttpStatus.UNAUTHORIZED).json({ message: responseMessage.unauthorized() });
    }
  }

  private async verifyToken(req: ExtendedRequest, res: Response, next: NextFunction) {
    try {
      const bearerHeader = req.headers.authorization;

      if (!bearerHeader || !bearerHeader.startsWith('Bearer ')) {
        const apiKey = req.headers['x-api-key']?.toString();
        if (!apiKey) return res.status(HttpStatus.UNAUTHORIZED).json({ message: responseMessage.unauthorized() });

        const company = await this.companyService.findByApiKey(apiKey);
        if (!company) return res.status(HttpStatus.UNAUTHORIZED).json({ message: responseMessage.unauthorized() });

        const userDetails = await this.usersService.findById(company.createdBy);
        if (!userDetails) return res.status(HttpStatus.UNAUTHORIZED).json({ message: responseMessage.unauthorized() });

        req.userDetails = {
          userId: userDetails.id,
          userIpAddress: req.headers['x-forwarded-for'] || req.connection.remoteAddress,
          organizationId: userDetails.organizationId.id,
          organizationName: userDetails.organizationId.name,
          isSapOrganization: userDetails.organizationId.isSapOrganization,
          userType: userDetails.userTypeId.name,
          apiKeyCompany: company.id,
          apiKey,
          userDisplayName: userDetails.displayName,
        };

        const payloadCompanyId = req.body.companyId || req.query.companyId || req.params.companyId;
        if (payloadCompanyId) {
          const companyIdArray = Array.isArray(payloadCompanyId) ? payloadCompanyId : [+payloadCompanyId];
          req.userDetails.companyId = companyIdArray;
          if (companyIdArray.length == 1) {
            const companyData = await this.companyService.findById(companyIdArray[0], req);
            req.userDetails.companyName = companyData.businessName;
          }
        } else {
          req.userDetails.companyId = [];
          if (req.userDetails.userType == EUserTypes.ACCOUNTANT || req.userDetails.userType == EUserTypes.BUSINESS_OWNER || req.userDetails.userType == EUserTypes.USER) {
            req.userDetails.companyId = userDetails.userCompany.map(item => item.companyId.id);
          } else {
            const { data: allCompanies } = await this.companyService.findAllComp(req.body, req, res);
            req.userDetails.companyId = allCompanies.map(item => item.id);
          }
        }
        next();
      } else {
        const token = bearerHeader.replace('Bearer ', '');

        const tokenData = jwt.verify(token, process.env.JWT_SECRET);

        const ledgerMasterAccessId = tokenData['token'].ledgerMasterAccessId;

        if (ledgerMasterAccessId) {
          const ledgerMasterAccessInfo = await this.usersService.findLedgerAccessById(ledgerMasterAccessId);
          if (!ledgerMasterAccessInfo) {
            return res.status(HttpStatus.UNAUTHORIZED).json({ message: responseMessage.unauthorized() });
          }
          req.ledgerMasterAccess = {
            companyId: ledgerMasterAccessInfo.companyId,
            ledgerMasterAccessId: ledgerMasterAccessInfo.id,
          };
          next();
          return;
        }

        const userId = tokenData['token'].userId;

        const userDetails = await this.usersService.findById(userId);

        if (!userDetails) {
          return res.status(HttpStatus.UNAUTHORIZED).json({ message: responseMessage.unauthorized() });
        }

        if (userDetails.tokenVersion !== tokenData['token'].tokenVersion) {
          return res.status(HttpStatus.UNAUTHORIZED).json({ message: responseMessage.unauthorized() });
        }

        req.userDetails = {
          userId: userDetails.id,
          userIpAddress: req.headers['x-forwarded-for'] || req.connection.remoteAddress,
          organizationId: userDetails.organizationId.id,
          organizationName: userDetails.organizationId.name,
          isSapOrganization: userDetails.organizationId.isSapOrganization,
          userType: userDetails.userTypeId.name,
          loginFrom: tokenData['token'].loginFrom,
          userDisplayName: userDetails.displayName,
        };

        if (EUserTypes.SUPER_ADMIN === req.userDetails.userType) {
          next();
          return;
        }

        const payloadUserId = req.body.userId || req.query.userId || req.params.userId;
        if (payloadUserId) {
          const userIdArray = Array.isArray(payloadUserId) ? payloadUserId : [payloadUserId];
          const unAuthorizedUser = await this.usersService.findUnauthorized(userIdArray, userDetails.organizationId.id);
          if (unAuthorizedUser) return res.status(HttpStatus.UNAUTHORIZED).json({ message: responseMessage.unauthorized() });
        }

        const payloadCompanyId = req.body.companyId || req.query.companyId || req.params.companyId;

        if (payloadCompanyId) {
          const companyIdArray = Array.isArray(payloadCompanyId) ? payloadCompanyId : [payloadCompanyId];
          const unAuthorizedCompany = await this.companyService.findUnauthorized(companyIdArray, userDetails.organizationId.id);
          if (unAuthorizedCompany) return res.status(HttpStatus.UNAUTHORIZED).json({ message: responseMessage.unauthorized() });
          req.userDetails.companyId = companyIdArray;
          if (companyIdArray.length == 1) {
            const companyData = await this.companyService.findById(companyIdArray[0], req);
            req.userDetails.companyName = companyData.businessName;
          }
        } else {
          req.userDetails.companyId = [];
          if (req.userDetails.userType == EUserTypes.ACCOUNTANT || req.userDetails.userType == EUserTypes.BUSINESS_OWNER || req.userDetails.userType == EUserTypes.USER) {
            req.userDetails.companyId = userDetails.userCompany.map(item => item.companyId.id);
          } else {
            const { data: allCompanies } = await this.companyService.findAllComp(req.body, req, res);
            req.userDetails.companyId = allCompanies.map(item => item.id);
          }
        }

        next();
      }
    } catch (err) {
      return res.status(HttpStatus.UNAUTHORIZED).json({ message: responseMessage.unauthorized() });
    }
  }
}

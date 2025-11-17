import { BadRequestException, ConflictException, HttpException, HttpStatus, Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { SocketConstants } from 'src/common/constants/socket.constant';
import { CommonService } from 'src/common/service/common.service';
import { S3Service } from 'src/common/service/s3.service';
import { EExpenseProcessStatus, EMasterDataType, ESaleProcessStatus, EExpenseType, ESaleType, EBankFileStatus } from 'src/common/utilities/db.utils';
import { LookupMasterDataConstant } from 'src/common/constants/lookup-master-data.constant';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { SocketUtils } from 'src/common/utilities/socket.utils';
import { Company } from 'src/entities/company.entity';
import { TallyMasterData } from 'src/entities/tallyMasterData.entity';
import { TallyXml } from 'src/entities/tallyXml.entity';
import { AuthenticatedSocket, ITallyCompanyModel } from 'src/gateways/gateway.adapter';
import { Repository } from 'typeorm';
import { SocketHelperService } from './helper/socket.helper.service';
import { Expense } from 'src/entities/expense.entity';
import { CommonUtils } from 'src/common/utilities/common.utils';
import { Sale } from 'src/entities/sale.entity';
import { BankTransaction } from 'src/entities/bank-transaction.entity';
import { StockMaster } from 'src/entities/stock-master.entity';
import { LedgerMaster } from 'src/entities/ledger-master.entity';

@Injectable()
export class SocketService {
  constructor(
    private readonly s3Service: S3Service,
    private readonly commonService: CommonService,
    private readonly socketHelperService: SocketHelperService,

    @InjectRepository(TallyXml)
    private readonly tallyXmlRepository: Repository<TallyXml>,

    @InjectRepository(TallyMasterData)
    private readonly tallyMasterDataRepository: Repository<TallyMasterData>,

    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,

    @InjectRepository(Expense)
    private readonly expenseRepository: Repository<Expense>,

    @InjectRepository(Sale)
    private readonly saleRepository: Repository<Sale>,

    @InjectRepository(BankTransaction)
    private readonly bankTransactionRepository: Repository<BankTransaction>,

    @InjectRepository(StockMaster)
    private readonly stockMasterRepository: Repository<StockMaster>,

    @InjectRepository(LedgerMaster)
    private readonly ledgerMasterRepository: Repository<LedgerMaster>,
  ) {}

  async selectOrganization(client: AuthenticatedSocket) {
    // Join the new organization room
    client.join(SocketUtils.getOrganizationRoomId(client.userDetails.organizationId));
  }

  async selectCompany(event: string, data: { companyId: number }, client: AuthenticatedSocket) {
    const { companyId } = data;

    // Fetch company details
    const companyInfo = await this.companyRepository.findOne({
      where: { id: companyId, tallyCompany: { companyId } },
      relations: { tallyCompany: true },
      select: { id: true, businessName: true, tallyCompany: { tallyGuid: true, tallyCompanyName: true } },
    });

    if (!companyInfo) {
      return;
    }

    // Leave all previous company rooms
    SocketUtils.leaveAllCompanyRoom(client);

    // Join the new company room
    client.join(SocketUtils.getCompanyRoomId(companyId));
    client.companyId = companyId;
    if (companyInfo.tallyCompany) {
      client.tallyCompany = {
        tallyCompanyName: companyInfo.tallyCompany.tallyCompanyName,
        tallyGuid: companyInfo.tallyCompany.tallyGuid,
        socketId: client.id,
      };
    }
  }

  /**
   * Method which will called from angular to send trigger to exc for fetching data from tally
   * @param event
   * @param data
   * @param client
   */
  async handleGetXmlDataRequest(
    event: string,
    data: { xmlType: string; companyId: number; tallySelectedCompany: ITallyCompanyModel[]; myJsonObject: any; isDirectResponse: boolean; requestId: string },
    client: AuthenticatedSocket,
  ) {
    const { xmlType, companyId, tallySelectedCompany, myJsonObject, isDirectResponse = false, requestId } = data;
    const mappedTallyGuid: string = client.tallyCompany?.tallyGuid;
    const mappedTallyCompanyName: string = client.tallyCompany?.tallyCompanyName;
    if (!xmlType) {
      throw new BadRequestException(responseMessage.requiredField('xmlType'));
    }

    if (xmlType !== SocketConstants.XML_FILE_TYPE.GET_ALL_COMPANY && xmlType !== SocketConstants.XML_FILE_TYPE.GET_CURRENT_COMPANY) {
      if (!companyId) {
        throw new BadRequestException(responseMessage.requiredField('companyId'));
      }
      await this.validateCompanyGuidAndMappedGuid(companyId, mappedTallyGuid, mappedTallyCompanyName, tallySelectedCompany);
    }

    const tallyXmlInfo = await this.tallyXmlRepository.findOne({ where: { xmlType } });

    if (!tallyXmlInfo) {
      throw new BadRequestException(responseMessage.notFoundMessage('tallyXmlInfo'));
    }

    let xmlText = await this.commonService.readXmlDataFromS3(tallyXmlInfo.filePath, process.env.AWS_XML_BUCKET);
    if (isDirectResponse) {
      if (xmlType == SocketConstants.XML_FILE_TYPE.GET_AGAINST_REFERENCE_BY_LEDGER) {
        const parsedXml = xmlText.replaceAll('${tallyCompanyName}', client.tallyCompany.tallyCompanyName || '').replaceAll('${ledgerName}', myJsonObject.ledgerName || '');

        xmlText = parsedXml;
      } else if (xmlType == SocketConstants.XML_FILE_TYPE.GET_INVENTORY_VOUCHER_BY_LEDGER) {
        const parsedXml = xmlText.replaceAll('${ledgerName}', myJsonObject.ledgerName || '');

        xmlText = parsedXml;
      }
    }

    /** Send This response to connected user's exe for finding data from tally */
    SocketUtils.sendSocketResponseToRoom(client, SocketUtils.getSocketExcRoomId(client.userDetails.userId), {
      data: {
        isDirectResponse,
        requestId,
        xmlText,
        xmlType,
        mappedTallyGuid,
        mappedTallyCompanyName,
        companyId: companyId ? +companyId : null,
      },
      event: SocketConstants.EVENT_TYPE.FIND_XML_DATA_FROM_EXC,
      requestId,
    });
  }

  /**
   * Method which will called from exc to save requested data from tally
   * @param event
   * @param data
   * @param client
   */
  async createTallyDataRequest(
    event: string,
    data: {
      mappedTallyGuid: string;
      mappedTallyCompanyName: string;
      tallyResponseXml: string;
      xmlType: string;
      companyId: number;
      tallySelectedCompany: ITallyCompanyModel[];
      isDirectResponse: boolean;
      requestId: string;
    },
    client: AuthenticatedSocket,
  ) {
    const { tallyResponseXml, xmlType, companyId, mappedTallyGuid, mappedTallyCompanyName, tallySelectedCompany, isDirectResponse = false, requestId } = data;
    try {
      if (!tallyResponseXml) {
        throw new BadRequestException(responseMessage.requiredField('tallyResponseXml'));
      }
      if (!xmlType) {
        throw new BadRequestException(responseMessage.requiredField('xmlType'));
      }

      /** Unzip and fetch xml text */
      const unzippedXml = CommonUtils.readFileDataFromZipBase64(tallyResponseXml, 'tallyResponseXml.xml');

      if (!unzippedXml) {
        throw new BadRequestException(responseMessage.notFoundMessage('unzippedXml'));
      }

      const masterDataType: EMasterDataType = this.socketHelperService.getMasterDataTypeFromXmlType(xmlType);

      if (!masterDataType) {
        throw new ConflictException(responseMessage.notFoundMessage('masterDataType'));
      }

      /** Create json File */
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const fileName = `${masterDataType}_${uniqueSuffix}.json`;
      let filePath: string;

      if (xmlType === SocketConstants.XML_FILE_TYPE.GET_ALL_COMPANY || xmlType === SocketConstants.XML_FILE_TYPE.GET_CURRENT_COMPANY) {
        filePath = `${client.userDetails.organizationName}-${client.userDetails.organizationId}/tallyCompany/${fileName}.gz`;
      } else {
        if (!companyId) {
          throw new BadRequestException(responseMessage.requiredField('companyId'));
        }
        const companyInfo: Company = await this.validateCompanyGuidAndMappedGuid(companyId, mappedTallyGuid, mappedTallyCompanyName, tallySelectedCompany);
        filePath = `${client.userDetails.organizationName}-${client.userDetails.organizationId}/${companyInfo.businessName}-${companyInfo.id}/${fileName}.gz`;
      }

      /** Get Json  */

      const json = await this.socketHelperService.convertXmlToJson(unzippedXml, xmlType, companyId);
      if (isDirectResponse) {
        SocketUtils.sendSocketResponseToRoom(client, SocketUtils.getCompanyRoomId(companyId), {
          data: {
            json,
          },
          requestId,
          event: SocketConstants.EVENT_TYPE.POST_XML_DATA_RESPONSE_TO_JSON,
        });
      } else {
        /** Upload xml into zip in S3 */
        await this.commonService.createJsonFileFromTextAndUpload(json, filePath, fileName, process.env.AWS_MASTER_DATA_BUCKET);

        const findCondition: any = { type: masterDataType };
        if (xmlType === SocketConstants.XML_FILE_TYPE.GET_ALL_COMPANY || xmlType === SocketConstants.XML_FILE_TYPE.GET_CURRENT_COMPANY) {
          findCondition.userId = client.userDetails.userId;
        } else {
          findCondition.companyId = companyId;
        }

        /** Update Or create Tally Master Info */
        let tallyMasterDataInfo = await this.tallyMasterDataRepository.findOne({ where: findCondition });

        if (tallyMasterDataInfo) {
          await this.s3Service.deleteS3File(process.env.AWS_MASTER_DATA_BUCKET, tallyMasterDataInfo.filePath);
        } else {
          tallyMasterDataInfo = new TallyMasterData();
        }

        tallyMasterDataInfo.filePath = filePath;
        if (xmlType === SocketConstants.XML_FILE_TYPE.GET_ALL_COMPANY || xmlType === SocketConstants.XML_FILE_TYPE.GET_CURRENT_COMPANY) {
          tallyMasterDataInfo.userId = client.userDetails.userId;
        } else {
          tallyMasterDataInfo.companyId = companyId;
        }
        tallyMasterDataInfo.type = masterDataType;
        tallyMasterDataInfo.updatedAt = new Date();

        await this.tallyMasterDataRepository.save(tallyMasterDataInfo);
        if (xmlType === SocketConstants.XML_FILE_TYPE.GET_ALL_COMPANY || xmlType === SocketConstants.XML_FILE_TYPE.GET_CURRENT_COMPANY) {
          SocketUtils.sendSocketResponseToRoom(client, client.userDetails.userId.toString(), {
            data,
            event: xmlType,
            requestId,
          });
        } else {
          /** Send This response to connected user's angular for trigger from tally */
          SocketUtils.sendSocketResponseToRoom(client, SocketUtils.getCompanyRoomId(companyId), {
            data,
            event: SocketConstants.EVENT_TYPE.TALLY_DATA_RECEIVED_FROM_EXC,
            requestId,
          });
        }
      }
    } catch (error) {
      /** Send This response to user's angular for trigger from tally */
      SocketUtils.sendSocketResponseToRoom(client, client.userDetails.userId.toString(), {
        data,
        status: error.status || 500,
        message: error.message || responseMessage.internalServerError(),
        event: SocketConstants.EVENT_TYPE.TALLY_DATA_RECEIVED_FROM_EXC,
        requestId,
      });
      throw error;
    }
    return;
  }

  handleTallyCompanyGuid(event: string, data: ITallyCompanyModel[], client: AuthenticatedSocket) {
    SocketUtils.sendSocketResponseToRoom(client, client.userDetails.userId.toString(), {
      data,
      event: event,
    });
  }

  async validateCompanyGuidAndMappedGuid(companyId: number, mappedTallyGuid: string, mappedTallyCompanyName: string, tallySelectedCompany: ITallyCompanyModel[]) {
    if (!mappedTallyGuid) {
      throw new BadRequestException(responseMessage.requiredField('mappedTallyGuid'));
    }
    if (!mappedTallyCompanyName) {
      throw new BadRequestException(responseMessage.requiredField('mappedTallyCompanyName'));
    }
    const companyInfo = await this.companyRepository.findOne({
      where: { id: companyId, tallyCompany: { tallyGuid: mappedTallyGuid, companyId, tallyCompanyName: mappedTallyCompanyName } },
      relations: { tallyCompany: true },
      select: { id: true, businessName: true, tallyCompany: { tallyGuid: true, tallyCompanyName: true } },
    });
    if (!companyInfo) {
      throw new BadRequestException(responseMessage.subscribeCompanyWithTally());
    }
    if (-1 === tallySelectedCompany.findIndex(e => e.tallyGuid === mappedTallyGuid && e.tallyCompanyName === mappedTallyCompanyName)) {
      throw new BadRequestException(responseMessage.openExe());
    }
    return companyInfo;
  }

  async createTallyPostDataRequest(
    event: string,
    data: { jsonData: { [key: string]: any }; xmlType: string; companyId: number; tallySelectedCompany: ITallyCompanyModel[]; requestId: string },
    client: AuthenticatedSocket,
  ) {
    const { jsonData, xmlType, companyId, tallySelectedCompany, requestId } = data;
    try {
      const mappedTallyGuid: string = client.tallyCompany?.tallyGuid;
      const mappedTallyCompanyName: string = client.tallyCompany?.tallyCompanyName;

      if (!xmlType) {
        throw new BadRequestException(responseMessage.requiredField('xmlType'));
      }

      if (!companyId) {
        throw new BadRequestException(responseMessage.requiredField('companyId'));
      }

      await this.validateCompanyGuidAndMappedGuid(companyId, mappedTallyGuid, mappedTallyCompanyName, tallySelectedCompany);

      if (
        xmlType !== SocketConstants.XML_FILE_TYPE.POST_MASTER_DATA &&
        xmlType !== SocketConstants.XML_FILE_TYPE.POST_COMPANY_STOCK &&
        xmlType !== SocketConstants.XML_FILE_TYPE.POST_COMPANY_LEDGER &&
        xmlType !== SocketConstants.XML_FILE_TYPE.GET_STOCK_ITEMS
      ) {
        const [existUnSyncStockLedger, existUnSyncPartyLedger] = await Promise.all([
          this.stockMasterRepository.findOne({ where: { companyId, isSync: false } }),
          this.ledgerMasterRepository.findOne({ where: { companyId, isSync: false } }),
        ]);

        if (existUnSyncStockLedger || existUnSyncPartyLedger) {
          throw new HttpException(
            {
              statusCode: HttpStatus.UNPROCESSABLE_ENTITY, // 422 Unprocessable
              message: 'Sync is pending',
              data: {
                existUnSyncStockLedger: !!existUnSyncStockLedger,
                existUnSyncPartyLedger: !!existUnSyncPartyLedger,
              },
              error: responseMessage.requiredField('Some Pending unSync ledgers'),
            },
            HttpStatus.UNPROCESSABLE_ENTITY,
          );
        }
      }

      await this.validateCompanyGuidAndMappedGuid(companyId, mappedTallyGuid, mappedTallyCompanyName, tallySelectedCompany);

      let xmlTypeName = null;
      if (SocketConstants.XML_FILE_TYPE.POST_MASTER_DATA === xmlType) {
        xmlTypeName = jsonData?.xmlType;
      } else if (client.userDetails.isSapOrganization && SocketConstants.XML_FILE_TYPE.POST_SALES_WITH_ITEM === xmlType) {
        xmlTypeName = SocketConstants.XML_FILE_TYPE.POST_SAP_SALES_WITH_ITEM;
      } else {
        xmlTypeName = xmlType;
      }

      if (!xmlTypeName) {
        throw new BadRequestException(responseMessage.notFoundMessage('xmlTypeName'));
      }

      const tallyXmlInfo = await this.tallyXmlRepository.findOne({ where: { xmlType: xmlTypeName } });

      if (!tallyXmlInfo) {
        throw new BadRequestException(responseMessage.notFoundMessage('tallyXmlInfo'));
      }

      let getXmlText: string = await this.commonService.readXmlDataFromS3(tallyXmlInfo.filePath, process.env.AWS_XML_BUCKET);

      const xmlText = await this.socketHelperService.convertJsonToXml(jsonData, xmlType, getXmlText, client.tallyCompany, client);

      SocketUtils.sendSocketResponseToRoom(client, SocketUtils.getSocketExcRoomId(client.userDetails.userId), {
        data: {
          xmlText,
          xmlType,
          mappedTallyGuid,
          mappedTallyCompanyName,
          companyId: +companyId,
          jsonData,
          requestId,
        },
        event: SocketConstants.EVENT_TYPE.POST_XML_DATA_TO_EXE,
        requestId,
      });
    } catch (error) {
      throw error;
    }
    return;
  }

  async createMultipleTallyPostDataRequest(
    event: string,
    data: { type: string; companyId: number; tallySelectedCompany: ITallyCompanyModel[]; requestId: string },
    client: AuthenticatedSocket,
  ) {
    const { type, companyId, tallySelectedCompany, requestId } = data;
    try {
      const mappedTallyGuid: string = client.tallyCompany?.tallyGuid;
      const mappedTallyCompanyName: string = client.tallyCompany?.tallyCompanyName;

      if (!type) {
        throw new BadRequestException(responseMessage.requiredField('type'));
      }
      if (!companyId) {
        throw new BadRequestException(responseMessage.requiredField('companyId'));
      }

      await this.validateCompanyGuidAndMappedGuid(companyId, mappedTallyGuid, mappedTallyCompanyName, tallySelectedCompany);
      if (type == 'expense') {
        const expenseData = await this.expenseRepository.find({
          where: { processStatus: EExpenseProcessStatus.APPROVED, companyId: companyId },
        });
        for (const expense of expenseData) {
          let xmlType = '';
          let jsonData: { expenseId: number } | null = null; // Initialize as null
          if (expense.expenseType === EExpenseType.WITH_ITEM) {
            xmlType = SocketConstants.XML_FILE_TYPE.POST_EXPENSE_WITH_ITEM;
            jsonData = { expenseId: expense.id };
          } else if (expense.expenseType === EExpenseType.WITHOUT_ITEM) {
            xmlType = SocketConstants.XML_FILE_TYPE.POST_EXPENSE_WITHOUT_ITEM;
            jsonData = { expenseId: expense.id };
          } else {
            xmlType = SocketConstants.XML_FILE_TYPE.POST_EXPENSE_JOURNAL;
            jsonData = { expenseId: expense.id };
          }
          await this.createTallyPostDataRequest(event, { jsonData, xmlType, companyId, tallySelectedCompany, requestId }, client);
        }
      } else if (type == 'sales') {
        const salesData = await this.saleRepository.find({
          where: { processStatus: ESaleProcessStatus.APPROVED, companyId: companyId },
        });
        for (const sales of salesData) {
          let xmlType = '';
          let jsonData: { salesId: number } | null = null; // Initialize as null
          if (sales.saleType === ESaleType.WITH_ITEM) {
            xmlType = SocketConstants.XML_FILE_TYPE.POST_SALES_WITH_ITEM;
            jsonData = { salesId: sales.id };
          } else if (sales.saleType === ESaleType.WITHOUT_ITEM) {
            xmlType = SocketConstants.XML_FILE_TYPE.POST_SALES_WITHOUT_ITEM;
            jsonData = { salesId: sales.id };
          } else {
            xmlType = SocketConstants.XML_FILE_TYPE.POST_SALES_JOURNAL;
            jsonData = { salesId: sales.id };
          }
          await this.createTallyPostDataRequest(event, { jsonData, xmlType, companyId, tallySelectedCompany, requestId }, client);
        }
      } else {
        const bankData = await this.bankTransactionRepository.find({
          where: { processStatus: EBankFileStatus.APPROVED, companyId: companyId },
        });

        for (const bank of bankData) {
          let xmlType = '';
          let jsonData: { transactionId: number } | null = null; // Initialize as null

          if (bank.type === LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.BANK_TRANSACTION_TYPE.PAYMENT) {
            xmlType = SocketConstants.XML_FILE_TYPE.BANK_PAYMENT;
            jsonData = { transactionId: bank.id };
          } else if (bank.type === LookupMasterDataConstant.LOOKUP_MASTER_DATA_CD.BANK_TRANSACTION_TYPE.RECEIPT) {
            xmlType = SocketConstants.XML_FILE_TYPE.BANK_RECEIPT;
            jsonData = { transactionId: bank.id };
          } else {
            xmlType = SocketConstants.XML_FILE_TYPE.BANK_CONTRA;
            jsonData = { transactionId: bank.id };
          }
          await this.createTallyPostDataRequest(event, { jsonData, xmlType, companyId, tallySelectedCompany, requestId }, client);
        }
      }
    } catch (error) {
      /** Send This response to connected user's angular for trigger from tally */
      SocketUtils.sendSocketResponse(client, {
        data,
        status: error.status || 500,
        message: error.message || responseMessage.internalServerError(),
        event: SocketConstants.EVENT_TYPE.TALLY_DATA_RECEIVED_FROM_EXC,
        requestId,
      });
      throw error;
    }
    return;
  }

  async handleTallyPostDataResponse(
    event: string,
    data: {
      success: boolean;
      jsonData: object;
      mappedTallyGuid: string;
      mappedTallyCompanyName: string;
      tallyResponseXml: string;
      xmlType: string;
      companyId: number;
      tallySelectedCompany: ITallyCompanyModel[];
      requestId: string;
    },
    client: AuthenticatedSocket,
  ) {
    const { success, tallyResponseXml, xmlType, companyId, mappedTallyGuid, mappedTallyCompanyName, tallySelectedCompany, jsonData, requestId } = data;

    try {
      if (!xmlType) {
        throw new BadRequestException(responseMessage.requiredField('xmlType'));
      }
      if (!companyId) {
        throw new BadRequestException(responseMessage.requiredField('companyId'));
      }
      if (!tallyResponseXml) {
        throw new BadRequestException(responseMessage.requiredField('tallyResponseXml'));
      }

      /** Unzip and fetch xml text */
      const unzippedXml = CommonUtils.readFileDataFromZipBase64(tallyResponseXml, 'tallyResponseXml.xml');

      if (!unzippedXml) {
        throw new BadRequestException(responseMessage.notFoundMessage('unzippedXml'));
      }

      await this.validateCompanyGuidAndMappedGuid(companyId, mappedTallyGuid, mappedTallyCompanyName, tallySelectedCompany);

      if (success) {
        const json = await this.socketHelperService.convertXmlToJson(unzippedXml, xmlType, companyId);

        await this.socketHelperService.updateInvoiceAfterTallyResponse(xmlType, jsonData, json.errorMsg || '', client);

        /** Send This response to connected user's angular for trigger from tally */
        SocketUtils.sendSocketResponseToRoom(client, SocketUtils.getCompanyRoomId(companyId), {
          data: {
            isCreated: json.isCreated,
            errorMsg: json.errorMsg,
            xmlType,
            requestId,
          },
          event: SocketConstants.EVENT_TYPE.POST_XML_DATA_RESPONSE,
          requestId,
        });
      } else {
        throw new InternalServerErrorException(unzippedXml);
      }
    } catch (error) {
      const errorMsg = error.message || responseMessage.internalServerError();
      /** Send This response to connected user's angular for trigger from tally */
      SocketUtils.sendSocketResponse(client, {
        data,
        status: error.status || 500,
        message: errorMsg,
        event: SocketConstants.EVENT_TYPE.TALLY_DATA_RECEIVED_FROM_EXC,
        requestId,
      });
      await this.socketHelperService.updateInvoiceAfterTallyResponse(xmlType, jsonData, errorMsg, client);
      throw error;
    }
    return;
  }
}

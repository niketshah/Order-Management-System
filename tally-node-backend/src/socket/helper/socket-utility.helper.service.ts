import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import moment from 'moment';
import { CommonService } from 'src/common/service/common.service';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';
import { BankTransaction } from 'src/entities/bank-transaction.entity';
import { CompanyNarrationConfig } from 'src/entities/companyNarrationConfig.entity';
import { TallyXml } from 'src/entities/tallyXml.entity';
import { User } from 'src/entities/user.entity';
import { AuthenticatedSocket } from 'src/gateways/gateway.adapter';
import { In, Repository } from 'typeorm';

@Injectable()
export class SocketUtilityHelperService {
  constructor(
    private readonly commonService: CommonService,

    @InjectRepository(CompanyNarrationConfig)
    private readonly companyNarrationConfigRepository: Repository<CompanyNarrationConfig>,

    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    @InjectRepository(TallyXml)
    private readonly tallyXmlRepository: Repository<TallyXml>,
  ) {}

  async generateNarration(expenseInfo: any, type: 'sales' | 'expense', clientDetails: AuthenticatedSocket) {
    let wholeExpenseNarrationTag = '';
    const companyConfig = await this.companyNarrationConfigRepository.findOne({
      where: { companyId: expenseInfo.company.id, type },
    });

    wholeExpenseNarrationTag = expenseInfo.narration || '';

    if (companyConfig?.narrationText) {
      const approvedByUserDetails = await this.userRepository.findOne({
        where: { id: clientDetails.userDetails.userId },
      }); //Socket client user id

      const formattedCreatedAt = moment(expenseInfo.createdAt).format('DD-MM-YYYY HH:mm:ss');
      const formattedUpdatedAt = moment(expenseInfo.createdAt).format('DD-MM-YYYY HH:mm:ss');
      // Get the custom narration from the database
      wholeExpenseNarrationTag += ' ' + companyConfig.narrationText;
      return wholeExpenseNarrationTag
        .replaceAll('@createdDate', formattedCreatedAt)
        .replaceAll('@updatedDate', formattedUpdatedAt)
        .replaceAll('@approvedByUser', approvedByUserDetails?.displayName || '')
        .replaceAll('@uploadedByUser', expenseInfo?.createdByUser?.displayName || '');
    }

    return wholeExpenseNarrationTag;
  }

  async generateBankNarration(transactionInfo: BankTransaction, clientDetails: AuthenticatedSocket) {
    let wholeExpenseNarrationTag = '';
    const companyConfig = await this.companyNarrationConfigRepository.findOne({
      where: { companyId: transactionInfo.company.id, type: 'bank' },
    });

    wholeExpenseNarrationTag = transactionInfo.description || '';

    if (companyConfig?.narrationText) {
      const approvedByUserDetails = await this.userRepository.findOne({
        where: { id: clientDetails.userDetails.userId },
      }); //Socket client user id

      const formattedCreatedAt = moment(transactionInfo.createdAt).format('DD-MM-YYYY HH:mm:ss');
      const formattedUpdatedAt = moment(transactionInfo.createdAt).format('DD-MM-YYYY HH:mm:ss');
      // Get the custom narration from the database
      wholeExpenseNarrationTag += ' ' + companyConfig.narrationText;
      return wholeExpenseNarrationTag
        .replaceAll('@createdDate', formattedCreatedAt)
        .replaceAll('@updatedDate', formattedUpdatedAt)
        .replaceAll('@approvedByUser', approvedByUserDetails.displayName)
        .replaceAll('@uploadedByUser', transactionInfo?.createdByUser?.displayName);
    }

    return wholeExpenseNarrationTag;
  }

  async findTallyXmlText(xmlType: string[]): Promise<{ xmlText: string; xmlType: string }[]> {
    const tallyXmlList = await this.tallyXmlRepository.find({
      where: {
        xmlType: In(xmlType),
      },
    });
    if (!tallyXmlList.length) {
      throw new BadRequestException(responseMessage.notFoundMessage('tallyXmlList'));
    }

    const xmlTextList = await Promise.all(
      tallyXmlList.map(e => {
        return new Promise<{ xmlText: string; xmlType: string }>(async (reslove, reject) => {
          try {
            const xmlText = await this.commonService.readXmlDataFromS3(e.filePath, process.env.AWS_XML_BUCKET);
            reslove({
              xmlText,
              xmlType: e.xmlType,
            });
          } catch (error) {
            reject(error);
          }
        });
      }),
    );

    if (tallyXmlList.length !== xmlTextList.length) {
      throw new BadRequestException(responseMessage.notFoundMessage('tallyXmlList'));
    }

    return xmlTextList;
  }
}

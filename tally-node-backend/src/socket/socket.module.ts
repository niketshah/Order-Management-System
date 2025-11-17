import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import ormConfig from 'src/config/orm.config';
import { AppGateway } from 'src/gateways/app.gateway';
import { SocketController } from './socket.controller';
import { SocketService } from './socket.service';
import { CommonService } from 'src/common/service/common.service';
import { S3Service } from 'src/common/service/s3.service';
import { WebsocketAdapter } from 'src/gateways/gateway.adapter';
import { VerifySocketTokenMiddleware } from 'src/middleware/verify-socket-token.middleware';
import { User } from 'src/entities/user.entity';
import { TallyMasterData } from 'src/entities/tallyMasterData.entity';
import { TallyXml } from 'src/entities/tallyXml.entity';
import { Company } from 'src/entities/company.entity';
import { SocketHelperService } from './helper/socket.helper.service';
import { Expense } from 'src/entities/expense.entity';
import { CompanyNarrationConfig } from 'src/entities/companyNarrationConfig.entity';
import { BankTransaction } from 'src/entities/bank-transaction.entity';
import { Sale } from 'src/entities/sale.entity';
import { BankSetOff } from 'src/entities/bank-set-off.entity';
import { BankSplitEntry } from 'src/entities/bank-split-entry.entity';
import { ExpenseSocketHelperService } from './helper/expense-socket.helper.service';
import { SocketUtilityHelperService } from './helper/socket-utility.helper.service';
import { SaleSocketHelperService } from './helper/sale-socket.helper.service';
import { BankSocketHelperService } from './helper/bank-socket.helper.service';
import { SharedModule } from 'src/shared/shared.module';
import { CacheModule } from '@nestjs/cache-manager';
import { StockMasterService } from 'src/stock-master/stock-master.service';
import { StockMaster } from 'src/entities/stock-master.entity';
import { TallyMasterDataService } from 'src/tally-master-data/tally-master-data.service';
import { AccomationOcrModule } from 'src/accomation-ocr/accomation-ocr.module';
import { LedgerMaster } from 'src/entities/ledger-master.entity';
import { LedgerMasterService } from 'src/ledger-master/ledger-master.service';
import { CompanyConfigService } from 'src/company-config/company-config.service';
import { CompanyConfig } from 'src/entities/companyConfig.entity';

@Module({
  imports: [
    CacheModule.register({
      // ttl: 1,   // Time to live (0 = no caching)
      max: 0, // Maximum number of items stored in cache (0 = disable)
      isGlobal: true, // Make cache settings global across the application
    }),
    ConfigModule.forRoot(),
    TypeOrmModule.forRoot(ormConfig()),
    TypeOrmModule.forFeature([
      TallyXml,
      User,
      TallyMasterData,
      Company,
      Expense,
      BankTransaction,
      BankSetOff,
      BankSplitEntry,
      Sale,
      CompanyNarrationConfig,
      StockMaster,
      LedgerMaster,
      CompanyConfig,
    ]),
    SharedModule,
    AccomationOcrModule,
  ],
  controllers: [SocketController],
  providers: [
    AppGateway,
    SocketService,
    CommonService,
    S3Service,
    WebsocketAdapter,
    VerifySocketTokenMiddleware,
    SocketHelperService,
    ExpenseSocketHelperService,
    SocketUtilityHelperService,
    SaleSocketHelperService,
    BankSocketHelperService,
    StockMasterService,
    LedgerMasterService,
    TallyMasterDataService,
    CompanyConfigService,
  ],
})
export class SocketModule {}

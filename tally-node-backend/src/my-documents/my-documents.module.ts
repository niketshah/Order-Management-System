import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { MyDocumentsService } from './my-documents.service';
import { MyDocumentsController } from './my-documents.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { SharedModule } from 'src/shared/shared.module';
import { Expense } from 'src/entities/expense.entity';
import { Sale } from 'src/entities/sale.entity';
import { S3Service } from 'src/common/service/s3.service';
import { BankFileUpload } from 'src/entities/bankFileUpload.entity';
import { Bank } from 'src/entities/bank.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Expense, Sale, BankFileUpload]), SharedModule],
  controllers: [MyDocumentsController],
  providers: [MyDocumentsService, S3Service],
})
export class MyDocumentsModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'my-documents', method: RequestMethod.ALL }, { path: 'my-documents/*', method: RequestMethod.ALL });
  }
}

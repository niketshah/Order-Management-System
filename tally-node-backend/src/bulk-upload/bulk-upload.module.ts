import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { BulkUploadService } from './bulk-upload.service';
import { BulkUploadController } from './bulk-upload.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from 'src/entities/company.entity';
import { SharedModule } from 'src/shared/shared.module';
import { VerifyTokenMiddleware } from 'src/middleware/verify-token.middleware';
import { BulkFileHeaderMapper } from 'src/entities/bulkFileHeaderMapper.entity';
import { BulkFileUpload } from 'src/entities/bulkFileUpload.entity';
import { S3Service } from 'src/common/service/s3.service';
import { BulkUploadHelperService } from './helper/bulk-upload.helper.service';
import { User } from 'src/entities/user.entity';
import { Expense } from 'src/entities/expense.entity';
import { Sale } from 'src/entities/sale.entity';
import { Invoice } from 'src/entities/invoice.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Company, BulkFileUpload, BulkFileHeaderMapper, User, Expense, Sale, Invoice]), SharedModule],
  controllers: [BulkUploadController],
  providers: [BulkUploadService, S3Service, BulkUploadHelperService],
})
export class BulkUploadModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(VerifyTokenMiddleware).forRoutes({ path: 'bulk-upload', method: RequestMethod.ALL }, { path: 'bulk-upload/*', method: RequestMethod.ALL });
  }
}

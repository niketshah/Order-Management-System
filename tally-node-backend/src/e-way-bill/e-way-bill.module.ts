import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EWayBillTestingUser } from 'src/entities/eWayTestingUser.entity';
import { GspApiLog } from 'src/entities/gspApiLog.entity';
import { GstCredential } from 'src/entities/gstCredential.entity';
import { User } from 'src/entities/user.entity';
import { EWayBillUtilityService } from './e-way-bill.utility.service';
import { CommonService } from 'src/common/service/common.service';
import { S3Service } from 'src/common/service/s3.service';
import { EncryptionService } from 'src/common/service/encryption.service';

@Module({
  imports: [TypeOrmModule.forFeature([User, GspApiLog, EWayBillTestingUser, GstCredential])],
  providers: [EWayBillUtilityService, CommonService, S3Service, EncryptionService],
})
export class EWayBillModule {}

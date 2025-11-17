import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EncryptionService } from 'src/common/service/encryption.service';
import { EWayBillUtilityService } from 'src/e-way-bill/e-way-bill.utility.service';
import { EWayBillTestingUser } from 'src/entities/eWayTestingUser.entity';
import { GstCredential } from 'src/entities/gstCredential.entity';

@Module({
  imports: [TypeOrmModule.forFeature([EWayBillTestingUser, GstCredential])],
  providers: [EWayBillUtilityService, EncryptionService],
})
export class EInvoiceModule {}

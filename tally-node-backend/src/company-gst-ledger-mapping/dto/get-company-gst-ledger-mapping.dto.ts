import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { ECompanyGstLedgerMappingModuleType } from 'src/common/utilities/db.utils';

export class GetCompanyGstLedgerMappingDto {
  @ApiProperty({
    type: String,
    enum: ECompanyGstLedgerMappingModuleType,
  })
  @IsNotEmpty()
  @IsEnum(ECompanyGstLedgerMappingModuleType)
  moduleType: ECompanyGstLedgerMappingModuleType;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  companyId: string;
}

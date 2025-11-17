import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { ESapMasterDataType } from 'src/common/utilities/db.utils';

export class UploadSapMasterDataDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  companyId: number;

  @ApiProperty({
    type: String,
    enum: ESapMasterDataType,
  })
  @IsString()
  @IsEnum(ESapMasterDataType)
  @IsNotEmpty()
  type: ESapMasterDataType;

  @ApiProperty({
    type: 'string',
    format: 'binary',
  })
  file: any;
}

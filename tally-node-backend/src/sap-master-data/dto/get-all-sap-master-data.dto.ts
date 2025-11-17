import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ESapMasterDataType } from 'src/common/utilities/db.utils';

export class GetAllSapMasterDataDto {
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

  @ApiPropertyOptional()
  @IsOptional()
  page: string;

  @ApiPropertyOptional()
  @IsOptional()
  limit: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchBranchName: string;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { EDocumentModuleName } from 'src/common/utilities/db.utils';

export class GetDocumentGroupDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  companyId: number;

  @ApiProperty({
    type: String,
    enum: EDocumentModuleName,
  })
  @IsNotEmpty()
  @IsEnum(EDocumentModuleName)
  type: EDocumentModuleName;

  @ApiProperty({
    type: String,
    enum: ['by-month', 'by-party'],
  })
  @IsString()
  @IsOptional()
  @IsIn(['by-month', 'by-party'])
  groupBy: 'by-month' | 'by-party';
}

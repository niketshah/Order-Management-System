import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsIn, IsNotEmpty, IsEnum } from 'class-validator';
import { EOrderApprovalProcessStatus } from 'src/common/utilities/db.utils';

export class GetAllOrderApprovalDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  companyId: number;

  @ApiPropertyOptional()
  @IsOptional()
  page: string;

  @ApiPropertyOptional()
  @IsOptional()
  limit: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchPartyName: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  partyLedgerGUID: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchFromBaseTotal: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchToBaseTotal: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  sortBy: string;

  @ApiPropertyOptional({
    type: String,
    enum: ['ASC', 'DESC'],
  })
  @IsString()
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  sortOrder: 'ASC' | 'DESC';

  @ApiPropertyOptional({
    enum: EOrderApprovalProcessStatus,
  })
  @IsOptional()
  @IsEnum(EOrderApprovalProcessStatus)
  processStatus: EOrderApprovalProcessStatus;
}

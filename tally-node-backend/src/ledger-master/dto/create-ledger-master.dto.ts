import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsInt, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { ELedgerGroupType } from 'src/common/utilities/db.utils';
export class CreateLedgerMasterDto {
  @IsInt()
  @IsNotEmpty()
  @ApiProperty()
  companyId: number;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  ledgerName: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  topLevelReservedGroup: string;

  @IsEnum(ELedgerGroupType)
  @IsOptional()
  @ApiPropertyOptional({
    type: 'string',
    enum: ELedgerGroupType,
  })
  ledgerGroupType: ELedgerGroupType;

  @IsString()
  @IsNotEmpty()
  @ApiProperty()
  groupName: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  gstIn: string;

  @IsBoolean()
  @IsOptional()
  @ApiPropertyOptional()
  maintainBalance: string;

  @IsNumber()
  @IsOptional()
  @ApiPropertyOptional()
  creditPeriod: number;

  @IsBoolean()
  @IsOptional()
  @ApiPropertyOptional()
  checkForCreditDays: boolean;

  @IsNumber()
  @IsOptional()
  @ApiPropertyOptional()
  creditLimit: number;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  mailingName: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  mailingAddress1: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  mailingAddress2: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  mailingAddress3: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  mailingAddress4: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  mailingAddress5: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  country: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  state: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  pinCode: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  pan: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  gstRegistration: string;

  @IsBoolean()
  @IsOptional()
  @ApiPropertyOptional()
  otherTerritory: boolean;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  placeOfSupply: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  includeInAssessableValue: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  appropriateTo: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  methodOfCalculation: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  gstApplicable: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  hsnSacSource: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  hsnClassification: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  hsnSac: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  hsnDescription: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  gstSource: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  taxabilityType: string;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  gstClassification: string;

  @IsNumber()
  @IsOptional()
  @ApiPropertyOptional()
  gstRate: number;

  @IsBoolean()
  @IsOptional()
  @ApiPropertyOptional()
  rcmApplicable: boolean;

  @IsBoolean()
  @IsOptional()
  @ApiPropertyOptional()
  itcIneligible: boolean;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  typeOfSupply: string;
}

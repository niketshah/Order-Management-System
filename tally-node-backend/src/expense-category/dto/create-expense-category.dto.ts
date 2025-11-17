import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';

class PartyDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  partyGSTIN?: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  partyLedger?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  partyLedgerGUID?: string;
}

export class CreateExpenseCategoryDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  companyId: number;

  @ApiPropertyOptional({ type: [PartyDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PartyDto)
  parties: PartyDto[];

  @ApiPropertyOptional({
    type: [Number],
  })
  @IsArray()
  @IsNumber({}, { each: true })
  @IsOptional()
  uploaderUserIds: number[];

  @ApiProperty()
  @IsBoolean()
  @IsNotEmpty()
  isAllUserAccess: boolean;
}

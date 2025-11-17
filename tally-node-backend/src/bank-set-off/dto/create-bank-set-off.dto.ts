import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsDateString, IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { EAgainstRefModelType, EBankSetOffType } from 'src/common/utilities/db.utils';

export class CreateBankSetOffListDto {
  @ApiProperty({
    type: Number,
    enum: EBankSetOffType,
  })
  @IsEnum(EBankSetOffType)
  @IsNotEmpty()
  type: EBankSetOffType;

  @ApiProperty({
    type: String,
    enum: EAgainstRefModelType,
  })
  @IsOptional()
  @IsEnum(EAgainstRefModelType)
  againstRefType: EAgainstRefModelType;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  id: number;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  refNo: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  date: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  partyName: string;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  tallyAmt: number;

  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  adjustedAmt: number;
}

export class CreateBankSetOffDto {
  @ApiProperty({
    type: [CreateBankSetOffListDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateBankSetOffListDto)
  setOffList: CreateBankSetOffListDto[];
}

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';
import { CreateBankSetOffListDto } from 'src/bank-set-off/dto/create-bank-set-off.dto';

export class CreateBankSplitEntryListDto {
  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  id: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  amount: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  partyLedger: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  partyLedgerGUID: string;

  @ApiPropertyOptional()
  @IsString()
  description: string;

  @ApiPropertyOptional()
  @IsOptional()
  @ValidateNested({ each: true })
  @IsArray()
  @Type(() => CreateBankSetOffListDto)
  bankSetOff: CreateBankSetOffListDto[];
}

export class CreateBankSplitEntryDto {
  @ApiProperty({
    type: [CreateBankSplitEntryListDto],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateBankSplitEntryListDto)
  splitEntryList: CreateBankSplitEntryListDto[];
}

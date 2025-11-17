import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsInt, IsNotEmpty, IsString, Length } from 'class-validator';

export class GiveLedgerMasterAccessDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  guid: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @Transform(({ value }) => value?.toString())
  @Length(10, 10)
  mobileNo: string;
}

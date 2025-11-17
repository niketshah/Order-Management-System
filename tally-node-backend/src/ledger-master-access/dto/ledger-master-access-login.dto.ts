import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsString, Length } from 'class-validator';

export class LedgerMasterAccessLoginDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @Length(10, 10)
  @Transform(({ value }) => value?.toString())
  mobileNo: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  password: string;
}

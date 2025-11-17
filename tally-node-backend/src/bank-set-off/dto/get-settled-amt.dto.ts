import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { EAgainstRefModelType } from 'src/common/utilities/db.utils';

export class GetSettledAmtRefDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  refNo: string;

  @ApiProperty({
    type: String,
    enum: EAgainstRefModelType,
  })
  @IsNotEmpty()
  @IsEnum(EAgainstRefModelType)
  againstRefType: EAgainstRefModelType;
}

export class GetSettledAmtDto {
  @IsArray()
  ref: GetSettledAmtRefDto[];
}

import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsEnum, IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { ESapMasterDataType } from 'src/common/utilities/db.utils';

export class DeleteSapMasterDataDto {
  @ApiProperty({
    type: [Number],
  })
  @ArrayNotEmpty()
  @IsArray()
  @IsNumber({}, { each: true })
  id: number[];

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  companyId: number;

  @ApiProperty({
    type: String,
    enum: ESapMasterDataType,
  })
  @IsString()
  @IsEnum(ESapMasterDataType)
  @IsNotEmpty()
  type: ESapMasterDataType;
}

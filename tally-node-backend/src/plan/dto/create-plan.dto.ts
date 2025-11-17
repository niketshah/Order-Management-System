import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsBoolean, IsEnum, IsNotEmpty, IsNumber, IsString } from 'class-validator';
import { EPlanType } from 'src/common/utilities/db.utils';

export class CreatePlanDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  userTypeId: number;

  @ApiProperty()
  @IsBoolean()
  isPrivate: boolean;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  noOfUser: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  noOfCredit: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  noOfDays: number;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  noOfBusiness: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  startDate: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  endDate: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  amount: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  features: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  order: number;

  @ApiProperty({
    type: String,
    enum: EPlanType,
  })
  @IsEnum(EPlanType)
  @IsNotEmpty()
  planType: string;

  @ApiProperty({
    type: [Number],
  })
  @ArrayNotEmpty()
  @IsArray()
  @IsNumber({}, { each: true })
  planModuleIds: number[];
}

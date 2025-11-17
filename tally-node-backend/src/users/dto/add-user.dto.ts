import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsEmail, IsOptional, IsString, IsArray, ArrayNotEmpty, ArrayMinSize, IsInt, Matches, IsNumber } from 'class-validator';
import { CommonConstants } from 'src/common/constants/common.constant';
import { EUserTypes } from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';

export class AddUserDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsEmail()
  @Matches(CommonConstants.FAKE_EMAIL_REGEX, { message: responseMessage.disposableEmail() })
  email: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  number: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty({
    type: [Number],
  })
  @IsArray()
  @ArrayNotEmpty()
  @ArrayMinSize(1)
  @IsInt({ each: true })
  companyId: number[];

  @ApiPropertyOptional({
    type: String,
    enum: EUserTypes,
  })
  @IsString()
  @IsOptional()
  userType: EUserTypes;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  roleId: number;
}

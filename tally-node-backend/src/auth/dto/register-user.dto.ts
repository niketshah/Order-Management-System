import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsEmail, IsOptional, Matches, IsString } from 'class-validator';
import { CommonConstants } from 'src/common/constants/common.constant';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';

export class RegisterUserDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsEmail()
  @Matches(CommonConstants.FAKE_EMAIL_REGEX, { message: responseMessage.disposableEmail() })
  email: string;

  @ApiProperty()
  @IsOptional()
  number: string;

  @ApiProperty()
  @IsNotEmpty()
  leadId: number;

  @ApiProperty()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  @IsNotEmpty()
  otp: number;

  @ApiProperty()
  @IsNotEmpty()
  userTypeId: number;

  @ApiProperty()
  @IsNotEmpty()
  planId: number;

  @ApiProperty()
  @IsString()
  @IsOptional()
  code: string;
}

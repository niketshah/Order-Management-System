import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsNumber, IsString, Matches } from 'class-validator';
import { CommonConstants } from 'src/common/constants/common.constant';
import { EUserTypes } from 'src/common/utilities/db.utils';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';

export class CreateAdminUserDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsEmail()
  @Matches(CommonConstants.FAKE_EMAIL_REGEX, { message: responseMessage.disposableEmail() })
  email: string;

  @ApiProperty()
  @IsString()
  number: string;

  @ApiProperty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsNumber()
  role: number;

  @ApiProperty({
    type: String,
    enum: EUserTypes,
  })
  @IsString()
  userType: EUserTypes;
}

import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, Matches } from 'class-validator';
import { CommonConstants } from 'src/common/constants/common.constant';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';

export class CreateLeadDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsEmail()
  @Matches(CommonConstants.FAKE_EMAIL_REGEX, { message: responseMessage.disposableEmail() })
  email: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsString()
  number: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  organizationName: string;

  @ApiProperty()
  @IsNotEmpty()
  userTypeId: number;

  constructor(email: string, number: string, userTypeId: number, name: string, organizationName: string) {
    this.email = email;
    this.number = number;
    this.userTypeId = userTypeId;
    this.name = name;
    this.organizationName = organizationName;
  }
}

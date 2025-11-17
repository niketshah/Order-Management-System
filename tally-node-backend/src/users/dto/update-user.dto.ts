import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsEmail, IsOptional, IsArray, Matches } from 'class-validator';
import { CommonConstants } from 'src/common/constants/common.constant';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';

export class UpdateUserDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsEmail()
  @Matches(CommonConstants.FAKE_EMAIL_REGEX, { message: responseMessage.disposableEmail() })
  email: string;

  @ApiPropertyOptional()
  @IsOptional()
  number: string;

  @ApiProperty()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({
    type: [Number],
  })
  @IsArray()
  addCompany: number[];

  @ApiPropertyOptional({
    type: [Number],
  })
  @IsArray()
  removeCompany: number[];
}

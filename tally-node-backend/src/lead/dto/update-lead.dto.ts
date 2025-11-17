import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, IsNotEmpty, IsNumber, Matches } from 'class-validator';
import { CommonConstants } from 'src/common/constants/common.constant';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';

export class UpdateLeadDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Matches(CommonConstants.FAKE_EMAIL_REGEX, { message: responseMessage.disposableEmail() })
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  number?: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  organizationName: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  userTypeId: number;
}

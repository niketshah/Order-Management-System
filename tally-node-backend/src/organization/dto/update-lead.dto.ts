import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, IsString, Matches } from 'class-validator';
import { CommonConstants } from 'src/common/constants/common.constant';
import { responseMessage } from 'src/common/utilities/responseMessages.utils';

export class UpdateLeadDto {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  @Matches(CommonConstants.FAKE_EMAIL_REGEX, { message: responseMessage.disposableEmail() })
  leadEmail: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  @Transform(({ value }) => Number(value))
  leadPhone: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  leadName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gst: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  crmLink: string;
}

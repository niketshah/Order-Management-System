import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class GspCredentialCreateDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  eWayUserName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  eWayPassword: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  eWayAppId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  eWayAppIdSecret: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  eInvUserName: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  eInvPassword: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  eInvAppId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  eInvAppIdSecret: string;

  @ApiProperty()
  @IsNumber()
  @IsNotEmpty()
  companyId: number;
}

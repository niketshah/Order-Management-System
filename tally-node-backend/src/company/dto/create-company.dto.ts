import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsNumber, IsOptional } from 'class-validator';

export class CreateCompanyDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gstNumber: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  panNumber: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  businessName: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  address: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  locality: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  industryId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  userId: number;

  @ApiProperty()
  @IsNotEmpty()
  @IsNumber()
  cityId: number;
}

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class listTableConfigDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  tableName: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  companyId: number;
}

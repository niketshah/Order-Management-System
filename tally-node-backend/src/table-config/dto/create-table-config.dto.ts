import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsNumber, IsOptional, IsString, ValidateNested } from 'class-validator';

export class ConfigurationDto {
  name: string;
  value: string;
}

export class CreateTableConfigDto {
  @ApiPropertyOptional()
  @IsNumber()
  @IsOptional()
  companyId: number;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  tableName: string;

  @ApiPropertyOptional({
    type: [ConfigurationDto],
  })
  @IsArray()
  @IsOptional()
  @ValidateNested()
  configuration: ConfigurationDto[];
}

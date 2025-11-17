import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsArray, IsIn, IsEnum } from 'class-validator';
import { EUserFields, EUserTypes } from 'src/common/utilities/db.utils';

export class ListUserDto {
  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  page: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  limit: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  search: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchName: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  searchBuisness: string;

  @ApiProperty({
    type: String,
    enum: EUserTypes,
  })
  @IsEnum(EUserTypes)
  userType: EUserTypes;

  @ApiPropertyOptional({
    type: [String],
    enum: EUserFields,
  })
  @IsArray()
  @IsOptional()
  fields: EUserFields[];

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  exportData: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  exportFileType: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  sortBy: string;

  @ApiPropertyOptional({
    type: String,
    enum: ['ASC', 'DESC'],
  })
  @IsString()
  @IsOptional()
  @IsIn(['ASC', 'DESC'])
  sortOrder: 'ASC' | 'DESC';
}
